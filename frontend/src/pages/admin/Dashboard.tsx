import { Link } from 'react-router-dom'
import {
  Package,
  ShoppingCart,
  Users,
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'

const stats = [
  {
    name: 'Total Revenue',
    value: '$45,231.89',
    change: '+20.1%',
    trend: 'up',
    icon: DollarSign,
  },
  {
    name: 'Orders',
    value: '356',
    change: '+12.5%',
    trend: 'up',
    icon: ShoppingCart,
  },
  {
    name: 'Products',
    value: '128',
    change: '+3.2%',
    trend: 'up',
    icon: Package,
  },
  {
    name: 'Customers',
    value: '1,234',
    change: '-2.4%',
    trend: 'down',
    icon: Users,
  },
]

const recentOrders = [
  { id: 'ORD-001', customer: 'John Doe', total: 599, status: 'delivered' },
  { id: 'ORD-002', customer: 'Jane Smith', total: 349, status: 'shipped' },
  { id: 'ORD-003', customer: 'Bob Wilson', total: 189, status: 'processing' },
  { id: 'ORD-004', customer: 'Alice Brown', total: 745, status: 'pending' },
]

const topProducts = [
  { name: 'Linen Blend Armchair', sold: 124, revenue: 74276 },
  { name: 'Walnut Side Table', sold: 98, revenue: 34202 },
  { name: 'Cotton Throw Blanket', sold: 87, revenue: 7743 },
  { name: 'Ceramic Vase Set', sold: 76, revenue: 9804 },
]

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
}

export default function AdminDashboard() {
  return (
    <div className="py-8 lg:py-12">
      <div className="container-custom">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-3xl lg:text-4xl text-secondary-800">
            Dashboard
          </h1>
          <div className="flex gap-4">
            <Link to="/admin/products" className="btn-secondary">
              Manage Products
            </Link>
            <Link to="/admin/orders" className="btn-primary">
              View Orders
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <div key={stat.name} className="bg-white rounded-xl border p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-primary-100 rounded-lg">
                  <stat.icon className="w-5 h-5 text-primary-600" />
                </div>
                <span
                  className={`inline-flex items-center text-sm font-medium ${
                    stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {stat.change}
                  {stat.trend === 'up' ? (
                    <ArrowUpRight size={16} />
                  ) : (
                    <ArrowDownRight size={16} />
                  )}
                </span>
              </div>
              <p className="text-2xl font-semibold text-secondary-800">
                {stat.value}
              </p>
              <p className="text-sm text-secondary-500">{stat.name}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Recent Orders */}
          <div className="bg-white rounded-xl border">
            <div className="p-6 border-b flex items-center justify-between">
              <h2 className="font-display text-xl text-secondary-800">
                Recent Orders
              </h2>
              <Link
                to="/admin/orders"
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                View all
              </Link>
            </div>
            <div className="divide-y">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 flex items-center justify-between hover:bg-secondary-50"
                >
                  <div>
                    <p className="font-medium text-secondary-800">{order.id}</p>
                    <p className="text-sm text-secondary-500">{order.customer}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-secondary-800">
                      ${order.total.toFixed(2)}
                    </p>
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-xs font-medium capitalize ${
                        statusColors[order.status as keyof typeof statusColors]
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Products */}
          <div className="bg-white rounded-xl border">
            <div className="p-6 border-b flex items-center justify-between">
              <h2 className="font-display text-xl text-secondary-800">
                Top Products
              </h2>
              <Link
                to="/admin/products"
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                View all
              </Link>
            </div>
            <div className="divide-y">
              {topProducts.map((product) => (
                <div
                  key={product.name}
                  className="p-4 flex items-center justify-between hover:bg-secondary-50"
                >
                  <div>
                    <p className="font-medium text-secondary-800">{product.name}</p>
                    <p className="text-sm text-secondary-500">
                      {product.sold} sold
                    </p>
                  </div>
                  <p className="font-medium text-secondary-800">
                    ${product.revenue.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Stats Chart Placeholder */}
        <div className="mt-8 bg-white rounded-xl border p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl text-secondary-800">
              Revenue Overview
            </h2>
            <select className="px-3 py-2 border rounded-lg text-sm">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              <option>Last 3 months</option>
              <option>Last year</option>
            </select>
          </div>
          <div className="h-64 flex items-center justify-center bg-secondary-50 rounded-lg">
            <div className="text-center">
              <TrendingUp className="w-12 h-12 mx-auto text-secondary-300 mb-2" />
              <p className="text-secondary-500">
                Chart component would go here
              </p>
              <p className="text-sm text-secondary-400">
                Integrate with recharts or chart.js
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
