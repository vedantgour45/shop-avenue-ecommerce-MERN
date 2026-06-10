import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { Search, X } from 'lucide-react'
import { useProducts, useCategories } from '@/hooks/useQueries'
import ProductCard from '@/components/product/ProductCard'
import { ProductCardSkeleton } from '@/components/ui/Skeleton'
import { SelectMenu } from '@/components/ui/SelectMenu'
import { Paginate } from '@/components/ui/Paginate'
import { cn } from '@/utils'

function EmptyState({ query }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="text-6xl mb-4">🔍</div>
      <h3 className="text-xl font-semibold text-(--text-primary) mb-2">No products found</h3>
      <p className="text-(--text-secondary)">
        {query ? `No results for "${query}". Try a different search.` : 'No products match your current filters.'}
      </p>
    </div>
  )
}

export default function ProductListingPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const page = parseInt(searchParams.get('page') || '1')
  const search = searchParams.get('search') || ''
  const category = searchParams.get('category') || ''
  const sortBy = searchParams.get('sortBy') || 'name'
  const sortOrder = searchParams.get('sortOrder') || 'asc'
  const limit = parseInt(searchParams.get('limit') || '10')

  // Keep the local input in sync with the URL `search` param without an effect
  // (React-recommended "adjust state during render" pattern).
  const [localSearch, setLocalSearch] = useState(search)
  const [syncedSearch, setSyncedSearch] = useState(search)
  if (search !== syncedSearch) {
    setSyncedSearch(search)
    setLocalSearch(search)
  }

  const { data, isLoading } = useProducts({ page, search, category, sortBy, sortOrder, limit })
  const { data: categoriesData } = useCategories()

  const products = data?.data || []
  const pagination = data?.pagination || {}

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(key, value)
    else next.delete(key)
    next.set('page', '1')
    setSearchParams(next)
  }

  const handleSearch = (e) => {
    e.preventDefault()
    updateParam('search', localSearch.trim())
  }

  const handlePageChange = (newPage) => {
    const next = new URLSearchParams(searchParams)
    next.set('page', String(newPage))
    setSearchParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleLimitChange = (newLimit) => {
    const next = new URLSearchParams(searchParams)
    next.set('limit', String(newLimit))
    next.set('page', '1') // reset page on limit change
    setSearchParams(next)
  }

  const sortOptions = [
    { label: 'Name (A-Z)', sortBy: 'name', sortOrder: 'asc' },
    { label: 'Name (Z-A)', sortBy: 'name', sortOrder: 'desc' },
    { label: 'Price: Low to High', sortBy: 'price', sortOrder: 'asc' },
    { label: 'Price: High to Low', sortBy: 'price', sortOrder: 'desc' },
    { label: 'Top Rated', sortBy: 'rating', sortOrder: 'desc' },
  ]

  return (
    <div className="min-h-screen page-enter">
      {/* Header */}
      <div className="glass border-b border-(--border)">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="text-3xl font-bold font-serif text-(--text-primary) mb-2">All Products</h1>
          <p className="text-(--text-muted)">
            {pagination.totalRecords
              ? `${pagination.totalRecords} products`
              : 'Explore our curated collection'}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search + Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <form onSubmit={handleSearch} className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-(--text-muted)" />
              <input
                value={localSearch}
                onChange={e => setLocalSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-10 pr-12 py-2.5 rounded-xl border border-(--border) bg-(--bg-card) text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none focus:ring-2 focus:ring-(--accent) text-sm"
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => { setLocalSearch(''); updateParam('search', '') }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-(--text-muted) hover:text-(--text-primary)"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </form>

          {/* Sort */}
          <div className="sm:w-56 shrink-0">
            <SelectMenu
              ariaLabel="Sort products"
              options={sortOptions.map(opt => ({ value: `${opt.sortBy}:${opt.sortOrder}`, label: opt.label }))}
              value={`${sortBy}:${sortOrder}`}
              onChange={(val) => {
                const [s, o] = val.split(':')
                const next = new URLSearchParams(searchParams)
                next.set('sortBy', s)
                next.set('sortOrder', o)
                next.set('page', '1')
                setSearchParams(next)
              }}
            />
          </div>
        </div>

        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <aside className="hidden lg:block w-56 shrink-0">
            <div className="sticky top-24 space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-(--text-primary) mb-3">Categories</h3>
                <div className="space-y-1">
                  <button
                    onClick={() => updateParam('category', '')}
                    className={cn(
                      'w-full text-left px-3 py-2 rounded-xl text-sm transition-colors',
                      !category
                        ? 'bg-(--accent-subtle) text-(--accent) font-medium'
                        : 'text-(--text-secondary) hover:bg-(--bg-secondary)'
                    )}
                  >
                    All Categories
                  </button>
                  {categoriesData?.data?.map(cat => (
                    <button
                      key={cat._id}
                      onClick={() => updateParam('category', cat._id)}
                      className={cn(
                        'w-full text-left px-3 py-2 rounded-xl text-sm transition-colors',
                        category === cat._id
                          ? 'bg-(--accent-subtle) text-(--accent) font-medium'
                          : 'text-(--text-secondary) hover:bg-(--bg-secondary)'
                      )}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Products Grid */}
          <div className="flex-1 min-w-0">
            {/* Active filters chips */}
            {(search || category) && (
              <div className="flex flex-wrap gap-2 mb-6">
                {search && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-(--accent-subtle) text-(--accent) text-xs font-medium">
                    Search: {search}
                    <button onClick={() => updateParam('search', '')}><X className="h-3 w-3" /></button>
                  </span>
                )}
                {category && categoriesData?.data && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-(--accent-subtle) text-(--accent) text-xs font-medium">
                    {categoriesData.data.find(c => c._id === category)?.name || 'Category'}
                    <button onClick={() => updateParam('category', '')}><X className="h-3 w-3" /></button>
                  </span>
                )}
              </div>
            )}

            {isLoading ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {Array.from({ length: limit }).map((_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            ) : products.length === 0 ? (
              <EmptyState query={search} />
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                  <AnimatePresence mode="popLayout">
                    {products.map(product => (
                      <ProductCard key={product._id} product={product} />
                    ))}
                  </AnimatePresence>
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="mt-12">
                    <Paginate
                      pageCount={pagination.totalPages}
                      page={page}
                      onPageChange={handlePageChange}
                      limit={limit}
                      onLimitChange={handleLimitChange}
                      totalRecords={pagination.totalRecords}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
