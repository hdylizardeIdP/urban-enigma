import { useState } from 'react'
import { ChevronDown, X } from 'lucide-react'

interface FilterOption {
  value: string
  label: string
  count?: number
}

interface FilterSection {
  id: string
  name: string
  options: FilterOption[]
}

interface ProductFiltersProps {
  filters: FilterSection[]
  selectedFilters: Record<string, string[]>
  onFilterChange: (filterId: string, value: string) => void
  onClearFilters: () => void
  priceRange: [number, number]
  onPriceChange: (range: [number, number]) => void
  maxPrice: number
}

export default function ProductFilters({
  filters,
  selectedFilters,
  onFilterChange,
  onClearFilters,
  priceRange,
  onPriceChange,
  maxPrice,
}: ProductFiltersProps) {
  const [openSections, setOpenSections] = useState<string[]>(filters.map((f) => f.id))

  const toggleSection = (id: string) => {
    setOpenSections((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    )
  }

  const hasActiveFilters = Object.values(selectedFilters).some((arr) => arr.length > 0)

  return (
    <div className="space-y-6">
      {/* Active filters */}
      {hasActiveFilters && (
        <div className="pb-6 border-b">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium text-secondary-800">Active Filters</h3>
            <button
              onClick={onClearFilters}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              Clear all
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(selectedFilters).map(([filterId, values]) =>
              values.map((value) => (
                <button
                  key={`${filterId}-${value}`}
                  onClick={() => onFilterChange(filterId, value)}
                  className="inline-flex items-center gap-1 px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm hover:bg-primary-200"
                >
                  {value}
                  <X size={14} />
                </button>
              ))
            )}
          </div>
        </div>
      )}

      {/* Price range */}
      <div className="pb-6 border-b">
        <button
          onClick={() => toggleSection('price')}
          className="flex items-center justify-between w-full mb-4"
        >
          <h3 className="font-medium text-secondary-800">Price</h3>
          <ChevronDown
            size={20}
            className={`transition-transform ${
              openSections.includes('price') ? 'rotate-180' : ''
            }`}
          />
        </button>
        {openSections.includes('price') && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <input
                type="number"
                value={priceRange[0]}
                onChange={(e) =>
                  onPriceChange([Number(e.target.value), priceRange[1]])
                }
                className="w-full px-3 py-2 border rounded text-sm"
                placeholder="Min"
              />
              <span className="text-secondary-400">-</span>
              <input
                type="number"
                value={priceRange[1]}
                onChange={(e) =>
                  onPriceChange([priceRange[0], Number(e.target.value)])
                }
                className="w-full px-3 py-2 border rounded text-sm"
                placeholder="Max"
              />
            </div>
            <input
              type="range"
              min={0}
              max={maxPrice}
              value={priceRange[1]}
              onChange={(e) =>
                onPriceChange([priceRange[0], Number(e.target.value)])
              }
              className="w-full"
            />
          </div>
        )}
      </div>

      {/* Filter sections */}
      {filters.map((section) => (
        <div key={section.id} className="pb-6 border-b last:border-0">
          <button
            onClick={() => toggleSection(section.id)}
            className="flex items-center justify-between w-full mb-4"
          >
            <h3 className="font-medium text-secondary-800">{section.name}</h3>
            <ChevronDown
              size={20}
              className={`transition-transform ${
                openSections.includes(section.id) ? 'rotate-180' : ''
              }`}
            />
          </button>
          {openSections.includes(section.id) && (
            <div className="space-y-3">
              {section.options.map((option) => (
                <label
                  key={option.value}
                  className="flex items-center gap-3 cursor-pointer group"
                >
                  <input
                    type="checkbox"
                    checked={selectedFilters[section.id]?.includes(option.value)}
                    onChange={() => onFilterChange(section.id, option.value)}
                    className="w-4 h-4 rounded border-secondary-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-secondary-600 group-hover:text-secondary-800">
                    {option.label}
                  </span>
                  {option.count !== undefined && (
                    <span className="text-secondary-400 text-sm">
                      ({option.count})
                    </span>
                  )}
                </label>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
