import { useState, useEffect, useRef, useCallback } from 'react'
import { useProducts } from '../../contexts/ProductContext'
import { useToast } from '../../contexts/ToastContext'
import { SearchInput } from '../ui/search-input'
import { ProductSearchInput } from '../ui/ProductSearchInput'
import { Button } from '../ui/button'
import { Modal } from '../ui/modal'
import { productService } from '../../services/products'

// Add debounce utility function
function debounce(func, wait, options = {}) {
  let lastArgs, lastThis, maxWait, result, timerId, lastCallTime;
  
  let lastInvokeTime = 0;
  let leading = !!options.leading;
  let trailing = 'trailing' in options ? !!options.trailing : true;
  let maxing = 'maxWait' in options;
  maxWait = maxing ? Math.max(+options.maxWait || 0, wait) : maxWait;
  
  function invokeFunc(time) {
    const args = lastArgs;
    const thisArg = lastThis;
    
    lastArgs = lastThis = undefined;
    lastInvokeTime = time;
    result = func.apply(thisArg, args);
    return result;
  }
  
  function startTimer(pendingFunc, wait) {
    return setTimeout(pendingFunc, wait);
  }
  
  function cancelTimer(id) {
    clearTimeout(id);
  }
  
  function leadingEdge(time) {
    lastInvokeTime = time;
    timerId = startTimer(timerExpired, wait);
    return leading ? invokeFunc(time) : result;
  }
  
  function remainingWait(time) {
    const timeSinceLastCall = time - lastCallTime;
    const timeSinceLastInvoke = time - lastInvokeTime;
    const timeWaiting = wait - timeSinceLastCall;
    
    return maxing ? Math.min(timeWaiting, maxWait - timeSinceLastInvoke) : timeWaiting;
  }
  
  function shouldInvoke(time) {
    const timeSinceLastCall = time - lastCallTime;
    const timeSinceLastInvoke = time - lastInvokeTime;
    
    return (lastCallTime === undefined || (timeSinceLastCall >= wait) ||
      (timeSinceLastCall < 0) || (maxing && timeSinceLastInvoke >= maxWait));
  }
  
  function timerExpired() {
    const time = Date.now();
    if (shouldInvoke(time)) {
      return trailingEdge(time);
    }
    timerId = startTimer(timerExpired, remainingWait(time));
    return undefined;
  }
  
  function trailingEdge(time) {
    timerId = undefined;
    
    if (trailing && lastArgs) {
      return invokeFunc(time);
    }
    lastArgs = lastThis = undefined;
    return result;
  }
  
  function cancel() {
    if (timerId !== undefined) {
      cancelTimer(timerId);
    }
    lastInvokeTime = 0;
    lastArgs = lastCallTime = lastThis = timerId = undefined;
  }
  
  function flush() {
    return timerId === undefined ? result : trailingEdge(Date.now());
  }
  
  function pending() {
    return timerId !== undefined;
  }
  
  function debounced(...args) {
    const time = Date.now();
    const isInvoking = shouldInvoke(time);
    
    lastArgs = args;
    lastThis = this;
    lastCallTime = time;
    
    if (isInvoking) {
      if (timerId === undefined) {
        return leadingEdge(lastCallTime);
      }
      if (maxing) {
        timerId = startTimer(timerExpired, wait);
        return invokeFunc(lastCallTime);
      }
    }
    if (timerId === undefined) {
      timerId = startTimer(timerExpired, wait);
    }
    return result;
  }
  
  debounced.cancel = cancel;
  debounced.flush = flush;
  debounced.pending = pending;
  
  return debounced;
}

export function ProductsContent() {
  const {
    products,
    loading,
    error,
    pagination,
    filters,
    loadProducts,
    loadMoreProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    permanentlyDeleteProduct,
    restoreProduct,
    updateFilters,
    clearError
  } = useProducts()

  const { success, error: showError } = useToast()
  const productListRef = useRef(null)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  
  // Create a ref to track loading state
  const isLoadingRef = useRef(false);
  
  // Create a throttled scroll handler instead of debounced
  const throttledScrollHandler = useRef(null);

  const [searchTerm, setSearchTerm] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deletingProduct, setDeletingProduct] = useState(null)
  const [deleteType, setDeleteType] = useState('soft') // 'soft', 'permanent', or 'restore'
  const [apiError, setApiError] = useState(null)
  const [showFilterDropdown, setShowFilterDropdown] = useState(false)
  const [tempFilters, setTempFilters] = useState({
    minPrice: filters.minPrice || '',
    maxPrice: filters.maxPrice || ''
  })

  // Debug logging
  useEffect(() => {
    console.log('Modal states:', {
      showCreateModal,
      showEditModal,
      showDeleteModal,
      editingProduct,
      deletingProduct,
      deleteType
    })
  }, [showCreateModal, showEditModal, showDeleteModal, editingProduct, deletingProduct, deleteType])

  // Load products on component mount with retry mechanism
  useEffect(() => {
    let isMounted = true;
    let retryCount = 0;
    let retryTimeout = null;
    const maxRetries = 3;
    const retryDelay = 2000; // 2 seconds
    
    const loadInitialProducts = async () => {
      if (!isMounted) return;
      
      try {
        console.log('Loading initial products...');
        await loadProducts();
        console.log('Initial products loaded successfully');
      } catch (error) {
        console.error('Error loading products:', error);
        if (isMounted && retryCount < maxRetries) {
          console.log(`Error loading products, retrying in ${retryDelay}ms (${retryCount + 1}/${maxRetries})`);
          retryCount++;
          retryTimeout = setTimeout(loadInitialProducts, retryDelay);
        }
      }
    };
    
    // Only load products once on mount
    loadInitialProducts();
    
    return () => {
      console.log('Cleaning up product loading effect');
      isMounted = false;
      if (retryTimeout) {
        clearTimeout(retryTimeout);
      }
    };
  }, []); // Empty dependency array to ensure this only runs once on mount

  // Handle search
  const handleSearch = (term) => {
    setSearchTerm(term)
    // Reset filters and load products with search term
    updateFilters({ 
      search: term, 
      cursor: null, 
      direction: 'next',
      resetList: true 
    })
    
    // Always load products regardless of term length
    loadProducts({ 
      search: term, 
      cursor: null, 
      direction: 'next',
      resetList: true 
    })
  }


  // Initialize the throttle function for scroll handling
  useEffect(() => {
    // Create a throttled scroll handler to prevent too many calls
    throttledScrollHandler.current = debounce((event) => {
      const container = event.target;
      
      // Check if we're near the bottom of the scroll container
      const isNearBottom = 
        container.scrollHeight - container.scrollTop - container.clientHeight < 200;
      
      // If near bottom, has more products, and not currently loading
      if (isNearBottom && pagination.hasMore && !loading && !isLoadingRef.current) {
        console.log('Near bottom, loading more products...');
        isLoadingRef.current = true;
        setIsLoadingMore(true);
        
        loadMoreProducts('next').finally(() => {
          isLoadingRef.current = false;
          setIsLoadingMore(false);
        });
      }
    }, 300, { leading: true, trailing: true }); // 300ms throttle with both leading and trailing calls
    
    // Cleanup function
    return () => {
      if (throttledScrollHandler.current && throttledScrollHandler.current.cancel) {
        throttledScrollHandler.current.cancel();
      }
      isLoadingRef.current = false;
    };
  }, [pagination.hasMore, loading, loadMoreProducts]); // Dependencies that should trigger recreation of the handler

  // Handle scroll events
  const handleScroll = useCallback((event) => {
    if (throttledScrollHandler.current) {
      throttledScrollHandler.current(event);
    }
  }, []);

  // Attach scroll listener
  useEffect(() => {
    const container = productListRef.current;
    if (!container) return;
    
    // Remove any existing listeners to prevent duplicates
    container.removeEventListener('scroll', handleScroll);
    
    // Add the scroll listener
    container.addEventListener('scroll', handleScroll);
    
    // Cleanup function
    return () => {
      container.removeEventListener('scroll', handleScroll);
    };
  }, [handleScroll]); // Only depends on the stable handleScroll function

  // Add this effect to update tempFilters when filters change
  useEffect(() => {
    setTempFilters({
      minPrice: filters.minPrice || '',
      maxPrice: filters.maxPrice || ''
    })
  }, [filters.minPrice, filters.maxPrice])

  // Add this effect to close the dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showFilterDropdown && !event.target.closest('.filter-dropdown')) {
        setShowFilterDropdown(false)
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [showFilterDropdown])

  // Handle checkbox for inactive products
  const handleIncludeInactiveChange = (e) => {
    const showDeletedOnly = e.target.checked
    updateFilters({ 
      includeInactive: showDeletedOnly, 
      cursor: null, 
      direction: 'next' 
    })
    loadProducts({ 
      includeInactive: showDeletedOnly, 
      cursor: null, 
      direction: 'next',
      resetList: true 
    })
  }

  // Handle price filter changes
  const handlePriceFilterChange = (field, value) => {
    setTempFilters(prev => ({
      ...prev,
      [field]: value
    }))
  }

  // Handle apply price filter
  const handleApplyPriceFilter = () => {
    const newFilters = {
      ...filters,
      minPrice: tempFilters.minPrice,
      maxPrice: tempFilters.maxPrice,
      cursor: null,
      direction: 'next'
    }
    updateFilters(newFilters)
    loadProducts({ ...newFilters, resetList: true })
    setShowFilterDropdown(false)
  }

  // Handle reset price filter
  const handleResetPriceFilter = () => {
    setTempFilters({
      minPrice: '',
      maxPrice: ''
    })
    const newFilters = {
      ...filters,
      minPrice: '',
      maxPrice: '',
      cursor: null,
      direction: 'next'
    }
    updateFilters(newFilters)
    loadProducts({ ...newFilters, resetList: true })
  }

  // Handle pagination
  const handlePageChange = (page) => {
    updateFilters({ page })
    loadProducts({ page })
  }

  // Handle create product
  const handleCreateProduct = async (productData) => {
    try {
      const result = await createProduct(productData)
      if (result && result.success) {
        success('Product created successfully!')
        setShowCreateModal(false)
        loadProducts({ page: pagination.currentPage, search: searchTerm, includeInactive: filters.includeInactive })
        return { success: true }
      } else {
        // Handle case where createProduct doesn't throw but returns error
        return { success: false, error: result?.message || 'Failed to create product' }
      }
    } catch (err) {
      // Return error to modal instead of showing toast
      return { success: false, error: err.message }
    }
  }

  // Handle edit product
  const handleEditProduct = async (productData) => {
    try {
      const result = await updateProduct(editingProduct.id, productData)
      if (result && result.success) {
        success('Product updated successfully!')
        setShowEditModal(false)
        setEditingProduct(null)
        loadProducts({ page: pagination.currentPage, search: searchTerm, includeInactive: filters.includeInactive })
        return { success: true }
      } else {
        // Handle case where updateProduct doesn't throw but returns error
        return { success: false, error: result?.message || 'Failed to update product' }
      }
    } catch (err) {
      // Return error to modal instead of showing toast
      return { success: false, error: err.message }
    }
  }

  // Handle delete product
  const handleDeleteProduct = async () => {
    try {
      let response
      let successMessage
      
      switch (deleteType) {
        case 'soft':
          response = await deleteProduct(deletingProduct.id)
          successMessage = 'Product deleted successfully! (You can restore it from inactive products)'
          break
        case 'permanent':
          response = await permanentlyDeleteProduct(deletingProduct.id)
          successMessage = 'Product permanently deleted!'
          break
        case 'restore':
          response = await restoreProduct(deletingProduct.id)
          successMessage = 'Product restored successfully!'
          break
        default:
          throw new Error('Invalid delete type')
      }
      
      success(successMessage)
      setShowDeleteModal(false)
      setDeletingProduct(null)
      setDeleteType('soft')
      loadProducts({ page: pagination.currentPage, search: searchTerm, includeInactive: filters.includeInactive })
    } catch (err) {
      showError(err.message)
    }
  }

  // Filter products based on search term and active status
  const filteredProducts = products.filter(product => {
    // First filter by search term (enhanced search)
    let matchesSearch = true
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase().trim()
      
      // Search in multiple fields with partial matching
      matchesSearch = (
        // Product name search (partial matching)
        product.productName?.toLowerCase().includes(searchLower) ||
        
        // Product code search (exact and partial matching)
        product.proCode?.toLowerCase().includes(searchLower) ||
        product.proCode?.toLowerCase() === searchLower ||
        
        // Description search (if exists)
        (product.description && product.description.toLowerCase().includes(searchLower)) ||
        
        // Price search (allow searching by price)
        product.price?.toString().includes(searchTerm.trim()) ||
        
        // Status search (allow searching by "active" or "inactive")
        (searchLower === 'active' && product.isActive) ||
        (searchLower === 'inactive' && !product.isActive) ||
        (searchLower === 'deleted' && !product.isActive)
      )
    }
    
    // Then filter by active status based on checkbox
    if (filters.includeInactive) {
      // Show only deleted (inactive) products
      return matchesSearch && !product.isActive
    } else {
      // Show only active products
      return matchesSearch && product.isActive
    }
  })

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error Loading Products</h3>
              <p className="mt-1 text-sm text-red-700">{error}</p>
              <div className="mt-4">
                <button
                  onClick={() => {
                    clearError()
                    loadProducts()
                  }}
                  className="text-sm font-medium text-red-800 hover:text-red-600"
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      {apiError && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">API Error</h3>
              <div className="mt-1 text-sm text-red-700">
                <p>{apiError}</p>
              </div>
              <div className="mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setApiError(null);
                    loadProducts();
                  }}
                  className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  Retry
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {filters.includeInactive ? 'Deleted Products' : 'Products'}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {filters.includeInactive 
                ? 'Manage deleted products - restore or permanently delete them'
                : 'Manage your product catalog'
              }
            </p>
          </div>
          {!filters.includeInactive && (
            <Button
              onClick={() => {
                console.log('Add Product button clicked')
                clearError() // Clear any existing errors
                setShowCreateModal(true)
              }}
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Add Product
            </Button>
          )}
        </div>
      </div>

      {/* Search and Filters */}
      <div className="mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <ProductSearchInput
              value={searchTerm}
              onSearch={handleSearch}
              onClear={() => {
                setSearchTerm('')
                updateFilters({ search: '', cursor: null, direction: 'next' })
                loadProducts({ search: '', cursor: null, direction: 'next', resetList: true })
              }}
              includeInactive={filters.includeInactive}
            />
          </div>
          <div className="flex items-center gap-4">
            {/* Filter Icon and Dropdown */}
            <div className="relative filter-dropdown">
              <button 
                onClick={() => setShowFilterDropdown(!showFilterDropdown)}
                className="p-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-md transition-colors flex items-center"
                aria-label="Filter products"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                <span className="ml-1 text-sm font-medium">Filter</span>
              </button>
              
              {/* Filter Dropdown */}
              {showFilterDropdown && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-md shadow-lg z-10 p-4">
                  <h3 className="text-sm font-medium text-gray-900 mb-3">Filter by Price</h3>
                  <div className="space-y-3">
                    <div>
                      <label htmlFor="minPrice" className="block text-xs text-gray-600 mb-1">Min Price</label>
                      <input
                        id="minPrice"
                        type="number"
                        min="0"
                        value={tempFilters.minPrice}
                        onChange={(e) => handlePriceFilterChange('minPrice', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500"
                        placeholder="Min Price"
                      />
                    </div>
                    <div>
                      <label htmlFor="maxPrice" className="block text-xs text-gray-600 mb-1">Max Price</label>
                      <input
                        id="maxPrice"
                        type="number"
                        min="0"
                        value={tempFilters.maxPrice}
                        onChange={(e) => handlePriceFilterChange('maxPrice', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-orange-500 focus:border-orange-500"
                        placeholder="Max Price"
                      />
                    </div>
                    <div className="flex justify-between pt-2">
                      <button
                        onClick={handleResetPriceFilter}
                        className="text-xs text-gray-600 hover:text-gray-900"
                      >
                        Reset
                      </button>
                      <button
                        onClick={handleApplyPriceFilter}
                        className="px-3 py-1 bg-orange-600 text-white text-xs rounded-md hover:bg-orange-700 transition-colors"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={filters.includeInactive}
                onChange={handleIncludeInactiveChange}
                className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
              />
              Show deleted products
            </label>
          </div>
        </div>
      </div>

      {/* Products Count and Search Results */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-gray-600">
          {loading ? 'Loading...' : (
            <>
              {searchTerm ? (
                <>
                  <span className="font-medium">{filteredProducts.length}</span> result{filteredProducts.length !== 1 ? 's' : ''} 
                  for "<span className="font-medium text-gray-900">{searchTerm}</span>"
                  {filters.includeInactive ? ' in deleted products' : ' in active products'}
                </>
              ) : (
                filters.includeInactive 
                  ? `${filteredProducts.length} deleted product${filteredProducts.length !== 1 ? 's' : ''}`
                  : `${filteredProducts.length} product${filteredProducts.length !== 1 ? 's' : ''}`
              )}
            </>
          )}
        </p>
        
        {searchTerm && searchTerm.trim() !== '' && (
          <button
            onClick={() => {
              setSearchTerm('')
              updateFilters({ search: '', cursor: null, direction: 'next' })
              loadProducts({ search: '', cursor: null, direction: 'next', resetList: true })
            }}
            className="text-sm text-orange-600 hover:text-orange-700 font-medium"
          >
            Clear search
          </button>
        )}
      </div>

      {/* Products Table */}
      <div 
        ref={productListRef}
        className="bg-white rounded-lg shadow overflow-hidden"
        style={{ maxHeight: '600px', overflowY: 'auto' }}
      >
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created 
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading && !isLoadingMore ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <div className="flex justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
                    </div>
                  </td>
                </tr>
              ) : filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-12 text-center">
                    <div className="text-gray-500">
                      <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2 2v-5m16 0h-6a2 2 0 00-2 2v3" />
                      </svg>
                      <h3 className="mt-2 text-sm font-medium text-gray-900">
                        {filters.includeInactive ? 'No deleted products found' : 'No products found'}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {searchTerm ? (
                          <>No products match your search "<strong>{searchTerm}</strong>".</>
                        ) : (
                          filters.includeInactive ? 'No products have been deleted yet.' :
                          'Get started by creating your first product.'
                        )}
                      </p>
                      {searchTerm && (
                        <button
                          onClick={() => {
                            setSearchTerm('')
                            updateFilters({ search: '', cursor: null, direction: 'next' })
                            loadProducts({ search: '', cursor: null, direction: 'next', resetList: true })
                          }}
                          className="mt-3 px-4 py-2 text-sm bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                        >
                          Clear search
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <ProductRow
                    key={product.id}
                    product={product}
                    searchTerm={searchTerm}
                    onEdit={(product) => {
                      setEditingProduct(product)
                      setShowEditModal(true)
                    }}
                    onDelete={(product, type = 'soft') => {
                      setDeletingProduct(product)
                      setDeleteType(type)
                      setShowDeleteModal(true)
                    }}
                  />
                ))
              )}
              
              {/* Loading indicator for infinite scroll */}
              {isLoadingMore && (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center bg-orange-50">
                    <div className="flex flex-col items-center justify-center py-2">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mb-2"></div>
                      <span className="text-sm text-orange-600 font-medium">Loading more products...</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Load More Button (as fallback for accessibility) */}
      {pagination.hasMore && !loading && !isLoadingMore && (
        <div className="mt-6 flex justify-center">
          <Button
            onClick={() => {
              setIsLoadingMore(true);
              loadMoreProducts('next').finally(() => {
                setIsLoadingMore(false);
              });
            }}
            variant="outline"
            className="text-orange-600 border-orange-300 hover:bg-orange-50"
          >
            Load More Products
          </Button>
        </div>
      )}

      {/* Modals */}
      {showCreateModal && (
        <ProductModal
          title="Add New Product"
          onSubmit={handleCreateProduct}
          onClose={() => {
            setShowCreateModal(false)
            clearError() // Clear any global errors when closing modal
          }}
          isOpen={showCreateModal}
        />
      )}

      {showEditModal && editingProduct && (
        <ProductModal
          title="Edit Product"
          product={editingProduct}
          onSubmit={handleEditProduct}
          onClose={() => {
            setShowEditModal(false)
            setEditingProduct(null)
            clearError() // Clear any global errors when closing modal
          }}
          isOpen={showEditModal}
        />
      )}

      {showDeleteModal && deletingProduct && (
        <Modal
          title={
            deleteType === 'restore' ? 'Restore Product' :
            deleteType === 'permanent' ? 'Permanently Delete Product' :
            'Disable Product'
          }
          isOpen={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false)
            setDeletingProduct(null)
            setDeleteType('soft')
          }}
        >
          <div className="p-6">
            {deleteType === 'restore' ? (
              <p className="text-gray-700 mb-4">
                Are you sure you want to restore "{deletingProduct.productName}"? This will make the product active again.
              </p>
            ) : deleteType === 'permanent' ? (
              <div className="mb-4">
                <p className="text-gray-700 mb-2">
                  ⚠️ <strong>Warning:</strong> This action cannot be undone!
                </p>
                <p className="text-gray-700">
                  Are you sure you want to permanently delete "{deletingProduct.productName}"? All data will be lost forever.
                </p>
              </div>
            ) : (
              <p className="text-gray-700 mb-4">
                Are you sure you want to disable "{deletingProduct.productName}"? The product will be marked as inactive but can be restored later.
              </p>
            )}
            
            <div className="flex gap-3 justify-end">
              <Button
                onClick={() => {
                  setShowDeleteModal(false)
                  setDeletingProduct(null)
                  setDeleteType('soft')
                }}
                variant="outline"
              >
                Cancel
              </Button>
              <Button
                onClick={handleDeleteProduct}
                className={
                  deleteType === 'restore' ? 'bg-green-600 hover:bg-green-700 text-white' :
                  deleteType === 'permanent' ? 'bg-red-600 hover:bg-red-700 text-white' :
                  'bg-yellow-600 hover:bg-yellow-700 text-white'
                }
              >
                {deleteType === 'restore' ? 'Restore Product' :
                 deleteType === 'permanent' ? 'Permanently Delete' :
                 'Disable Product'}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

// Helper function to highlight search terms
function highlightSearchTerm(text, searchTerm) {
  if (!searchTerm || !text) return text
  
  const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
  const parts = text.split(regex)
  
  return parts.map((part, index) => 
    regex.test(part) ? 
      <mark key={index} className="bg-yellow-200 text-gray-900 px-1 rounded">{part}</mark> : 
      part
  )
}

// Product Row Component
function ProductRow({ product, onEdit, onDelete, searchTerm = '' }) {
  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
          {highlightSearchTerm(product.proCode, searchTerm)}
        </span>
      </td>
      <td className="px-6 py-4">
        <div>
          <div className="text-sm font-medium text-gray-900">
            {highlightSearchTerm(product.productName, searchTerm)}
          </div>
          {product.description && (
            <div className="text-sm text-gray-500 truncate max-w-xs">
              {highlightSearchTerm(product.description, searchTerm)}
            </div>
          )}
        </div>
      </td>
      <td className="px-6 py-4 text-sm text-gray-900">
        ₹{parseFloat(product.price).toFixed(2)}
      </td>
      <td className="px-6 py-4">
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          product.isActive 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {product.isActive ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td className="px-6 py-4 text-sm text-gray-500">
        {new Date(product.createdAt).toLocaleDateString()}
      </td>
      <td className="px-6 py-4 text-right text-sm font-medium">
        <div className="flex items-center gap-2 justify-end">
          {product.isActive ? (
            // Active product actions
            <>
              <Button
                onClick={() => onEdit(product)}
                variant="outline"
                size="sm"
              >
                Edit
              </Button>
              <Button
                onClick={() => onDelete(product, 'soft')}
                variant="outline"
                size="sm"
                className="text-yellow-600 hover:text-yellow-700 border-yellow-300 hover:border-yellow-400"
              >
                Disable
              </Button>
            </>
          ) : (
            // Inactive product actions
            <>
              <Button
                onClick={() => onDelete(product, 'restore')}
                variant="outline"
                size="sm"
                className="text-green-600 hover:text-green-700 border-green-300 hover:border-green-400"
              >
                Restore
              </Button>
              <Button
                onClick={() => onDelete(product, 'permanent')}
                variant="outline"
                size="sm"
                className="text-red-600 hover:text-red-700 border-red-300 hover:border-red-400"
              >
                Delete
              </Button>
            </>
          )}
        </div>
      </td>
    </tr>
  )
}

// Product Modal Component
function ProductModal({ title, product, onSubmit, onClose, isOpen }) {
  const [formData, setFormData] = useState({
    proCode: product?.proCode || '',
    productName: product?.productName || '',
    price: product?.price || '',
    description: product?.description || '',
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [submitError, setSubmitError] = useState('')

  // Reset form when modal opens/closes or product changes
  useEffect(() => {
    if (isOpen) {
      setFormData({
        proCode: product?.proCode || '',
        productName: product?.productName || '',
        price: product?.price || '',
        description: product?.description || '',
      })
      setErrors({})
      setSubmitError('')
      setLoading(false)
    }
  }, [isOpen, product])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
    // Clear submit error when user makes changes
    if (submitError) {
      setSubmitError('')
    }
  }

  const validateForm = () => {
    const newErrors = {}
    
    if (!formData.proCode.trim()) {
      newErrors.proCode = 'Product code is required'
    }
    if (!formData.productName.trim()) {
      newErrors.productName = 'Product name is required'
    }
    if (!formData.price || parseFloat(formData.price) <= 0) {
      newErrors.price = 'Valid price is required'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setLoading(true)
    setSubmitError('')
    
    try {
      const result = await onSubmit({
        ...formData,
        price: parseFloat(formData.price),
      })
      
      if (result && !result.success) {
        // Handle specific error cases
        const errorMessage = result.error || 'An error occurred'
        
        if (errorMessage.toLowerCase().includes('already exists') || 
            errorMessage.toLowerCase().includes('duplicate') ||
            errorMessage.toLowerCase().includes('code already')) {
          setErrors(prev => ({ ...prev, proCode: 'A product with this code already exists' }))
        } else {
          setSubmitError(errorMessage)
        }
      }
    } catch (err) {
      // Handle any unexpected errors
      setSubmitError(err.message || 'An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title={title} isOpen={isOpen} onClose={onClose}>
      <form onSubmit={handleSubmit} className="p-6">
        {submitError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">{submitError}</p>
          </div>
        )}
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Product Code *
            </label>
            <input
              type="text"
              name="proCode"
              value={formData.proCode}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-orange-500 focus:border-orange-500 ${
                errors.proCode ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="e.g., B87"
              disabled={!!product} // Disable editing code for existing products
            />
            {errors.proCode && (
              <p className="mt-1 text-sm text-red-600">{errors.proCode}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Product Name *
            </label>
            <input
              type="text"
              name="productName"
              value={formData.productName}
              onChange={handleChange}
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-orange-500 focus:border-orange-500 ${
                errors.productName ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="Enter the product name"
            />
            {errors.productName && (
              <p className="mt-1 text-sm text-red-600">{errors.productName}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Price *
            </label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              step="0.01"
              min="0"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-orange-500 focus:border-orange-500 ${
                errors.price ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="0.00"
            />
            {errors.price && (
              <p className="mt-1 text-sm text-red-600">{errors.price}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-orange-500 focus:border-orange-500"
              placeholder="Product description..."
            />
          </div>
        </div>

        <div className="flex gap-3 justify-end mt-6">
          <Button
            type="button"
            onClick={onClose}
            variant="outline"
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="bg-orange-600 hover:bg-orange-700 text-white"
            disabled={loading}
          >
            {loading ? 'Saving...' : (product ? 'Update Product' : 'Create Product')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}