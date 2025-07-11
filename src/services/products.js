// Fix the API_BASE_URL by removing extra spaces
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://192.168.90.56:5000/api/v1'

class ProductService {
  constructor() {
    this.pendingRequests = {};
    this.retryTimeouts = {};
    this.retryDelays = [1000, 2000, 5000, 10000]; // Increasing backoff delays in ms
  }

  async request(endpoint, options = {}) {
    const requestKey = `${options.method || 'GET'}-${endpoint}`;
    
    // If there's already a pending request with the same key, cancel it
    if (this.pendingRequests[requestKey]) {
      console.log(`Cancelling duplicate request: ${requestKey}`);
      return this.pendingRequests[requestKey]; // Return the existing promise
    }
    
    // Clear any retry timeout for this endpoint
    if (this.retryTimeouts[requestKey]) {
      clearTimeout(this.retryTimeouts[requestKey]);
      delete this.retryTimeouts[requestKey];
    }

    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      credentials: 'include', // Include cookies for authentication
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Create a new request promise
    const requestPromise = (async () => {
      try {
        const response = await fetch(url, config);

        // Handle HTTP errors
        if (!response.ok) {
          if (response.status === 401) {
            throw new Error('Unauthorized. Please log in again.');
          }
          if (response.status === 403) {
            throw new Error('Access denied. Admin privileges required.');
          }
          if (response.status === 404) {
            throw new Error('Product not found.');
          }
          if (response.status === 409) {
            throw new Error('Product with this code already exists.');
          }
          if (response.status === 429) {
            // Handle rate limiting with exponential backoff
            const retryCount = this.retryTimeouts[requestKey]?.retryCount || 0;
            if (retryCount < this.retryDelays.length) {
              const delay = this.retryDelays[retryCount];
              console.log(`Rate limited. Retrying in ${delay}ms (attempt ${retryCount + 1})`);
              
              // Set up retry with backoff
              return new Promise((resolve, reject) => {
                this.retryTimeouts[requestKey] = {
                  timeout: setTimeout(() => {
                    delete this.pendingRequests[requestKey];
                    this.request(endpoint, options)
                      .then(resolve)
                      .catch(reject);
                  }, delay),
                  retryCount: retryCount + 1
                };
              });
            }
            throw new Error('Too many requests. Please try again later.');
          }

          // Try to get error message from response
          try {
            const errorData = await response.json();
            throw new Error(errorData.message || errorData.error || `HTTP ${response.status}`);
          } catch (parseError) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
        }

        // Handle empty responses
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          try {
            return await response.json();
          } catch (parseError) {
            throw new Error('Invalid JSON response from server');
          }
        } else {
          return { success: true };
        }
      } catch (error) {
        console.error('Products API request failed:', error);
        throw error;
      } finally {
        // Clean up the pending request
        delete this.pendingRequests[requestKey];
      }
    })();

    // Store the promise
    this.pendingRequests[requestKey] = requestPromise;
    
    return requestPromise;
  }

  // Get all products with optional filters
  async getAllProducts(params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.includeInactive !== undefined) {
      queryParams.append('includeInactive', params.includeInactive);
    }
    if (params.search) {
      queryParams.append('search', params.search);
    }
    if (params.limit) {
      queryParams.append('limit', params.limit);
    }
    if (params.cursor) {
      queryParams.append('cursor', params.cursor);
    }
    if (params.direction) {
      queryParams.append('direction', params.direction);
    }
    if (params.minPrice) {
      queryParams.append('minPrice', params.minPrice);
    }
    if (params.maxPrice) {
      queryParams.append('maxPrice', params.maxPrice);
    }
  
    const queryString = queryParams.toString();
    const endpoint = `/products${queryString ? `?${queryString}` : ''}`;
    
    return this.request(endpoint);
  }

  // Get product by ID
  async getProductById(id) {
    return this.request(`/products/${id}`);
  }

  // Get product by product code
  async getProductByCode(proCode) {
    return this.request(`/products/${proCode}?byCode=true`);
  }

  // Search products by code
  async searchProductsByCode(proCode) {
    return this.request(`/products/search/code/${proCode}`);
  }

  // Create new product
  async createProduct(productData) {
    return this.request('/products', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  }

  // Update product
  async updateProduct(id, productData) {
    return this.request(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData),
    });
  }

  // Delete product (soft delete)
  async deleteProduct(id) {
    return this.request(`/products/${id}`, {
      method: 'DELETE',
    });
  }

  // Permanently delete product
  async permanentlyDeleteProduct(id) {
    return this.request(`/products/${id}?permanent=true`, {
      method: 'DELETE',
    });
  }

  // Restore soft-deleted product
  async restoreProduct(id) {
    return this.request(`/products/${id}/restore`, {
      method: 'PATCH',
    });
  }

  // Search products with advanced options
  async searchProducts(params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.query) {
      queryParams.append('query', params.query);
    }
    if (params.searchBy) {
      queryParams.append('searchBy', params.searchBy);
    }
    if (params.limit) {
      queryParams.append('limit', params.limit);
    }
    if (params.includeInactive !== undefined) {
      queryParams.append('includeInactive', params.includeInactive);
    }
    if (params.suggestions !== undefined) {
      queryParams.append('suggestions', params.suggestions);
    }

    const queryString = queryParams.toString();
    const endpoint = `/products/search${queryString ? `?${queryString}` : ''}`;
    
    return this.request(endpoint);
  }

  // Filter products with advanced filtering options
  async filterProducts(params = {}) {
    const queryParams = new URLSearchParams();
    
    if (params.includeInactive !== undefined) {
      queryParams.append('includeInactive', params.includeInactive);
    }
    if (params.search) {
      queryParams.append('search', params.search);
    }
    if (params.limit) {
      queryParams.append('limit', params.limit);
    }
    if (params.cursor) {
      queryParams.append('cursor', params.cursor);
    }
    if (params.direction) {
      queryParams.append('direction', params.direction);
    }
    if (params.minPrice) {
      queryParams.append('minPrice', params.minPrice);
    }
    if (params.maxPrice) {
      queryParams.append('maxPrice', params.maxPrice);
    }
  
    const queryString = queryParams.toString();
    const endpoint = `/products/filter${queryString ? `?${queryString}` : ''}`;
    
    return this.request(endpoint);
  }
}

export const productService = new ProductService();
