import { Router } from 'express'
import { z } from 'zod'
import Stripe from 'stripe'
import { config } from '../config/env.js'
import { supabaseAdmin } from '../config/supabase.js'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth.js'

const router = Router()
const stripe = config.stripeSecretKey ? new Stripe(config.stripeSecretKey) : null

const addressSchema = z.object({
  firstName: z.string(),
  lastName: z.string(),
  address: z.string(),
  apartment: z.string().optional(),
  city: z.string(),
  state: z.string(),
  zipCode: z.string(),
  country: z.string(),
  phone: z.string().optional(),
})

const createOrderSchema = z.object({
  items: z.array(z.object({
    productId: z.string().uuid(),
    quantity: z.number().int().positive(),
    variant: z.object({
      size: z.string().optional(),
      color: z.string().optional(),
    }).optional(),
  })),
  shippingAddress: addressSchema,
  billingAddress: addressSchema.optional(),
  shippingMethod: z.enum(['standard', 'express']),
  notes: z.string().optional(),
})

// Get user's orders
router.get('/', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { page = '1', limit = '10' } = req.query

  const pageNum = parseInt(page as string, 10)
  const limitNum = parseInt(limit as string, 10)
  const offset = (pageNum - 1) * limitNum

  let query = supabaseAdmin
    .from('orders')
    .select('*, order_items(*, products(name, images))', { count: 'exact' })

  // Non-admin users can only see their own orders
  if (req.user!.role !== 'admin') {
    query = query.eq('user_id', req.user!.id)
  }

  const { data: orders, error, count } = await query
    .order('created_at', { ascending: false })
    .range(offset, offset + limitNum - 1)

  if (error) {
    throw new AppError(error.message, 400)
  }

  res.json({
    success: true,
    data: {
      orders: orders.map((order) => ({
        id: order.id,
        status: order.status,
        paymentStatus: order.payment_status,
        subtotal: order.subtotal,
        shipping: order.shipping,
        tax: order.tax,
        total: order.total,
        items: order.order_items.map((item: any) => ({
          id: item.id,
          name: item.products.name,
          image: item.products.images[0],
          quantity: item.quantity,
          price: item.price,
          variant: item.variant,
        })),
        shippingAddress: order.shipping_address,
        createdAt: order.created_at,
      })),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limitNum),
      },
    },
  })
}))

// Get single order
router.get('/:id', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { id } = req.params

  let query = supabaseAdmin
    .from('orders')
    .select('*, order_items(*, products(name, slug, images))')
    .eq('id', id)

  // Non-admin users can only see their own orders
  if (req.user!.role !== 'admin') {
    query = query.eq('user_id', req.user!.id)
  }

  const { data: order, error } = await query.single()

  if (error || !order) {
    throw new AppError('Order not found', 404)
  }

  res.json({
    success: true,
    data: {
      order: {
        id: order.id,
        status: order.status,
        paymentStatus: order.payment_status,
        subtotal: order.subtotal,
        shipping: order.shipping,
        tax: order.tax,
        total: order.total,
        items: order.order_items.map((item: any) => ({
          id: item.id,
          productId: item.product_id,
          name: item.products.name,
          slug: item.products.slug,
          image: item.products.images[0],
          quantity: item.quantity,
          price: item.price,
          variant: item.variant,
        })),
        shippingAddress: order.shipping_address,
        billingAddress: order.billing_address,
        notes: order.notes,
        createdAt: order.created_at,
        updatedAt: order.updated_at,
      },
    },
  })
}))

// Create order
router.post('/', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const data = createOrderSchema.parse(req.body)

  // Get products and calculate totals
  const productIds = data.items.map((item) => item.productId)
  const { data: products, error: productsError } = await supabaseAdmin
    .from('products')
    .select('id, name, price, stock')
    .in('id', productIds)

  if (productsError) {
    throw new AppError(productsError.message, 400)
  }

  const productMap = new Map(products.map((p) => [p.id, p]))

  // Validate stock and calculate subtotal
  let subtotal = 0
  const orderItems = []

  for (const item of data.items) {
    const product = productMap.get(item.productId)
    if (!product) {
      throw new AppError(`Product ${item.productId} not found`, 404)
    }
    if (product.stock < item.quantity) {
      throw new AppError(`Insufficient stock for ${product.name}`, 400)
    }
    subtotal += product.price * item.quantity
    orderItems.push({
      product_id: item.productId,
      quantity: item.quantity,
      price: product.price,
      variant: item.variant,
    })
  }

  // Calculate shipping and tax
  const shipping = data.shippingMethod === 'express' ? 25 : subtotal >= 150 ? 0 : 15
  const tax = subtotal * 0.08
  const total = subtotal + shipping + tax

  // Create Stripe payment intent
  let stripePaymentIntentId = null
  if (stripe) {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(total * 100),
      currency: 'usd',
      metadata: {
        userId: req.user!.id,
      },
    })
    stripePaymentIntentId = paymentIntent.id
  }

  // Create order
  const { data: order, error: orderError } = await supabaseAdmin
    .from('orders')
    .insert({
      user_id: req.user!.id,
      status: 'pending',
      payment_status: 'pending',
      subtotal,
      shipping,
      tax,
      total,
      shipping_address: data.shippingAddress,
      billing_address: data.billingAddress || data.shippingAddress,
      notes: data.notes,
      stripe_payment_intent_id: stripePaymentIntentId,
    })
    .select()
    .single()

  if (orderError) {
    throw new AppError(orderError.message, 400)
  }

  // Create order items
  const { error: itemsError } = await supabaseAdmin
    .from('order_items')
    .insert(orderItems.map((item) => ({
      ...item,
      order_id: order.id,
    })))

  if (itemsError) {
    throw new AppError(itemsError.message, 400)
  }

  // Update product stock
  for (const item of data.items) {
    await supabaseAdmin
      .from('products')
      .update({ stock: supabaseAdmin.rpc('decrement', { x: item.quantity }) })
      .eq('id', item.productId)
  }

  res.status(201).json({
    success: true,
    data: {
      order: {
        id: order.id,
        total: order.total,
        clientSecret: stripePaymentIntentId ? (await stripe!.paymentIntents.retrieve(stripePaymentIntentId)).client_secret : null,
      },
    },
  })
}))

// Update order status (admin only)
router.patch('/:id/status', authenticate, requireAdmin, asyncHandler(async (req: AuthRequest, res) => {
  const { id } = req.params
  const { status } = z.object({
    status: z.enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled']),
  }).parse(req.body)

  const { data: order, error } = await supabaseAdmin
    .from('orders')
    .update({ status })
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new AppError(error.message, 400)
  }

  res.json({
    success: true,
    data: { order },
  })
}))

// Cancel order
router.post('/:id/cancel', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { id } = req.params

  // Get order
  const { data: order, error: fetchError } = await supabaseAdmin
    .from('orders')
    .select('*')
    .eq('id', id)
    .single()

  if (fetchError || !order) {
    throw new AppError('Order not found', 404)
  }

  // Check ownership
  if (order.user_id !== req.user!.id && req.user!.role !== 'admin') {
    throw new AppError('Not authorized', 403)
  }

  // Can only cancel pending orders
  if (order.status !== 'pending') {
    throw new AppError('Only pending orders can be cancelled', 400)
  }

  // Update order status
  const { error } = await supabaseAdmin
    .from('orders')
    .update({ status: 'cancelled' })
    .eq('id', id)

  if (error) {
    throw new AppError(error.message, 400)
  }

  // Refund if payment was made
  if (stripe && order.stripe_payment_intent_id && order.payment_status === 'paid') {
    await stripe.refunds.create({
      payment_intent: order.stripe_payment_intent_id,
    })
    await supabaseAdmin
      .from('orders')
      .update({ payment_status: 'refunded' })
      .eq('id', id)
  }

  res.json({
    success: true,
    message: 'Order cancelled successfully',
  })
}))

export default router
