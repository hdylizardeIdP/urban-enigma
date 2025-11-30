import { Router } from 'express'
import { z } from 'zod'
import { supabaseAdmin } from '../config/supabase.js'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'
import { authenticate, AuthRequest } from '../middleware/auth.js'

const router = Router()

// Note: Cart is stored client-side (localStorage/zustand), but this endpoint
// can be used for server-side cart management if needed (e.g., for logged-in users)

const cartItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
  variant: z.object({
    size: z.string().optional(),
    color: z.string().optional(),
  }).optional(),
})

// Validate cart items (check stock, prices)
router.post('/validate', asyncHandler(async (req, res) => {
  const { items } = z.object({
    items: z.array(cartItemSchema),
  }).parse(req.body)

  const productIds = items.map((item) => item.productId)

  const { data: products, error } = await supabaseAdmin
    .from('products')
    .select('id, name, price, stock, status')
    .in('id', productIds)

  if (error) {
    throw new AppError(error.message, 400)
  }

  const productMap = new Map(products.map((p) => [p.id, p]))
  const validatedItems = []
  const issues = []

  for (const item of items) {
    const product = productMap.get(item.productId)

    if (!product) {
      issues.push({
        productId: item.productId,
        type: 'not_found',
        message: 'Product not found',
      })
      continue
    }

    if (product.status !== 'active') {
      issues.push({
        productId: item.productId,
        type: 'unavailable',
        message: 'Product is no longer available',
      })
      continue
    }

    if (product.stock < item.quantity) {
      issues.push({
        productId: item.productId,
        type: 'insufficient_stock',
        message: `Only ${product.stock} available`,
        availableQuantity: product.stock,
      })

      if (product.stock > 0) {
        validatedItems.push({
          ...item,
          quantity: product.stock,
          price: product.price,
        })
      }
      continue
    }

    validatedItems.push({
      ...item,
      price: product.price,
    })
  }

  const subtotal = validatedItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  )

  res.json({
    success: true,
    data: {
      items: validatedItems,
      subtotal,
      issues,
      isValid: issues.length === 0,
    },
  })
}))

// Get shipping rates
router.post('/shipping-rates', asyncHandler(async (req, res) => {
  const { subtotal, destination } = z.object({
    subtotal: z.number(),
    destination: z.object({
      country: z.string(),
      state: z.string().optional(),
      zipCode: z.string().optional(),
    }),
  }).parse(req.body)

  // Simple shipping calculation - can be extended with carrier APIs
  const rates = [
    {
      id: 'standard',
      name: 'Standard Shipping',
      description: '5-7 business days',
      price: subtotal >= 150 ? 0 : 15,
      estimatedDays: { min: 5, max: 7 },
    },
    {
      id: 'express',
      name: 'Express Shipping',
      description: '2-3 business days',
      price: 25,
      estimatedDays: { min: 2, max: 3 },
    },
  ]

  // Add international shipping if not US
  if (destination.country !== 'United States' && destination.country !== 'US') {
    rates.push({
      id: 'international',
      name: 'International Shipping',
      description: '10-15 business days',
      price: 45,
      estimatedDays: { min: 10, max: 15 },
    })
  }

  res.json({
    success: true,
    data: { rates },
  })
}))

// Calculate tax
router.post('/tax', asyncHandler(async (req, res) => {
  const { subtotal, destination } = z.object({
    subtotal: z.number(),
    destination: z.object({
      state: z.string(),
      country: z.string(),
    }),
  }).parse(req.body)

  // Simple tax calculation - can be extended with tax APIs like TaxJar
  let taxRate = 0

  if (destination.country === 'US' || destination.country === 'United States') {
    // Example state tax rates
    const stateTaxRates: Record<string, number> = {
      'CA': 0.0725,
      'NY': 0.08,
      'TX': 0.0625,
      'FL': 0.06,
      'WA': 0.065,
      // Default
    }
    taxRate = stateTaxRates[destination.state] || 0.05
  }

  const tax = subtotal * taxRate

  res.json({
    success: true,
    data: {
      taxRate,
      tax,
    },
  })
}))

export default router
