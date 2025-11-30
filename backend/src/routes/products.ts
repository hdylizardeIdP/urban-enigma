import { Router } from 'express'
import { z } from 'zod'
import { supabaseAdmin } from '../config/supabase.js'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'
import { authenticate, requireAdmin, optionalAuth, AuthRequest } from '../middleware/auth.js'

const router = Router()

const productSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  price: z.number().positive(),
  originalPrice: z.number().positive().optional(),
  categoryId: z.string().uuid(),
  images: z.array(z.string()).default([]),
  colors: z.array(z.string()).default([]),
  sizes: z.array(z.string()).default([]),
  materials: z.array(z.string()).default([]),
  dimensions: z.string().optional(),
  careInstructions: z.string().optional(),
  stock: z.number().int().min(0).default(0),
  status: z.enum(['active', 'draft', 'archived']).default('draft'),
  isFeatured: z.boolean().default(false),
})

// Get all products with filtering and pagination
router.get('/', optionalAuth, asyncHandler(async (req: AuthRequest, res) => {
  const {
    page = '1',
    limit = '12',
    category,
    search,
    sort = 'created_at',
    order = 'desc',
    minPrice,
    maxPrice,
    featured,
    status,
  } = req.query

  const pageNum = parseInt(page as string, 10)
  const limitNum = parseInt(limit as string, 10)
  const offset = (pageNum - 1) * limitNum

  let query = supabaseAdmin
    .from('products')
    .select('*, categories(name, slug)', { count: 'exact' })

  // Only show active products for non-admin users
  if (!req.user || req.user.role !== 'admin') {
    query = query.eq('status', 'active')
  } else if (status) {
    query = query.eq('status', status)
  }

  if (category) {
    query = query.eq('categories.slug', category)
  }

  if (search) {
    query = query.ilike('name', `%${search}%`)
  }

  if (minPrice) {
    query = query.gte('price', parseFloat(minPrice as string))
  }

  if (maxPrice) {
    query = query.lte('price', parseFloat(maxPrice as string))
  }

  if (featured === 'true') {
    query = query.eq('is_featured', true)
  }

  // Sorting
  const sortField = sort === 'price' ? 'price' : sort === 'name' ? 'name' : 'created_at'
  query = query.order(sortField, { ascending: order === 'asc' })

  // Pagination
  query = query.range(offset, offset + limitNum - 1)

  const { data: products, error, count } = await query

  if (error) {
    throw new AppError(error.message, 400)
  }

  res.json({
    success: true,
    data: {
      products: products.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        description: p.description,
        price: p.price,
        originalPrice: p.original_price,
        category: p.categories,
        images: p.images,
        colors: p.colors,
        sizes: p.sizes,
        materials: p.materials,
        stock: p.stock,
        status: p.status,
        isFeatured: p.is_featured,
        isNew: new Date(p.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        isSale: p.original_price && p.original_price > p.price,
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

// Get single product by ID or slug
router.get('/:idOrSlug', optionalAuth, asyncHandler(async (req: AuthRequest, res) => {
  const { idOrSlug } = req.params

  // Check if it's a UUID or slug
  const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug)

  let query = supabaseAdmin
    .from('products')
    .select('*, categories(id, name, slug)')

  if (isUUID) {
    query = query.eq('id', idOrSlug)
  } else {
    query = query.eq('slug', idOrSlug)
  }

  const { data: product, error } = await query.single()

  if (error || !product) {
    throw new AppError('Product not found', 404)
  }

  // Only show active products for non-admin users
  if (product.status !== 'active' && (!req.user || req.user.role !== 'admin')) {
    throw new AppError('Product not found', 404)
  }

  // Get related products
  const { data: relatedProducts } = await supabaseAdmin
    .from('products')
    .select('id, name, slug, price, images, categories(name)')
    .eq('category_id', product.category_id)
    .neq('id', product.id)
    .eq('status', 'active')
    .limit(4)

  res.json({
    success: true,
    data: {
      product: {
        id: product.id,
        name: product.name,
        slug: product.slug,
        description: product.description,
        price: product.price,
        originalPrice: product.original_price,
        category: product.categories,
        images: product.images,
        colors: product.colors,
        sizes: product.sizes,
        materials: product.materials,
        dimensions: product.dimensions,
        careInstructions: product.care_instructions,
        stock: product.stock,
        status: product.status,
        isFeatured: product.is_featured,
        createdAt: product.created_at,
      },
      relatedProducts: relatedProducts?.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        price: p.price,
        image: p.images[0],
        category: p.categories,
      })) || [],
    },
  })
}))

// Create product (admin only)
router.post('/', authenticate, requireAdmin, asyncHandler(async (req: AuthRequest, res) => {
  const data = productSchema.parse(req.body)

  const { data: product, error } = await supabaseAdmin
    .from('products')
    .insert({
      name: data.name,
      slug: data.slug,
      description: data.description,
      price: data.price,
      original_price: data.originalPrice,
      category_id: data.categoryId,
      images: data.images,
      colors: data.colors,
      sizes: data.sizes,
      materials: data.materials,
      dimensions: data.dimensions,
      care_instructions: data.careInstructions,
      stock: data.stock,
      status: data.status,
      is_featured: data.isFeatured,
    })
    .select()
    .single()

  if (error) {
    throw new AppError(error.message, 400)
  }

  res.status(201).json({
    success: true,
    data: { product },
  })
}))

// Update product (admin only)
router.put('/:id', authenticate, requireAdmin, asyncHandler(async (req: AuthRequest, res) => {
  const { id } = req.params
  const data = productSchema.partial().parse(req.body)

  const updateData: any = {}
  if (data.name) updateData.name = data.name
  if (data.slug) updateData.slug = data.slug
  if (data.description !== undefined) updateData.description = data.description
  if (data.price) updateData.price = data.price
  if (data.originalPrice !== undefined) updateData.original_price = data.originalPrice
  if (data.categoryId) updateData.category_id = data.categoryId
  if (data.images) updateData.images = data.images
  if (data.colors) updateData.colors = data.colors
  if (data.sizes) updateData.sizes = data.sizes
  if (data.materials) updateData.materials = data.materials
  if (data.dimensions !== undefined) updateData.dimensions = data.dimensions
  if (data.careInstructions !== undefined) updateData.care_instructions = data.careInstructions
  if (data.stock !== undefined) updateData.stock = data.stock
  if (data.status) updateData.status = data.status
  if (data.isFeatured !== undefined) updateData.is_featured = data.isFeatured

  const { data: product, error } = await supabaseAdmin
    .from('products')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new AppError(error.message, 400)
  }

  res.json({
    success: true,
    data: { product },
  })
}))

// Delete product (admin only)
router.delete('/:id', authenticate, requireAdmin, asyncHandler(async (req: AuthRequest, res) => {
  const { id } = req.params

  const { error } = await supabaseAdmin
    .from('products')
    .delete()
    .eq('id', id)

  if (error) {
    throw new AppError(error.message, 400)
  }

  res.json({
    success: true,
    message: 'Product deleted successfully',
  })
}))

export default router
