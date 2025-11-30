import { Link } from 'react-router-dom'
import { ArrowRight, Truck, Shield, RefreshCw, Headphones } from 'lucide-react'
import ProductGrid from '../components/products/ProductGrid'

// Mock featured products - replace with API call
const featuredProducts = [
  {
    id: '1',
    name: 'Linen Blend Armchair',
    price: 599,
    originalPrice: 749,
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=533&fit=crop',
    category: 'furniture',
    isSale: true,
  },
  {
    id: '2',
    name: 'Woven Cotton Throw Blanket',
    price: 89,
    image: 'https://images.unsplash.com/photo-1544457070-4cd773b4d71e?w=400&h=533&fit=crop',
    category: 'textiles',
    isNew: true,
  },
  {
    id: '3',
    name: 'Ceramic Vase Set',
    price: 129,
    image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=400&h=533&fit=crop',
    category: 'decor',
  },
  {
    id: '4',
    name: 'Organic Cotton Robe',
    price: 145,
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400&h=533&fit=crop',
    category: 'clothing',
    isNew: true,
  },
]

const categories = [
  {
    name: 'Furniture',
    description: 'Timeless pieces for every room',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&h=400&fit=crop',
    href: '/products/furniture',
  },
  {
    name: 'Textiles',
    description: 'Soft fabrics & cozy comfort',
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&h=400&fit=crop',
    href: '/products/textiles',
  },
  {
    name: 'Decor',
    description: 'Finishing touches that matter',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&h=400&fit=crop',
    href: '/products/decor',
  },
  {
    name: 'Clothing',
    description: 'Comfortable home attire',
    image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&h=400&fit=crop',
    href: '/products/clothing',
  },
]

const features = [
  {
    icon: Truck,
    title: 'Free Shipping',
    description: 'On orders over $150',
  },
  {
    icon: Shield,
    title: 'Quality Guarantee',
    description: 'Handpicked materials',
  },
  {
    icon: RefreshCw,
    title: 'Easy Returns',
    description: '30-day return policy',
  },
  {
    icon: Headphones,
    title: 'Support',
    description: '24/7 customer service',
  },
]

export default function Home() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative h-[70vh] min-h-[500px] flex items-center">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              'url(https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1920&h=1080&fit=crop)',
          }}
        >
          <div className="absolute inset-0 bg-secondary-900/40" />
        </div>
        <div className="container-custom relative z-10">
          <div className="max-w-2xl">
            <h1 className="font-display text-4xl md:text-5xl lg:text-6xl text-white mb-6">
              Create a Home That Tells Your Story
            </h1>
            <p className="text-lg text-primary-100 mb-8">
              Discover curated collections of furniture, textiles, and home goods designed for
              modern living. Quality craftsmanship meets timeless design.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/products" className="btn-primary">
                Shop Collection
              </Link>
              <Link to="/about" className="btn bg-white/20 text-white backdrop-blur hover:bg-white/30">
                Our Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white py-8 border-b">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((feature) => (
              <div key={feature.title} className="flex items-center gap-4">
                <div className="p-3 bg-primary-100 rounded-lg">
                  <feature.icon className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-medium text-secondary-800">{feature.title}</h3>
                  <p className="text-sm text-secondary-500">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 lg:py-24">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl lg:text-4xl text-secondary-800 mb-4">
              Shop by Category
            </h2>
            <p className="text-secondary-500 max-w-2xl mx-auto">
              Explore our carefully curated collections, each designed to bring warmth and
              character to your home.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Link
                key={category.name}
                to={category.href}
                className="group relative aspect-[4/5] overflow-hidden rounded-xl"
              >
                <img
                  src={category.image}
                  alt={category.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-secondary-900/80 via-secondary-900/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <h3 className="font-display text-xl text-white mb-1">{category.name}</h3>
                  <p className="text-primary-100 text-sm mb-3">{category.description}</p>
                  <span className="inline-flex items-center text-sm text-white font-medium group-hover:gap-2 transition-all">
                    Shop Now <ArrowRight size={16} className="ml-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="container-custom">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="font-display text-3xl lg:text-4xl text-secondary-800 mb-4">
                Featured Products
              </h2>
              <p className="text-secondary-500">
                Our most loved pieces, chosen by you.
              </p>
            </div>
            <Link
              to="/products"
              className="hidden md:inline-flex items-center text-primary-600 font-medium hover:text-primary-700"
            >
              View All <ArrowRight size={16} className="ml-1" />
            </Link>
          </div>
          <ProductGrid products={featuredProducts} />
          <div className="mt-8 text-center md:hidden">
            <Link to="/products" className="btn-outline">
              View All Products
            </Link>
          </div>
        </div>
      </section>

      {/* About / Story Section */}
      <section className="py-16 lg:py-24">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <img
                src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=600&fit=crop"
                alt="Our workshop"
                className="rounded-xl"
              />
            </div>
            <div>
              <h2 className="font-display text-3xl lg:text-4xl text-secondary-800 mb-6">
                Thoughtfully Made for Everyday Living
              </h2>
              <p className="text-secondary-600 mb-6">
                At Hearth & Home, we believe your home should be a sanctuary. Every piece in our
                collection is carefully selected for its quality, sustainability, and timeless
                design.
              </p>
              <p className="text-secondary-600 mb-8">
                We work directly with artisans and manufacturers who share our commitment to
                ethical production and environmental responsibility.
              </p>
              <Link to="/about" className="btn-outline">
                Learn More About Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter CTA */}
      <section className="py-16 lg:py-24 bg-primary-800">
        <div className="container-custom text-center">
          <h2 className="font-display text-3xl lg:text-4xl text-white mb-4">
            Join the Hearth & Home Community
          </h2>
          <p className="text-primary-200 mb-8 max-w-xl mx-auto">
            Subscribe to receive exclusive offers, design inspiration, and early access to new
            collections.
          </p>
          <form className="max-w-md mx-auto flex gap-3">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-400"
            />
            <button type="submit" className="btn bg-white text-primary-800 hover:bg-primary-50">
              Subscribe
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
