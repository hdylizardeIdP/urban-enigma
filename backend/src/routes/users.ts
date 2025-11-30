import { Router } from 'express'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { supabaseAdmin } from '../config/supabase.js'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth.js'

const router = Router()

const updateProfileSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  phone: z.string().optional(),
})

const changePasswordSchema = z.object({
  currentPassword: z.string(),
  newPassword: z.string().min(8),
})

const addressSchema = z.object({
  type: z.enum(['shipping', 'billing']),
  isDefault: z.boolean().default(false),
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

// Get all users (admin only)
router.get('/', authenticate, requireAdmin, asyncHandler(async (req: AuthRequest, res) => {
  const { page = '1', limit = '20', search } = req.query

  const pageNum = parseInt(page as string, 10)
  const limitNum = parseInt(limit as string, 10)
  const offset = (pageNum - 1) * limitNum

  let query = supabaseAdmin
    .from('users')
    .select('*', { count: 'exact' })

  if (search) {
    query = query.or(`email.ilike.%${search}%,first_name.ilike.%${search}%,last_name.ilike.%${search}%`)
  }

  const { data: users, error, count } = await query
    .order('created_at', { ascending: false })
    .range(offset, offset + limitNum - 1)

  if (error) {
    throw new AppError(error.message, 400)
  }

  res.json({
    success: true,
    data: {
      users: users.map((user) => ({
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        createdAt: user.created_at,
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

// Update profile
router.put('/profile', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const data = updateProfileSchema.parse(req.body)

  const updateData: any = {}
  if (data.firstName) updateData.first_name = data.firstName
  if (data.lastName) updateData.last_name = data.lastName
  if (data.phone !== undefined) updateData.phone = data.phone

  const { data: user, error } = await supabaseAdmin
    .from('users')
    .update(updateData)
    .eq('id', req.user!.id)
    .select()
    .single()

  if (error) {
    throw new AppError(error.message, 400)
  }

  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        phone: user.phone,
        role: user.role,
      },
    },
  })
}))

// Change password
router.put('/password', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { currentPassword, newPassword } = changePasswordSchema.parse(req.body)

  // Verify current password with Supabase Auth
  const { error: signInError } = await supabaseAdmin.auth.signInWithPassword({
    email: req.user!.email,
    password: currentPassword,
  })

  if (signInError) {
    throw new AppError('Current password is incorrect', 400)
  }

  // Update password
  const { error } = await supabaseAdmin.auth.admin.updateUserById(req.user!.id, {
    password: newPassword,
  })

  if (error) {
    throw new AppError(error.message, 400)
  }

  res.json({
    success: true,
    message: 'Password updated successfully',
  })
}))

// Get user addresses
router.get('/addresses', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { data: addresses, error } = await supabaseAdmin
    .from('addresses')
    .select('*')
    .eq('user_id', req.user!.id)
    .order('is_default', { ascending: false })

  if (error) {
    throw new AppError(error.message, 400)
  }

  res.json({
    success: true,
    data: {
      addresses: addresses.map((addr) => ({
        id: addr.id,
        type: addr.type,
        isDefault: addr.is_default,
        firstName: addr.first_name,
        lastName: addr.last_name,
        address: addr.address,
        apartment: addr.apartment,
        city: addr.city,
        state: addr.state,
        zipCode: addr.zip_code,
        country: addr.country,
        phone: addr.phone,
      })),
    },
  })
}))

// Add address
router.post('/addresses', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const data = addressSchema.parse(req.body)

  // If this is default, unset other defaults of same type
  if (data.isDefault) {
    await supabaseAdmin
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', req.user!.id)
      .eq('type', data.type)
  }

  const { data: address, error } = await supabaseAdmin
    .from('addresses')
    .insert({
      user_id: req.user!.id,
      type: data.type,
      is_default: data.isDefault,
      first_name: data.firstName,
      last_name: data.lastName,
      address: data.address,
      apartment: data.apartment,
      city: data.city,
      state: data.state,
      zip_code: data.zipCode,
      country: data.country,
      phone: data.phone,
    })
    .select()
    .single()

  if (error) {
    throw new AppError(error.message, 400)
  }

  res.status(201).json({
    success: true,
    data: { address },
  })
}))

// Update address
router.put('/addresses/:id', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { id } = req.params
  const data = addressSchema.partial().parse(req.body)

  // Verify ownership
  const { data: existing } = await supabaseAdmin
    .from('addresses')
    .select('id')
    .eq('id', id)
    .eq('user_id', req.user!.id)
    .single()

  if (!existing) {
    throw new AppError('Address not found', 404)
  }

  const updateData: any = {}
  if (data.type) updateData.type = data.type
  if (data.isDefault !== undefined) updateData.is_default = data.isDefault
  if (data.firstName) updateData.first_name = data.firstName
  if (data.lastName) updateData.last_name = data.lastName
  if (data.address) updateData.address = data.address
  if (data.apartment !== undefined) updateData.apartment = data.apartment
  if (data.city) updateData.city = data.city
  if (data.state) updateData.state = data.state
  if (data.zipCode) updateData.zip_code = data.zipCode
  if (data.country) updateData.country = data.country
  if (data.phone !== undefined) updateData.phone = data.phone

  // If setting as default, unset other defaults
  if (data.isDefault) {
    await supabaseAdmin
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', req.user!.id)
      .eq('type', data.type)
      .neq('id', id)
  }

  const { data: address, error } = await supabaseAdmin
    .from('addresses')
    .update(updateData)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new AppError(error.message, 400)
  }

  res.json({
    success: true,
    data: { address },
  })
}))

// Delete address
router.delete('/addresses/:id', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { id } = req.params

  // Verify ownership
  const { data: existing } = await supabaseAdmin
    .from('addresses')
    .select('id')
    .eq('id', id)
    .eq('user_id', req.user!.id)
    .single()

  if (!existing) {
    throw new AppError('Address not found', 404)
  }

  const { error } = await supabaseAdmin
    .from('addresses')
    .delete()
    .eq('id', id)

  if (error) {
    throw new AppError(error.message, 400)
  }

  res.json({
    success: true,
    message: 'Address deleted successfully',
  })
}))

// Delete account
router.delete('/account', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  // Delete user from Supabase Auth
  const { error } = await supabaseAdmin.auth.admin.deleteUser(req.user!.id)

  if (error) {
    throw new AppError(error.message, 400)
  }

  res.json({
    success: true,
    message: 'Account deleted successfully',
  })
}))

export default router
