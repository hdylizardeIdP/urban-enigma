import { Link } from 'react-router-dom'
import { Package, ChevronRight, ExternalLink } from 'lucide-react'

// Mock orders data - replace with API call
const orders = [
  {
    id: 'ORD-001',
    date: '2024-01-15',
    status: 'delivered',
    total: 748.00,
    items: [
      {
        id: '1',
        name: 'Linen Blend Armchair',
        price: 599,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=100&h=100&fit=crop',
      },
      {
        id: '2',
        name: 'Woven Cotton Throw Blanket',
        price: 89,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1544457070-4cd773b4d71e?w=100&h=100&fit=crop',
      },
    ],
  },
  {
    id: 'ORD-002',
    date: '2024-01-20',
    status: 'shipped',
    total: 349.00,
    items: [
      {
        id: '5',
        name: 'Walnut Side Table',
        price: 349,
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1499933374294-4584851497cc?w=100&h=100&fit=crop',
      },
    ],
  },
]

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}

export default function Orders() {
  if (orders.length === 0) {
    return (
      <div className="py-16 lg:py-24">
        <div className="container-custom text-center">
          <Package className="w-16 h-16 mx-auto text-secondary-300 mb-6" />
          <h1 className="font-display text-3xl text-secondary-800 mb-4">
            No Orders Yet
          </h1>
          <p className="text-secondary-500 mb-8">
            When you place an order, it will appear here.
          </p>
          <Link to="/products" className="btn-primary">
            Start Shopping
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="py-8 lg:py-12">
      <div className="container-custom">
        <h1 className="font-display text-3xl lg:text-4xl text-secondary-800 mb-8">
          My Orders
        </h1>

        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl border overflow-hidden">
              {/* Order Header */}
              <div className="p-6 bg-secondary-50 border-b flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-6">
                  <div>
                    <p className="text-sm text-secondary-500">Order number</p>
                    <p className="font-medium text-secondary-800">{order.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500">Date placed</p>
                    <p className="font-medium text-secondary-800">
                      {new Date(order.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-secondary-500">Total amount</p>
                    <p className="font-medium text-secondary-800">
                      ${order.total.toFixed(2)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${
                      statusColors[order.status as keyof typeof statusColors]
                    }`}
                  >
                    {order.status}
                  </span>
                  <Link
                    to={`/orders/${order.id}`}
                    className="text-primary-600 hover:text-primary-700 font-medium text-sm inline-flex items-center gap-1"
                  >
                    View Details <ChevronRight size={16} />
                  </Link>
                </div>
              </div>

              {/* Order Items */}
              <div className="p-6">
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex gap-4">
                      <Link to={`/product/${item.id}`} className="flex-shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/product/${item.id}`}
                          className="font-medium text-secondary-800 hover:text-primary-600"
                        >
                          {item.name}
                        </Link>
                        <p className="text-sm text-secondary-500">
                          Qty: {item.quantity}
                        </p>
                      </div>
                      <p className="font-medium text-secondary-800">
                        ${item.price.toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>

                {order.status === 'shipped' && (
                  <div className="mt-6 pt-6 border-t">
                    <a
                      href="#"
                      className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium"
                    >
                      Track Package <ExternalLink size={16} />
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
