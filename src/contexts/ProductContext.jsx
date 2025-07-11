"use client"

import { createContext, useContext, useState, useCallback, useRef } from 'react'
import { productService } from '../services/products'

const ProductContext = createContext()

export const useProducts = () => {
  const context = useContext(ProductContext)
  if (!context) {
    throw new Error('useProducts must be used within a ProductProvider')
  }
  return context
}

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [pagination, setPagination] = useState({
    hasMore: false,
    nextCursor: null,
    prevCursor: null,
    count: 0,
  })
  const [filters, setFilters] = useState({
    search: '',
    includeInactive: false,
    limit: 20,  // This will still be used for non-price filtering
    cursor: null,
    direction: 'next',
    minPrice: '',
    maxPrice: ''
  })
 const loadMoreRequestsRef = useRef(new Set())
  // Clear error
  const clearError = useCallback(() => {
    setError(null)
  }, [])

  // Load all products with filters
  const loadProducts = useCallback(async (customFilters = {}) => {
    // Prevent unnecessary API calls if already loading
    if (loading) {
      console.log('Already loading products, skipping duplicate request');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const searchParams = { ...filters, ...customFilters };
      console.log('Loading products with params:', searchParams);
      
      // Use filterProducts endpoint when price filtering is applied
      const hasPriceFilter = 
        (searchParams.minPrice && searchParams.minPrice !== '') || 
        (searchParams.maxPrice && searchParams.maxPrice !== '');
      
      // Remove limit for price filtering to get all matching products
      if (hasPriceFilter) {
        searchParams.limit = 1000; // Set a high limit to effectively get all products
      }
      
      const response = hasPriceFilter 
        ? await productService.filterProducts(searchParams)
        : await productService.getAllProducts(searchParams);
      
      if (response.success && response.data) {
        // For infinite scroll, we append or prepend based on direction
        if (searchParams.direction === 'prev' && searchParams.cursor && !hasPriceFilter) {
          // Ensure no duplicates when prepending
          const newProductIds = new Set(response.data.map(p => p.id))
          const filteredExistingProducts = products.filter(p => !newProductIds.has(p.id))
          setProducts([...response.data, ...filteredExistingProducts])
        } else if (customFilters.resetList || hasPriceFilter) {
          // Reset the list when filters change or when using price filter
          setProducts(response.data)
        } else if (searchParams.cursor && !hasPriceFilter) {
          // Ensure no duplicates when appending
          const existingProductIds = new Set(products.map(p => p.id))
          const filteredNewProducts = response.data.filter(p => !existingProductIds.has(p.id))
          setProducts(prev => [...prev, ...filteredNewProducts])
        } else {
          // Initial load or filter change
          setProducts(response.data)
        }
        
        if (response.pagination && !hasPriceFilter) {
          setPagination(response.pagination)
        } else if (hasPriceFilter) {
          // For price filtering, disable pagination
          setPagination({
            hasMore: false,
            nextCursor: null,
            prevCursor: null,
            count: response.data.length,
          })
        }
      } else {
        setProducts([])
      }
    } catch (err) {
      setError(err.message)
      throw err; // Re-throw to allow component-level handling
    } finally {
      setLoading(false)
    }
  }, [filters, products, loading]);

  // Load more products (for infinite scroll)
  const loadMoreProducts = useCallback(async (direction = 'next') => {
    console.log('loadMoreProducts called with direction:', direction);
    if (loading) return Promise.resolve(false);
    
    const cursor = direction === 'next' ? pagination.nextCursor : pagination.prevCursor;
    if (!cursor) return Promise.resolve(false);
    
    // Create a unique request ID based on cursor and direction
    const requestId = `${direction}-${cursor}`;
    
    // Check if this exact request is already in progress
    if (loadMoreRequestsRef.current.has(requestId)) {
      console.log(`Request already in progress: ${requestId}`);
      return Promise.resolve(false);
    }
    
    // Mark this request as in progress
    loadMoreRequestsRef.current.add(requestId);
    console.log(`Starting request: ${requestId}`);
    
    try {
      // Include current filters (including price filters) when loading more products
      await loadProducts({ 
        ...filters,  // Include all current filters (minPrice, maxPrice, etc.)
        cursor, 
        direction 
      });
      return Promise.resolve(true);
    } catch (error) {
      console.error(`Error loading more products: ${error.message}`);
      return Promise.resolve(false);
    } finally {
      // Remove the request from in-flight set
      loadMoreRequestsRef.current.delete(requestId);
      console.log(`Completed request: ${requestId}`);
    }
  }, [loading, pagination, loadProducts, filters]); // filters is in the dependency array

  // Remove any duplicate declarations of loadMoreRequestsRef
  // Create new product
  const createProduct = useCallback(async (productData) => {
    try {
      setLoading(true)
      // Don't clear global error here - let it be handled locally
      
      const response = await productService.createProduct(productData)
      
      if (response.success) {
        // Reload products to get the updated list
        await loadProducts()
        return response
      } else {
        throw new Error(response.message || 'Failed to create product')
      }
    } catch (err) {
      // Don't set global error - let the component handle it locally
      throw err
    } finally {
      setLoading(false)
    }
  }, [loadProducts])

  // Update product
  const updateProduct = useCallback(async (id, productData) => {
    try {
      setLoading(true)
      // Don't clear global error here - let it be handled locally
      
      const response = await productService.updateProduct(id, productData)
      
      if (response.success) {
        // Update the product in the local state
        setProducts(prev => 
          prev.map(product => 
            product.id === id ? response.data : product
          )
        )
        return response
      } else {
        throw new Error(response.message || 'Failed to update product')
      }
    } catch (err) {
      // Don't set global error - let the component handle it locally
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Delete product (soft delete)
  const deleteProduct = useCallback(async (id) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await productService.deleteProduct(id)
      
      if (response.success) {
        // Reload products to get the updated list
        await loadProducts()
        return response
      } else {
        throw new Error(response.message || 'Failed to delete product')
      }
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [loadProducts])

  // Permanently delete product
  const permanentlyDeleteProduct = useCallback(async (id) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await productService.permanentlyDeleteProduct(id)
      
      if (response.success) {
        // Remove the product from local state
        setProducts(prev => prev.filter(product => product.id !== id))
        return response
      } else {
        throw new Error(response.message || 'Failed to permanently delete product')
      }
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Restore soft-deleted product
  const restoreProduct = useCallback(async (id) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await productService.restoreProduct(id)
      
      if (response.success) {
        // Reload products to get the updated list
        await loadProducts()
        return response
      } else {
        throw new Error(response.message || 'Failed to restore product')
      }
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [loadProducts])

  // Search products by code
  const searchProductsByCode = useCallback(async (proCode) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await productService.searchProductsByCode(proCode)
      
      if (response.success && response.data) {
        return response.data
      } else {
        return []
      }
    } catch (err) {
      setError(err.message)
      return []
    } finally {
      setLoading(false)
    }
  }, [])

  // Get product by ID
  const getProductById = useCallback(async (id) => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await productService.getProductById(id)
      
      if (response.success && response.data) {
        return response.data
      } else {
        throw new Error('Product not found')
      }
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Update filters
  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }, [])

  const value = {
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
    searchProductsByCode,
    getProductById,
    updateFilters,
    clearError,
  }

  return (
    <ProductContext.Provider value={value}>
      {children}
    </ProductContext.Provider>
  )
}
