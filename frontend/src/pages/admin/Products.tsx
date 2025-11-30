import { useState } from 'react'
import { Plus, Search, Edit2, Trash2, MoreVertical } from 'lucide-react'
import Button from '../../components/ui/Button'
import toast from 'react-hot-toast'

const products = [
  {
    id: '1',
    name: 'Linen Blend Armchair',
    category: 'Furniture',
    price: 599,
    stock: 15,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=100&h=100&fit=crop',
  },
  {
    id: '2',
    name: 'Woven Cotton Throw Blanket',
    category: 'Textiles',
    price: 89,
    stock: 42,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1544457070-4cd773b4d71e?w=100&h=100&fit=crop',
  },
  {
    id: '3',
    name: 'Ceramic Vase Set',
    category: 'Decor',
    price: 129,
    stock: 8,
    status: 'low_stock',
    image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=100&h=100&fit=crop',
  },
  {
    id: '4',
    name: 'Organic Cotton Robe',
    category: 'Clothing',
    price: 145,
    stock: 0,
    status: 'out_of_stock',
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=100&h=100&fit=crop',
  },
]

const statusColors = {
  active: 'bg-green-100 text-green-700',
  low_stock: 'bg-yellow-100 text-yellow-700',
  out_of_stock: 'bg-red-100 text-red-700',
  draft: 'bg-gray-100 text-gray-700',
}

const statusLabels = {
  active: 'Active',
  low_stock: 'Low Stock',
  out_of_stock: 'Out of Stock',
  draft: 'Draft',
}

export default function AdminProducts() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProducts, setSelectedProducts] = useState<string[]>([])

  const handleSelectAll = () => {
    if (selectedProducts.length === products.length) {
      setSelectedProducts([])
    } else {
      setSelectedProducts(products.map((p) => p.id))
    }
  }

  const handleSelect = (id: string) => {
    setSelectedProducts((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    )
  }

  const handleDelete = (id: string) => {
    toast.success('Product deleted')
  }

  return (
    <div className="py-8 lg:py-12">
      <div className="container-custom">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-3xl lg:text-4xl text-secondary-800">
            Products
          </h1>
          <Button>
            <Plus size={18} className="mr-2" />
            Add Product
          </Button>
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
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <select className="px-4 py-2 border rounded-lg">
              <option value="">All Categories</option>
              <option value="furniture">Furniture</option>
              <option value="textiles">Textiles</option>
              <option value="decor">Decor</option>
              <option value="clothing">Clothing</option>
            </select>
            <select className="px-4 py-2 border rounded-lg">
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="low_stock">Low Stock</option>
              <option value="out_of_stock">Out of Stock</option>
              <option value="draft">Draft</option>
            </select>
            {selectedProducts.length > 0 && (
              <Button variant="secondary" size="sm">
                Bulk Actions ({selectedProducts.length})
              </Button>
            )}
          </div>
        </div>

        {/* Products Table */}
        <div className="bg-white rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-secondary-50 border-b">
                <tr>
                  <th className="px-6 py-4 text-left">
                    <input
                      type="checkbox"
                      checked={selectedProducts.length === products.length}
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded border-secondary-300 text-primary-600"
                    />
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-secondary-600">
                    Product
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-secondary-600">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-secondary-600">
                    Price
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-secondary-600">
                    Stock
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-secondary-600">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-secondary-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-secondary-50">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedProducts.includes(product.id)}
                        onChange={() => handleSelect(product.id)}
                        className="w-4 h-4 rounded border-secondary-300 text-primary-600"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-12 h-12 object-cover rounded-lg"
                        />
                        <span className="font-medium text-secondary-800">
                          {product.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-secondary-600">
                      {product.category}
                    </td>
                    <td className="px-6 py-4 text-secondary-800 font-medium">
                      ${product.price.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-secondary-600">
                      {product.stock}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                          statusColors[product.status as keyof typeof statusColors]
                        }`}
                      >
                        {statusLabels[product.status as keyof typeof statusLabels]}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button className="p-2 text-secondary-400 hover:text-primary-600 hover:bg-primary-50 rounded">
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-2 text-secondary-400 hover:text-red-600 hover:bg-red-50 rounded"
                        >
                          <Trash2 size={16} />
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
              Showing 1 to {products.length} of {products.length} products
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
