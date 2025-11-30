import { Link } from 'react-router-dom'
import { Heart, ShoppingBag } from 'lucide-react'
import { useState } from 'react'
import { useCartStore } from '../../stores/cartStore'
import toast from 'react-hot-toast'

interface ProductCardProps {
  id: string
  name: string
  price: number
  originalPrice?: number
  image: string
  category: string
  isNew?: boolean
  isSale?: boolean
}

export default function ProductCard({
  id,
  name,
  price,
  originalPrice,
  image,
  category,
  isNew = false,
  isSale = false,
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const addItem = useCartStore((state) => state.addItem)

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    addItem({
      productId: id,
      name,
      price,
      quantity: 1,
      image,
    })
    toast.success(`${name} added to cart`)
  }

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsWishlisted(!isWishlisted)
    toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist')
  }

  const discount = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0

  return (
    <Link
      to={`/product/${id}`}
      className="group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="card overflow-hidden">
        {/* Image */}
        <div className="relative aspect-[3/4] overflow-hidden bg-secondary-100">
          <img
            src={image}
            alt={name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {isNew && (
              <span className="bg-primary-600 text-white text-xs font-medium px-2 py-1 rounded">
                New
              </span>
            )}
            {isSale && (
              <span className="bg-red-500 text-white text-xs font-medium px-2 py-1 rounded">
                -{discount}%
              </span>
            )}
          </div>

          {/* Wishlist button */}
          <button
            onClick={handleWishlist}
            className="absolute top-3 right-3 p-2 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <Heart
              size={18}
              className={isWishlisted ? 'fill-red-500 text-red-500' : 'text-secondary-600'}
            />
          </button>

          {/* Quick add button */}
          <div
            className={`absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent transition-opacity duration-300 ${
              isHovered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <button
              onClick={handleQuickAdd}
              className="w-full btn bg-white text-secondary-800 hover:bg-primary-50 py-2"
            >
              <ShoppingBag size={16} className="mr-2" />
              Quick Add
            </button>
          </div>
        </div>

        {/* Details */}
        <div className="p-4">
          <p className="text-sm text-secondary-500 mb-1 capitalize">{category}</p>
          <h3 className="font-medium text-secondary-800 mb-2 group-hover:text-primary-600 transition-colors line-clamp-2">
            {name}
          </h3>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-secondary-900">
              ${price.toFixed(2)}
            </span>
            {originalPrice && (
              <span className="text-sm text-secondary-400 line-through">
                ${originalPrice.toFixed(2)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
