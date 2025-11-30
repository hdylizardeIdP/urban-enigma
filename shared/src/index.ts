// Shared types between frontend and backend

export interface User {
  id: string
  email: string
  firstName: string
  lastName: string
  role: 'customer' | 'admin'
  avatar?: string
  phone?: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description?: string
  imageUrl?: string
  parentId?: string
  sortOrder: number
  children?: Category[]
}

export interface Product {
  id: string
  name: string
  slug: string
  description?: string
  price: number
  originalPrice?: number
  category: Category | null
  images: string[]
  colors: string[]
  sizes: string[]
  materials: string[]
  dimensions?: string
  careInstructions?: string
  stock: number
  status: 'active' | 'draft' | 'archived'
  isFeatured: boolean
  isNew?: boolean
  isSale?: boolean
  createdAt: string
  updatedAt: string
}

export interface CartItem {
  id: string
  productId: string
  name: string
  price: number
  quantity: number
  image: string
  variant?: {
    size?: string
    color?: string
  }
}

export interface Address {
  id?: string
  type?: 'shipping' | 'billing'
  isDefault?: boolean
  firstName: string
  lastName: string
  address: string
  apartment?: string
  city: string
  state: string
  zipCode: string
  country: string
  phone?: string
}

export interface OrderItem {
  id: string
  productId: string
  name: string
  image: string
  quantity: number
  price: number
  variant?: {
    size?: string
    color?: string
  }
}

export interface Order {
  id: string
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded'
  subtotal: number
  shipping: number
  tax: number
  total: number
  items: OrderItem[]
  shippingAddress: Address
  billingAddress?: Address
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface Review {
  id: string
  userId: string
  userName: string
  productId: string
  rating: number
  title?: string
  content?: string
  isVerified: boolean
  createdAt: string
}

// API Response types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  items: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Utility types
export type ProductStatus = Product['status']
export type OrderStatus = Order['status']
export type PaymentStatus = Order['paymentStatus']
