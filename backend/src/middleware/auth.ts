import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { config } from '../config/env.js'
import { AppError } from './errorHandler.js'
import { supabaseAdmin } from '../config/supabase.js'

export interface AuthRequest extends Request {
  user?: {
    id: string
    email: string
    role: 'customer' | 'admin'
  }
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('No token provided', 401)
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, config.jwtSecret) as {
      userId: string
      email: string
      role: string
    }

    req.user = {
      id: decoded.userId,
      email: decoded.email,
      role: decoded.role as 'customer' | 'admin',
    }

    next()
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new AppError('Invalid token', 401))
    } else if (error instanceof jwt.TokenExpiredError) {
      next(new AppError('Token expired', 401))
    } else {
      next(error)
    }
  }
}

export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Admin access required', 403))
  }
  next()
}

export const optionalAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1]
      const decoded = jwt.verify(token, config.jwtSecret) as {
        userId: string
        email: string
        role: string
      }

      req.user = {
        id: decoded.userId,
        email: decoded.email,
        role: decoded.role as 'customer' | 'admin',
      }
    }

    next()
  } catch (error) {
    // Continue without user if token is invalid
    next()
  }
}
