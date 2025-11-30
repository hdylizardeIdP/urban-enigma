import { useState } from 'react'
import { Search, Eye, MoreVertical, Download } from 'lucide-react'
import Button from '../../components/ui/Button'

const orders = [
  {
    id: 'ORD-001',
    customer: { name: 'John Doe', email: 'john@example.com' },
    date: '2024-01-15',
    total: 748.0,
    items: 3,
    status: 'delivered',
    paymentStatus: 'paid',
  },
  {
    id: 'ORD-002',
    customer: { name: 'Jane Smith', email: 'jane@example.com' },
    date: '2024-01-16',
    total: 349.0,
    items: 1,
    status: 'shipped',
    paymentStatus: 'paid',
  },
  {
    id: 'ORD-003',
    customer: { name: 'Bob Wilson', email: 'bob@example.com' },
    date: '2024-01-17',
    total: 189.0,
    items: 2,
    status: 'processing',
    paymentStatus: 'paid',
  },
  {
    id: 'ORD-004',
    customer: { name: 'Alice Brown', email: 'alice@example.com' },
    date: '2024-01-18',
    total: 745.0,
    items: 4,
    status: 'pending',
    paymentStatus: 'pending',
  },
  {
    id: 'ORD-005',
    customer: { name: 'Charlie Davis', email: 'charlie@example.com' },
    date: '2024-01-19',
    total: 299.0,
    items: 2,
    status: 'cancelled',
    paymentStatus: 'refunded',
  },
]

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}

const paymentColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  paid: 'bg-green-100 text-green-700',
  refunded: 'bg-gray-100 text-gray-700',
}

export default function AdminOrders() {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  return (
    <div className="py-8 lg:py-12">
      <div className="container-custom">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-3xl lg:text-4xl text-secondary-800">
            Orders
          </h1>
          <Button variant="secondary">
            <Download size={18} className="mr-2" />
            Export
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {[
            { label: 'All Orders', count: 156, color: 'bg-secondary-100' },
            { label: 'Pending', count: 12, color: 'bg-yellow-100' },
            { label: 'Processing', count: 8, color: 'bg-blue-100' },
            { label: 'Shipped', count: 24, color: 'bg-purple-100' },
            { label: 'Delivered', count: 108, color: 'bg-green-100' },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`${stat.color} rounded-xl p-4 cursor-pointer hover:opacity-80 transition-opacity`}
            >
              <p className="text-2xl font-semibold text-secondary-800">{stat.count}</p>
              <p className="text-sm text-secondary-600">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="bg-white rounded-xl border p-4 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by order ID or customer..."
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border rounded-lg"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <input
              type="date"
              className="px-4 py-2 border rounded-lg"
            />
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary-50 border-b">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-secondary-600">
                    Order ID
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-secondary-600">
                    Customer
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-secondary-600">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-secondary-600">
                    Items
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-secondary-600">
                    Total
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-secondary-600">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-secondary-600">
                    Payment
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-secondary-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-secondary-50">
                    <td className="px-6 py-4 font-medium text-secondary-800">
                      {order.id}
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-secondary-800">
                          {order.customer.name}
                        </p>
                        <p className="text-sm text-secondary-500">
                          {order.customer.email}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-secondary-600">
                      {new Date(order.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-secondary-600">{order.items}</td>
                    <td className="px-6 py-4 font-medium text-secondary-800">
                      ${order.total.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-2 py-1 rounded text-xs font-medium capitalize ${
                          statusColors[order.status as keyof typeof statusColors]
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-2 py-1 rounded text-xs font-medium capitalize ${
                          paymentColors[order.paymentStatus as keyof typeof paymentColors]
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button className="p-2 text-secondary-400 hover:text-primary-600 hover:bg-primary-50 rounded">
                          <Eye size={16} />
                        </button>
                        <button className="p-2 text-secondary-400 hover:text-secondary-600 rounded">
                          <MoreVertical size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t flex items-center justify-between">
            <p className="text-sm text-secondary-500">
              Showing 1 to {orders.length} of {orders.length} orders
            </p>
            <div className="flex gap-2">
              <button className="px-4 py-2 border rounded-lg text-sm disabled:opacity-50" disabled>
                Previous
              </button>
              <button className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm">
                1
              </button>
              <button className="px-4 py-2 border rounded-lg text-sm disabled:opacity-50" disabled>
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
