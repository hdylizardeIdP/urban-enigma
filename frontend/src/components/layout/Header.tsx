import { Link } from 'react-router-dom'
import { useState } from 'react'
import { Menu, X, ShoppingBag, User, Search } from 'lucide-react'
import { useCartStore } from '../../stores/cartStore'
import { useAuthStore } from '../../stores/authStore'

const navigation = [
  { name: 'Home', href: '/' },
  { name: 'Furniture', href: '/products/furniture' },
  { name: 'Textiles', href: '/products/textiles' },
  { name: 'Decor', href: '/products/decor' },
  { name: 'Clothing', href: '/products/clothing' },
]

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const cartItems = useCartStore((state) => state.items)
  const user = useAuthStore((state) => state.user)
  const cartItemCount = cartItems.reduce((acc, item) => acc + item.quantity, 0)

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      {/* Announcement bar */}
      <div className="bg-primary-800 text-primary-50 text-center py-2 text-sm">
        Free shipping on orders over $150 | Use code WELCOME10 for 10% off
      </div>

      <nav className="container-custom">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Mobile menu button */}
          <button
            type="button"
            className="lg:hidden p-2 text-secondary-600"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <span className="font-display text-2xl lg:text-3xl font-semibold text-primary-800">
              Hearth & Home
            </span>
          </Link>

          {/* Desktop navigation */}
          <div className="hidden lg:flex items-center space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className="text-secondary-600 hover:text-primary-600 font-medium transition-colors"
              >
                {item.name}
              </Link>
            ))}
          </div>

          {/* Right side icons */}
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 text-secondary-600 hover:text-primary-600 transition-colors"
            >
              <Search size={20} />
            </button>

            <Link
              to={user ? '/account' : '/login'}
              className="p-2 text-secondary-600 hover:text-primary-600 transition-colors"
            >
              <User size={20} />
            </Link>

            <Link
              to="/cart"
              className="p-2 text-secondary-600 hover:text-primary-600 transition-colors relative"
            >
              <ShoppingBag size={20} />
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cartItemCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Search bar */}
        {searchOpen && (
          <div className="py-4 border-t">
            <div className="relative">
              <input
                type="text"
                placeholder="Search for products..."
                className="input pl-10"
                autoFocus
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400" size={20} />
            </div>
          </div>
        )}
      </nav>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t">
          <div className="container-custom py-4 space-y-4">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className="block text-secondary-600 hover:text-primary-600 font-medium py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}
