import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2, ArrowLeft, ShoppingBag } from 'lucide-react'
import { useCartStore } from '../stores/cartStore'

export default function Cart() {
  const { items, updateQuantity, removeItem, getTotal } = useCartStore()

  const subtotal = getTotal()
  const shipping = subtotal >= 150 ? 0 : 15
  const total = subtotal + shipping

  if (items.length === 0) {
    return (
      <div className="py-16 lg:py-24">
        <div className="container-custom text-center">
          <ShoppingBag className="w-16 h-16 mx-auto text-secondary-300 mb-6" />
          <h1 className="font-display text-3xl text-secondary-800 mb-4">
            Your Cart is Empty
          </h1>
          <p className="text-secondary-500 mb-8">
            Looks like you haven't added anything to your cart yet.
          </p>
          <Link to="/products" className="btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="py-8 lg:py-12">
      <div className="container-custom">
        <h1 className="font-display text-3xl lg:text-4xl text-secondary-800 mb-8">
          Shopping Cart
        </h1>

        <div className="grid lg:grid-cols-3 gap-12">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="space-y-6">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-6 p-4 bg-white rounded-xl border"
                >
                  {/* Image */}
                  <Link to={`/product/${item.productId}`} className="flex-shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-24 h-32 object-cover rounded-lg"
                    />
                  </Link>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/product/${item.productId}`}
                      className="font-medium text-secondary-800 hover:text-primary-600 transition-colors"
                    >
                      {item.name}
                    </Link>
                    {item.variant && (
                      <p className="text-sm text-secondary-500 mt-1">
                        {item.variant.color && `Color: ${item.variant.color}`}
                        {item.variant.size && ` / Size: ${item.variant.size}`}
                      </p>
                    )}
                    <p className="font-semibold text-secondary-800 mt-2">
                      ${item.price.toFixed(2)}
                    </p>

                    {/* Quantity & Remove */}
                    <div className="flex items-center justify-between mt-4">
                      <div className="inline-flex items-center border rounded-lg">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-2 text-secondary-600 hover:text-secondary-800"
                        >
                          <Minus size={16} />
                        </button>
                        <span className="w-10 text-center text-sm font-medium">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-2 text-secondary-600 hover:text-secondary-800"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-2 text-secondary-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Line Total */}
                  <div className="hidden sm:block text-right">
                    <p className="font-semibold text-secondary-800">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 mt-6"
            >
              <ArrowLeft size={18} />
              Continue Shopping
            </Link>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border p-6 sticky top-24">
              <h2 className="font-display text-xl text-secondary-800 mb-6">
                Order Summary
              </h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-secondary-600">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-secondary-600">
                  <span>Shipping</span>
                  <span>
                    {shipping === 0 ? (
                      <span className="text-green-600">Free</span>
                    ) : (
                      `$${shipping.toFixed(2)}`
                    )}
                  </span>
                </div>
                {shipping > 0 && (
                  <p className="text-sm text-secondary-500">
                    Add ${(150 - subtotal).toFixed(2)} more for free shipping
                  </p>
                )}
                <div className="border-t pt-4">
                  <div className="flex justify-between font-semibold text-secondary-800 text-lg">
                    <span>Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Promo Code */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-secondary-700 mb-2">
                  Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter code"
                    className="flex-1 px-4 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <button className="btn-secondary py-2">Apply</button>
                </div>
              </div>

              <Link to="/checkout" className="btn-primary w-full">
                Proceed to Checkout
              </Link>

              <p className="text-xs text-secondary-500 text-center mt-4">
                Secure checkout powered by Stripe
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
