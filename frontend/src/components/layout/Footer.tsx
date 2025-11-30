import { Link } from 'react-router-dom'
import { Instagram, Facebook, Twitter, Mail } from 'lucide-react'

const footerLinks = {
  shop: [
    { name: 'Furniture', href: '/products/furniture' },
    { name: 'Textiles', href: '/products/textiles' },
    { name: 'Decor', href: '/products/decor' },
    { name: 'Clothing', href: '/products/clothing' },
    { name: 'New Arrivals', href: '/products?sort=newest' },
    { name: 'Sale', href: '/products?sale=true' },
  ],
  help: [
    { name: 'Contact Us', href: '/contact' },
    { name: 'FAQs', href: '/faqs' },
    { name: 'Shipping', href: '/shipping' },
    { name: 'Returns', href: '/returns' },
    { name: 'Size Guide', href: '/size-guide' },
  ],
  company: [
    { name: 'About Us', href: '/about' },
    { name: 'Sustainability', href: '/sustainability' },
    { name: 'Careers', href: '/careers' },
    { name: 'Press', href: '/press' },
  ],
}

export default function Footer() {
  return (
    <footer className="bg-secondary-900 text-secondary-200">
      {/* Newsletter */}
      <div className="border-b border-secondary-800">
        <div className="container-custom py-12">
          <div className="max-w-xl mx-auto text-center">
            <h3 className="font-display text-2xl text-white mb-2">
              Join Our Community
            </h3>
            <p className="text-secondary-400 mb-6">
              Subscribe for exclusive offers, design inspiration, and early access to new collections.
            </p>
            <form className="flex gap-3">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 bg-secondary-800 border border-secondary-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-white placeholder-secondary-500"
              />
              <button type="submit" className="btn-primary">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Links */}
      <div className="container-custom py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h4 className="font-display text-lg text-white mb-4">Shop</h4>
            <ul className="space-y-3">
              {footerLinks.shop.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="hover:text-primary-400 transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display text-lg text-white mb-4">Help</h4>
            <ul className="space-y-3">
              {footerLinks.help.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="hover:text-primary-400 transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display text-lg text-white mb-4">Company</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="hover:text-primary-400 transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-display text-lg text-white mb-4">Connect</h4>
            <div className="flex space-x-4 mb-6">
              <a href="#" className="hover:text-primary-400 transition-colors">
                <Instagram size={20} />
              </a>
              <a href="#" className="hover:text-primary-400 transition-colors">
                <Facebook size={20} />
              </a>
              <a href="#" className="hover:text-primary-400 transition-colors">
                <Twitter size={20} />
              </a>
              <a href="#" className="hover:text-primary-400 transition-colors">
                <Mail size={20} />
              </a>
            </div>
            <p className="text-sm text-secondary-400">
              Customer Service<br />
              <a href="mailto:hello@hearthandhome.com" className="hover:text-primary-400">
                hello@hearthandhome.com
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-secondary-800">
        <div className="container-custom py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-secondary-500">
            &copy; {new Date().getFullYear()} Hearth & Home. All rights reserved.
          </p>
          <div className="flex space-x-6 text-sm text-secondary-500">
            <Link to="/privacy" className="hover:text-secondary-300">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-secondary-300">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
