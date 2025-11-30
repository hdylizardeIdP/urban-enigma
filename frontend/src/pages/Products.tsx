import { useState, useMemo } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, Grid, List, ChevronDown } from 'lucide-react'
import ProductGrid from '../components/products/ProductGrid'
import ProductFilters from '../components/products/ProductFilters'

// Mock products - replace with API call
const allProducts = [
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
  {
    id: '5',
    name: 'Walnut Side Table',
    price: 349,
    image: 'https://images.unsplash.com/photo-1499933374294-4584851497cc?w=400&h=533&fit=crop',
    category: 'furniture',
  },
  {
    id: '6',
    name: 'Linen Duvet Cover',
    price: 249,
    image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400&h=533&fit=crop',
    category: 'textiles',
  },
  {
    id: '7',
    name: 'Brass Table Lamp',
    price: 189,
    originalPrice: 229,
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=533&fit=crop',
    category: 'decor',
    isSale: true,
  },
  {
    id: '8',
    name: 'Cashmere Lounge Set',
    price: 295,
    image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=533&fit=crop',
    category: 'clothing',
  },
]

const filterSections = [
  {
    id: 'color',
    name: 'Color',
    options: [
      { value: 'white', label: 'White', count: 12 },
      { value: 'black', label: 'Black', count: 8 },
      { value: 'gray', label: 'Gray', count: 15 },
      { value: 'beige', label: 'Beige', count: 20 },
      { value: 'brown', label: 'Brown', count: 10 },
    ],
  },
  {
    id: 'material',
    name: 'Material',
    options: [
      { value: 'cotton', label: 'Cotton', count: 25 },
      { value: 'linen', label: 'Linen', count: 18 },
      { value: 'wool', label: 'Wool', count: 12 },
      { value: 'wood', label: 'Wood', count: 15 },
      { value: 'ceramic', label: 'Ceramic', count: 8 },
    ],
  },
]

const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'best-selling', label: 'Best Selling' },
]

export default function Products() {
  const { category } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const [showFilters, setShowFilters] = useState(true)
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({})
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000])
  const [sortBy, setSortBy] = useState('featured')

  const filteredProducts = useMemo(() => {
    let products = allProducts

    // Filter by category
    if (category) {
      products = products.filter((p) => p.category === category)
    }

    // Filter by sale
    if (searchParams.get('sale') === 'true') {
      products = products.filter((p) => p.isSale)
    }

    // Filter by price range
    products = products.filter(
      (p) => p.price >= priceRange[0] && p.price <= priceRange[1]
    )

    // Sort
    switch (sortBy) {
      case 'newest':
        products = [...products].reverse()
        break
      case 'price-low':
        products = [...products].sort((a, b) => a.price - b.price)
        break
      case 'price-high':
        products = [...products].sort((a, b) => b.price - a.price)
        break
    }

    return products
  }, [category, searchParams, selectedFilters, priceRange, sortBy])

  const handleFilterChange = (filterId: string, value: string) => {
    setSelectedFilters((prev) => {
      const current = prev[filterId] || []
      if (current.includes(value)) {
        return {
          ...prev,
          [filterId]: current.filter((v) => v !== value),
        }
      }
      return {
        ...prev,
        [filterId]: [...current, value],
      }
    })
  }

  const categoryTitle = category
    ? category.charAt(0).toUpperCase() + category.slice(1)
    : 'All Products'

  return (
    <div className="py-8 lg:py-12">
      <div className="container-custom">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl lg:text-4xl text-secondary-800 mb-2">
            {categoryTitle}
          </h1>
          <p className="text-secondary-500">
            {filteredProducts.length} products
          </p>
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between gap-4 mb-8 pb-4 border-b">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="inline-flex items-center gap-2 text-secondary-600 hover:text-secondary-800"
          >
            <SlidersHorizontal size={20} />
            <span className="hidden sm:inline">
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </span>
          </button>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2">
              <button className="p-2 text-primary-600 bg-primary-50 rounded">
                <Grid size={20} />
              </button>
              <button className="p-2 text-secondary-400 hover:text-secondary-600 rounded">
                <List size={20} />
              </button>
            </div>

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="appearance-none bg-white border rounded-lg px-4 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary-400 pointer-events-none"
              />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex gap-8">
          {/* Sidebar Filters */}
          {showFilters && (
            <aside className="hidden lg:block w-64 flex-shrink-0">
              <ProductFilters
                filters={filterSections}
                selectedFilters={selectedFilters}
                onFilterChange={handleFilterChange}
                onClearFilters={() => setSelectedFilters({})}
                priceRange={priceRange}
                onPriceChange={setPriceRange}
                maxPrice={1000}
              />
            </aside>
          )}

          {/* Product Grid */}
          <div className="flex-1">
            <ProductGrid products={filteredProducts} />
          </div>
        </div>
      </div>
    </div>
  )
}
