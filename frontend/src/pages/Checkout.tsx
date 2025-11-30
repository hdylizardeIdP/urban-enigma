import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { ChevronRight, Lock } from 'lucide-react'
import { useCartStore } from '../stores/cartStore'
import Input from '../components/ui/Input'
import toast from 'react-hot-toast'

interface CheckoutForm {
  email: string
  firstName: string
  lastName: string
  address: string
  apartment?: string
  city: string
  state: string
  zipCode: string
  country: string
  phone: string
  saveInfo: boolean
  shippingMethod: 'standard' | 'express'
}

export default function Checkout() {
  const navigate = useNavigate()
  const { items, getTotal, clearCart } = useCartStore()
  const [step, setStep] = useState<'shipping' | 'payment'>('shipping')
  const [isProcessing, setIsProcessing] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<CheckoutForm>({
    defaultValues: {
      country: 'United States',
      shippingMethod: 'standard',
    },
  })

  const shippingMethod = watch('shippingMethod')
  const subtotal = getTotal()
  const shipping = shippingMethod === 'express' ? 25 : subtotal >= 150 ? 0 : 15
  const tax = subtotal * 0.08
  const total = subtotal + shipping + tax

  const onSubmit = async (data: CheckoutForm) => {
    if (step === 'shipping') {
      setStep('payment')
      return
    }

    setIsProcessing(true)
    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setIsProcessing(false)
    clearCart()
    toast.success('Order placed successfully!')
    navigate('/orders')
  }

  if (items.length === 0) {
    return (
      <div className="py-16 lg:py-24">
        <div className="container-custom text-center">
          <h1 className="font-display text-3xl text-secondary-800 mb-4">
            Your cart is empty
          </h1>
          <Link to="/products" className="btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="py-8 lg:py-12 bg-secondary-50 min-h-screen">
      <div className="container-custom">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-secondary-500 mb-8">
          <Link to="/cart" className="hover:text-primary-600">Cart</Link>
          <ChevronRight size={14} />
          <span className={step === 'shipping' ? 'text-secondary-800 font-medium' : ''}>
            Shipping
          </span>
          <ChevronRight size={14} />
          <span className={step === 'payment' ? 'text-secondary-800 font-medium' : ''}>
            Payment
          </span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Form */}
          <div>
            <form onSubmit={handleSubmit(onSubmit)}>
              {step === 'shipping' && (
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <h2 className="font-display text-xl text-secondary-800 mb-6">
                    Contact Information
                  </h2>
                  <Input
                    label="Email"
                    type="email"
                    {...register('email', { required: 'Email is required' })}
                    error={errors.email?.message}
                  />

                  <h2 className="font-display text-xl text-secondary-800 mb-6 mt-8">
                    Shipping Address
                  </h2>
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="First Name"
                      {...register('firstName', { required: 'Required' })}
                      error={errors.firstName?.message}
                    />
                    <Input
                      label="Last Name"
                      {...register('lastName', { required: 'Required' })}
                      error={errors.lastName?.message}
                    />
                  </div>
                  <div className="mt-4">
                    <Input
                      label="Address"
                      {...register('address', { required: 'Required' })}
                      error={errors.address?.message}
                    />
                  </div>
                  <div className="mt-4">
                    <Input
                      label="Apartment, suite, etc. (optional)"
                      {...register('apartment')}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4 mt-4">
                    <Input
                      label="City"
                      {...register('city', { required: 'Required' })}
                      error={errors.city?.message}
                    />
                    <Input
                      label="State"
                      {...register('state', { required: 'Required' })}
                      error={errors.state?.message}
                    />
                    <Input
                      label="ZIP Code"
                      {...register('zipCode', { required: 'Required' })}
                      error={errors.zipCode?.message}
                    />
                  </div>
                  <div className="mt-4">
                    <Input
                      label="Phone"
                      type="tel"
                      {...register('phone', { required: 'Required' })}
                      error={errors.phone?.message}
                    />
                  </div>

                  <h2 className="font-display text-xl text-secondary-800 mb-6 mt-8">
                    Shipping Method
                  </h2>
                  <div className="space-y-3">
                    <label className="flex items-center justify-between p-4 border rounded-lg cursor-pointer hover:border-primary-500">
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          value="standard"
                          {...register('shippingMethod')}
                          className="w-4 h-4 text-primary-600"
                        />
                        <div>
                          <p className="font-medium text-secondary-800">Standard Shipping</p>
                          <p className="text-sm text-secondary-500">5-7 business days</p>
                        </div>
                      </div>
                      <span className="font-medium">
                        {subtotal >= 150 ? 'Free' : '$15.00'}
                      </span>
                    </label>
                    <label className="flex items-center justify-between p-4 border rounded-lg cursor-pointer hover:border-primary-500">
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          value="express"
                          {...register('shippingMethod')}
                          className="w-4 h-4 text-primary-600"
                        />
                        <div>
                          <p className="font-medium text-secondary-800">Express Shipping</p>
                          <p className="text-sm text-secondary-500">2-3 business days</p>
                        </div>
                      </div>
                      <span className="font-medium">$25.00</span>
                    </label>
                  </div>

                  <button type="submit" className="btn-primary w-full mt-8">
                    Continue to Payment
                  </button>
                </div>
              )}

              {step === 'payment' && (
                <div className="bg-white rounded-xl p-6 shadow-sm">
                  <h2 className="font-display text-xl text-secondary-800 mb-6">
                    Payment Details
                  </h2>

                  <div className="p-4 bg-secondary-50 rounded-lg mb-6 text-center text-secondary-600">
                    <Lock className="w-8 h-8 mx-auto mb-2 text-primary-600" />
                    <p className="text-sm">
                      This is a demo checkout. No real payment will be processed.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <Input label="Card Number" placeholder="4242 4242 4242 4242" />
                    <div className="grid grid-cols-2 gap-4">
                      <Input label="Expiry Date" placeholder="MM/YY" />
                      <Input label="CVC" placeholder="123" />
                    </div>
                    <Input label="Name on Card" placeholder="John Doe" />
                  </div>

                  <div className="flex gap-4 mt-8">
                    <button
                      type="button"
                      onClick={() => setStep('shipping')}
                      className="btn-secondary flex-1"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={isProcessing}
                      className="btn-primary flex-1"
                    >
                      {isProcessing ? 'Processing...' : `Pay $${total.toFixed(2)}`}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>

          {/* Order Summary */}
          <div>
            <div className="bg-white rounded-xl p-6 shadow-sm sticky top-24">
              <h2 className="font-display text-xl text-secondary-800 mb-6">
                Order Summary
              </h2>

              <div className="space-y-4 mb-6">
                {items.map((item) => (
                  <div key={item.id} className="flex gap-4">
                    <div className="relative">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-20 object-cover rounded"
                      />
                      <span className="absolute -top-2 -right-2 w-5 h-5 bg-secondary-500 text-white text-xs rounded-full flex items-center justify-center">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-secondary-800 text-sm">{item.name}</p>
                      {item.variant?.color && (
                        <p className="text-xs text-secondary-500">{item.variant.color}</p>
                      )}
                    </div>
                    <p className="font-medium text-secondary-800">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-3">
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
                <div className="flex justify-between text-secondary-600">
                  <span>Tax</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between font-semibold text-secondary-800 text-lg">
                    <span>Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
