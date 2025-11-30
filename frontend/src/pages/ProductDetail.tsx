import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Minus, Plus, Heart, Share2, Truck, RotateCcw, Shield, ChevronRight } from 'lucide-react'
import { useCartStore } from '../stores/cartStore'
import toast from 'react-hot-toast'
import ProductGrid from '../components/products/ProductGrid'

// Mock product data - replace with API call
const product = {
  id: '1',
  name: 'Linen Blend Armchair',
  price: 599,
  originalPrice: 749,
  description:
    'A beautifully crafted armchair featuring a solid oak frame and premium linen blend upholstery. The timeless design combines comfort with elegance, making it perfect for living rooms, reading nooks, or bedrooms.',
  images: [
    'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&h=1000&fit=crop',
    'https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?w=800&h=1000&fit=crop',
    'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=800&h=1000&fit=crop',
  ],
  category: 'furniture',
  colors: ['Natural', 'Charcoal', 'Sage'],
  materials: ['Linen blend fabric', 'Solid oak frame', 'High-density foam cushion'],
  dimensions: 'W: 75cm x D: 80cm x H: 85cm',
  care: 'Professional cleaning recommended. Spot clean with mild soap and water.',
  inStock: true,
  isSale: true,
}

const relatedProducts = [
  {
    id: '5',
    name: 'Walnut Side Table',
    price: 349,
    image: 'https://images.unsplash.com/photo-1499933374294-4584851497cc?w=400&h=533&fit=crop',
    category: 'furniture',
  },
  {
    id: '2',
    name: 'Woven Cotton Throw Blanket',
    price: 89,
    image: 'https://images.unsplash.com/photo-1544457070-4cd773b4d71e?w=400&h=533&fit=crop',
    category: 'textiles',
  },
  {
    id: '7',
    name: 'Brass Table Lamp',
    price: 189,
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=533&fit=crop',
    category: 'decor',
  },
  {
    id: '3',
    name: 'Ceramic Vase Set',
    price: 129,
    image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=400&h=533&fit=crop',
    category: 'decor',
  },
]

export default function ProductDetail() {
  const { id } = useParams()
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedColor, setSelectedColor] = useState(product.colors[0])
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState('description')
  const addItem = useCartStore((state) => state.addItem)

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity,
      image: product.images[0],
      variant: { color: selectedColor },
    })
    toast.success(`${product.name} added to cart`)
  }

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0

  return (
    <div className="py-8 lg:py-12">
      <div className="container-custom">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-secondary-500 mb-8">
          <Link to="/" className="hover:text-primary-600">Home</Link>
          <ChevronRight size={14} />
          <Link to="/products" className="hover:text-primary-600">Products</Link>
          <ChevronRight size={14} />
          <Link to={`/products/${product.category}`} className="hover:text-primary-600 capitalize">
            {product.category}
          </Link>
          <ChevronRight size={14} />
          <span className="text-secondary-800">{product.name}</span>
        </nav>

        {/* Product */}
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Images */}
          <div className="space-y-4">
            <div className="aspect-[4/5] rounded-xl overflow-hidden bg-secondary-100">
              <img
                src={product.images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="grid grid-cols-4 gap-4">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`aspect-square rounded-lg overflow-hidden border-2 transition-colors ${
                    selectedImage === index ? 'border-primary-600' : 'border-transparent'
                  }`}
                >
                  <img src={image} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Details */}
          <div>
            {/* Badges */}
            <div className="flex gap-2 mb-4">
              {product.isSale && (
                <span className="bg-red-500 text-white text-xs font-medium px-2 py-1 rounded">
                  Save {discount}%
                </span>
              )}
              {product.inStock ? (
                <span className="bg-green-100 text-green-700 text-xs font-medium px-2 py-1 rounded">
                  In Stock
                </span>
              ) : (
                <span className="bg-secondary-100 text-secondary-600 text-xs font-medium px-2 py-1 rounded">
                  Out of Stock
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl lg:text-4xl text-secondary-800 mb-4">
              {product.name}
            </h1>

            {/* Price */}
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl font-semibold text-secondary-900">
                ${product.price.toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className="text-lg text-secondary-400 line-through">
                  ${product.originalPrice.toFixed(2)}
                </span>
              )}
            </div>

            <p className="text-secondary-600 mb-8">{product.description}</p>

            {/* Color selection */}
            <div className="mb-6">
              <h3 className="text-sm font-medium text-secondary-800 mb-3">
                Color: <span className="text-secondary-600">{selectedColor}</span>
              </h3>
              <div className="flex gap-3">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 rounded-lg border-2 transition-colors ${
                      selectedColor === color
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-secondary-200 hover:border-secondary-300'
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-8">
              <h3 className="text-sm font-medium text-secondary-800 mb-3">Quantity</h3>
              <div className="inline-flex items-center border rounded-lg">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-3 text-secondary-600 hover:text-secondary-800"
                >
                  <Minus size={18} />
                </button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-3 text-secondary-600 hover:text-secondary-800"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-4 mb-8">
              <button
                onClick={handleAddToCart}
                disabled={!product.inStock}
                className="flex-1 btn-primary disabled:opacity-50"
              >
                Add to Cart
              </button>
              <button className="p-3 border rounded-lg text-secondary-600 hover:text-primary-600 hover:border-primary-600 transition-colors">
                <Heart size={20} />
              </button>
              <button className="p-3 border rounded-lg text-secondary-600 hover:text-primary-600 hover:border-primary-600 transition-colors">
                <Share2 size={20} />
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4 p-4 bg-secondary-50 rounded-xl mb-8">
              <div className="text-center">
                <Truck className="w-6 h-6 mx-auto mb-2 text-primary-600" />
                <span className="text-xs text-secondary-600">Free Shipping</span>
              </div>
              <div className="text-center">
                <RotateCcw className="w-6 h-6 mx-auto mb-2 text-primary-600" />
                <span className="text-xs text-secondary-600">30-Day Returns</span>
              </div>
              <div className="text-center">
                <Shield className="w-6 h-6 mx-auto mb-2 text-primary-600" />
                <span className="text-xs text-secondary-600">2-Year Warranty</span>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b mb-6">
              <div className="flex gap-8">
                {['description', 'materials', 'care'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-4 text-sm font-medium capitalize transition-colors relative ${
                      activeTab === tab
                        ? 'text-primary-600'
                        : 'text-secondary-500 hover:text-secondary-700'
                    }`}
                  >
                    {tab}
                    {activeTab === tab && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-secondary-600">
              {activeTab === 'description' && (
                <div>
                  <p className="mb-4">{product.description}</p>
                  <p><strong>Dimensions:</strong> {product.dimensions}</p>
                </div>
              )}
              {activeTab === 'materials' && (
                <ul className="list-disc pl-5 space-y-2">
                  {product.materials.map((material, i) => (
                    <li key={i}>{material}</li>
                  ))}
                </ul>
              )}
              {activeTab === 'care' && <p>{product.care}</p>}
            </div>
          </div>
        </div>

        {/* Related Products */}
        <section className="mt-16 lg:mt-24">
          <h2 className="font-display text-2xl lg:text-3xl text-secondary-800 mb-8">
            You May Also Like
          </h2>
          <ProductGrid products={relatedProducts} />
        </section>
      </div>
    </div>
  )
}
