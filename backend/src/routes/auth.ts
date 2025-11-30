import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { config } from '../config/env.js'
import { supabaseAdmin } from '../config/supabase.js'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'
import { authenticate, AuthRequest } from '../middleware/auth.js'

const router = Router()

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
})

// Register
router.post('/register', asyncHandler(async (req, res) => {
  const { email, password, firstName, lastName } = registerSchema.parse(req.body)

  // Check if user exists
  const { data: existingUser } = await supabaseAdmin
    .from('users')
    .select('id')
    .eq('email', email)
    .single()

  if (existingUser) {
    throw new AppError('Email already registered', 400)
  }

  // Hash password
  const passwordHash = await bcrypt.hash(password, 12)

  // Create user in Supabase Auth
  const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  })

  if (authError) {
    throw new AppError(authError.message, 400)
  }

  // Create user profile
  const { data: user, error: profileError } = await supabaseAdmin
    .from('users')
    .insert({
      id: authData.user.id,
      email,
      first_name: firstName,
      last_name: lastName,
      role: 'customer',
    })
    .select()
    .single()

  if (profileError) {
    throw new AppError(profileError.message, 400)
  }

  // Generate JWT
  const token = jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  )

  res.status(201).json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
      },
      token,
    },
  })
}))

// Login
router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = loginSchema.parse(req.body)

  // Authenticate with Supabase
  const { data: authData, error: authError } = await supabaseAdmin.auth.signInWithPassword({
    email,
    password,
  })

  if (authError) {
    throw new AppError('Invalid credentials', 401)
  }

  // Get user profile
  const { data: user, error: profileError } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('id', authData.user.id)
    .single()

  if (profileError || !user) {
    throw new AppError('User not found', 404)
  }

  // Generate JWT
  const token = jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  )

  res.json({
    success: true,
    data: {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        avatar: user.avatar_url,
      },
      token,
    },
  })
}))

// Get current user
router.get('/me', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const { data: user, error } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('id', req.user!.id)
    .single()

  if (error || !user) {
    throw new AppError('User not found', 404)
  }

  res.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      role: user.role,
      avatar: user.avatar_url,
      phone: user.phone,
    },
  })
}))

// Refresh token
router.post('/refresh', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  const token = jwt.sign(
    { userId: req.user!.id, email: req.user!.email, role: req.user!.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  )

  res.json({
    success: true,
    data: { token },
  })
}))

// Logout (client-side token removal, but we can invalidate sessions server-side if needed)
router.post('/logout', authenticate, asyncHandler(async (req: AuthRequest, res) => {
  // Optionally invalidate the session in Supabase
  await supabaseAdmin.auth.admin.signOut(req.user!.id)

  res.json({
    success: true,
    message: 'Logged out successfully',
  })
}))

// Forgot password
router.post('/forgot-password', asyncHandler(async (req, res) => {
  const { email } = z.object({ email: z.string().email() }).parse(req.body)

  const { error } = await supabaseAdmin.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.FRONTEND_URL}/reset-password`,
  })

  if (error) {
    // Don't reveal if email exists
    console.error('Password reset error:', error)
  }

  res.json({
    success: true,
    message: 'If an account exists with this email, a password reset link has been sent.',
  })
}))

export default router
