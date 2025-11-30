import { Router } from 'express'
import { z } from 'zod'
import { supabaseAdmin } from '../config/supabase.js'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth.js'

const router = Router()

const categorySchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().optional(),
  imageUrl: z.string().url().optional(),
  parentId: z.string().uuid().optional(),
  sortOrder: z.number().int().default(0),
})

// Get all categories
router.get('/', asyncHandler(async (req, res) => {
  const { data: categories, error } = await supabaseAdmin
    .from('categories')
    .select('*')
    .order('sort_order', { ascending: true })

  if (error) {
    throw new AppError(error.message, 400)
  }

  // Build category tree
  const categoryMap = new Map()
  const rootCategories: any[] = []

  categories.forEach((cat) => {
    categoryMap.set(cat.id, {
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      imageUrl: cat.image_url,
      sortOrder: cat.sort_order,
      children: [],
    })
  })

  categories.forEach((cat) => {
    const category = categoryMap.get(cat.id)
    if (cat.parent_id && categoryMap.has(cat.parent_id)) {
      categoryMap.get(cat.parent_id).children.push(category)
    } else {
      rootCategories.push(category)
    }
  })

  res.json({
    success: true,
    data: { categories: rootCategories },
  })
}))

// Get single category by slug
router.get('/:slug', asyncHandler(async (req, res) => {
  const { slug } = req.params

  const { data: category, error } = await supabaseAdmin
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .single()

  if (error || !category) {
    throw new AppError('Category not found', 404)
  }

  // Get product count
  const { count } = await supabaseAdmin
    .from('products')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', category.id)
    .eq('status', 'active')

  res.json({
    success: true,
    data: {
      category: {
        id: category.id,
        name: category.name,
        slug: category.slug,
        description: category.description,
        imageUrl: category.image_url,
        productCount: count || 0,
      },
    },
  })
}))

// Create category (admin only)
router.post('/', authenticate, requireAdmin, asyncHandler(async (req: AuthRequest, res) => {
  const data = categorySchema.parse(req.body)

  const { data: category, error } = await supabaseAdmin
    .from('categories')
    .insert({
      name: data.name,
      slug: data.slug,
      description: data.description,
      image_url: data.imageUrl,
      parent_id: data.parentId,
      sort_order: data.sortOrder,
    })
    .select()
    .single()

  if (error) {
    throw new AppError(error.message, 400)
  }

  res.status(201).json({
    success: true,
    data: { category },
  })
}))

// Update category (admin only)
router.put('/:id', authenticate, requireAdmin, asyncHandler(async (req: AuthRequest, res) => {
  const { id } = req.params
  const data = categorySchema.partial().parse(req.body)

  const updateData: any = {}
  if (data.name) updateData.name = data.name
  if (data.slug) updateData.slug = data.slug
  if (data.description !== undefined) updateData.description = data.description
  if (data.imageUrl !== undefined) updateData.image_url = data.imageUrl
  if (data.parentId !== undefined) updateData.parent_id = data.parentId
  if (data.sortOrder !== undefined) updateData.sort_order = data.sortOrder

  const { data: category, error } = await supabaseAdmin
    .from('categories')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new AppError(error.message, 400)
  }

  res.json({
    success: true,
    data: { category },
  })
}))

// Delete category (admin only)
router.delete('/:id', authenticate, requireAdmin, asyncHandler(async (req: AuthRequest, res) => {
  const { id } = req.params

  // Check if category has products
  const { count } = await supabaseAdmin
    .from('products')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', id)

  if (count && count > 0) {
    throw new AppError('Cannot delete category with products', 400)
  }

  const { error } = await supabaseAdmin
    .from('categories')
    .delete()
    .eq('id', id)

  if (error) {
    throw new AppError(error.message, 400)
  }

  res.json({
    success: true,
    message: 'Category deleted successfully',
  })
}))

export default router
