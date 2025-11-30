import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, Package, Heart, MapPin, CreditCard, LogOut, Settings } from 'lucide-react'
import { useAuthStore } from '../stores/authStore'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import toast from 'react-hot-toast'

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'orders', label: 'Orders', icon: Package },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
  { id: 'payment', label: 'Payment', icon: CreditCard },
  { id: 'settings', label: 'Settings', icon: Settings },
]

export default function Account() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const [activeTab, setActiveTab] = useState('profile')
  const [isLoading, setIsLoading] = useState(false)

  if (!user) {
    navigate('/login')
    return null
  }

  const handleLogout = () => {
    logout()
    toast.success('You have been logged out')
    navigate('/')
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setIsLoading(false)
    toast.success('Profile updated successfully')
  }

  return (
    <div className="py-8 lg:py-12">
      <div className="container-custom">
        <h1 className="font-display text-3xl lg:text-4xl text-secondary-800 mb-8">
          My Account
        </h1>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border p-6">
              <div className="text-center mb-6">
                <div className="w-20 h-20 mx-auto bg-primary-100 rounded-full flex items-center justify-center mb-3">
                  <span className="text-2xl font-display text-primary-600">
                    {user.firstName[0]}{user.lastName[0]}
                  </span>
                </div>
                <h2 className="font-medium text-secondary-800">
                  {user.firstName} {user.lastName}
                </h2>
                <p className="text-sm text-secondary-500">{user.email}</p>
              </div>

              <nav className="space-y-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                      activeTab === tab.id
                        ? 'bg-primary-50 text-primary-600'
                        : 'text-secondary-600 hover:bg-secondary-50'
                    }`}
                  >
                    <tab.icon size={18} />
                    {tab.label}
                  </button>
                ))}
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </nav>
            </div>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl border p-6">
              {activeTab === 'profile' && (
                <div>
                  <h2 className="font-display text-xl text-secondary-800 mb-6">
                    Profile Information
                  </h2>
                  <form onSubmit={handleSaveProfile} className="space-y-6 max-w-lg">
                    <div className="grid grid-cols-2 gap-4">
                      <Input label="First Name" defaultValue={user.firstName} />
                      <Input label="Last Name" defaultValue={user.lastName} />
                    </div>
                    <Input label="Email" type="email" defaultValue={user.email} />
                    <Input label="Phone" type="tel" placeholder="+1 (555) 000-0000" />

                    <div className="pt-4 border-t">
                      <h3 className="font-medium text-secondary-800 mb-4">
                        Change Password
                      </h3>
                      <div className="space-y-4">
                        <Input label="Current Password" type="password" />
                        <Input label="New Password" type="password" />
                        <Input label="Confirm New Password" type="password" />
                      </div>
                    </div>

                    <Button type="submit" loading={isLoading}>
                      Save Changes
                    </Button>
                  </form>
                </div>
              )}

              {activeTab === 'orders' && (
                <div>
                  <h2 className="font-display text-xl text-secondary-800 mb-6">
                    Order History
                  </h2>
                  <p className="text-secondary-500">
                    You haven't placed any orders yet.{' '}
                    <Link to="/products" className="text-primary-600 hover:underline">
                      Start shopping
                    </Link>
                  </p>
                </div>
              )}

              {activeTab === 'wishlist' && (
                <div>
                  <h2 className="font-display text-xl text-secondary-800 mb-6">
                    My Wishlist
                  </h2>
                  <p className="text-secondary-500">
                    Your wishlist is empty.{' '}
                    <Link to="/products" className="text-primary-600 hover:underline">
                      Browse products
                    </Link>
                  </p>
                </div>
              )}

              {activeTab === 'addresses' && (
                <div>
                  <h2 className="font-display text-xl text-secondary-800 mb-6">
                    Saved Addresses
                  </h2>
                  <Button variant="outline">Add New Address</Button>
                </div>
              )}

              {activeTab === 'payment' && (
                <div>
                  <h2 className="font-display text-xl text-secondary-800 mb-6">
                    Payment Methods
                  </h2>
                  <Button variant="outline">Add Payment Method</Button>
                </div>
              )}

              {activeTab === 'settings' && (
                <div>
                  <h2 className="font-display text-xl text-secondary-800 mb-6">
                    Account Settings
                  </h2>
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-medium text-secondary-800 mb-3">
                        Email Preferences
                      </h3>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          defaultChecked
                          className="w-4 h-4 rounded border-secondary-300 text-primary-600"
                        />
                        <span className="text-secondary-600">
                          Receive order updates via email
                        </span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer mt-2">
                        <input
                          type="checkbox"
                          defaultChecked
                          className="w-4 h-4 rounded border-secondary-300 text-primary-600"
                        />
                        <span className="text-secondary-600">
                          Receive marketing emails and promotions
                        </span>
                      </label>
                    </div>

                    <div className="pt-6 border-t">
                      <h3 className="font-medium text-red-600 mb-3">Danger Zone</h3>
                      <Button variant="outline" className="text-red-600 border-red-600 hover:bg-red-50">
                        Delete Account
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
