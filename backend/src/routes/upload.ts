import { Router } from 'express'
import multer from 'multer'
import { v4 as uuidv4 } from 'uuid'
import path from 'path'
import fs from 'fs'
import { config } from '../config/env.js'
import { supabaseAdmin } from '../config/supabase.js'
import { asyncHandler, AppError } from '../middleware/errorHandler.js'
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth.js'

const router = Router()

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(process.cwd(), config.uploadDir)
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true })
    }
    cb(null, uploadPath)
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`
    cb(null, uniqueName)
  },
})

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed.'))
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
})

// Upload single image
router.post(
  '/image',
  authenticate,
  requireAdmin,
  upload.single('image'),
  asyncHandler(async (req: AuthRequest, res) => {
    if (!req.file) {
      throw new AppError('No file uploaded', 400)
    }

    let imageUrl: string

    if (config.storageProvider === 'supabase') {
      // Upload to Supabase Storage
      const fileBuffer = fs.readFileSync(req.file.path)
      const fileName = `products/${req.file.filename}`

      const { data, error } = await supabaseAdmin.storage
        .from('images')
        .upload(fileName, fileBuffer, {
          contentType: req.file.mimetype,
        })

      if (error) {
        throw new AppError(error.message, 400)
      }

      const { data: publicUrl } = supabaseAdmin.storage
        .from('images')
        .getPublicUrl(fileName)

      imageUrl = publicUrl.publicUrl

      // Clean up local file
      fs.unlinkSync(req.file.path)
    } else {
      // Use local storage
      imageUrl = `/uploads/${req.file.filename}`
    }

    res.json({
      success: true,
      data: {
        url: imageUrl,
        filename: req.file.filename,
        size: req.file.size,
        mimetype: req.file.mimetype,
      },
    })
  })
)

// Upload multiple images
router.post(
  '/images',
  authenticate,
  requireAdmin,
  upload.array('images', 10),
  asyncHandler(async (req: AuthRequest, res) => {
    const files = req.files as Express.Multer.File[]

    if (!files || files.length === 0) {
      throw new AppError('No files uploaded', 400)
    }

    const uploadedImages = []

    for (const file of files) {
      let imageUrl: string

      if (config.storageProvider === 'supabase') {
        const fileBuffer = fs.readFileSync(file.path)
        const fileName = `products/${file.filename}`

        const { error } = await supabaseAdmin.storage
          .from('images')
          .upload(fileName, fileBuffer, {
            contentType: file.mimetype,
          })

        if (error) {
          console.error(`Failed to upload ${file.filename}:`, error)
          continue
        }

        const { data: publicUrl } = supabaseAdmin.storage
          .from('images')
          .getPublicUrl(fileName)

        imageUrl = publicUrl.publicUrl
        fs.unlinkSync(file.path)
      } else {
        imageUrl = `/uploads/${file.filename}`
      }

      uploadedImages.push({
        url: imageUrl,
        filename: file.filename,
        size: file.size,
        mimetype: file.mimetype,
      })
    }

    res.json({
      success: true,
      data: {
        images: uploadedImages,
      },
    })
  })
)

// Delete image
router.delete('/:filename', authenticate, requireAdmin, asyncHandler(async (req: AuthRequest, res) => {
  const { filename } = req.params

  if (config.storageProvider === 'supabase') {
    const { error } = await supabaseAdmin.storage
      .from('images')
      .remove([`products/${filename}`])

    if (error) {
      throw new AppError(error.message, 400)
    }
  } else {
    const filePath = path.join(process.cwd(), config.uploadDir, filename)
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }
  }

  res.json({
    success: true,
    message: 'Image deleted successfully',
  })
}))

export default router
