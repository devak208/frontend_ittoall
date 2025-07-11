"use client"

import { useState, useEffect, useRef } from "react"
import { SearchInput } from "./search-input"
import { productService } from "../../services/products"

export function ProductSearchInput({ 
  onSearch, 
  onClear,
  value = "",
  className = "",
  includeInactive = false
}) {
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [loading, setLoading] = useState(false)
  const suggestionsRef = useRef(null)
  
  // Debounce function to prevent too many API calls
  const debounce = (func, delay) => {
    let timeoutId;
    return function(...args) {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = setTimeout(() => {
        func.apply(this, args);
      }, delay);
    };
  };

  // Fetch suggestions when search term changes
  const fetchSuggestions = async (term) => {
    if (!term || term.length < 2) return;
    
    try {
      setLoading(true);
      const response = await productService.searchProducts({
        query: term,
        searchBy: 'all',
        limit: 5,
        includeInactive: includeInactive,
        suggestions: true
      });
      
      if (response.success) {
        setSuggestions(response.data || []);
        setShowSuggestions(true);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    } finally {
      setLoading(false);
    }
  };
  
  // Create debounced version of fetchSuggestions
  const debouncedFetchSuggestions = useRef(
    debounce(fetchSuggestions, 300)
  ).current;

  // Handle search term changes
  const handleSearch = (term) => {
    if (term && term.length >= 2) {
      debouncedFetchSuggestions(term);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
    
    // Pass the search term to the parent component
    onSearch?.(term);
  }

  // Handle suggestion selection
  const handleSelectSuggestion = (product) => {
    setShowSuggestions(false);
    onSearch?.(product.productName);
  }

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className={`relative ${className}`} ref={suggestionsRef}>
      <SearchInput
        value={value}
        onSearch={handleSearch}
        onClear={() => {
          setSuggestions([]);
          setShowSuggestions(false);
          onClear?.();
        }}
        placeholder="Search by product name, code, price, description, or status..."
      />
      
      {/* Suggestions dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white rounded-md shadow-lg max-h-60 overflow-auto">
          <ul className="py-1">
            {loading ? (
              <li className="px-4 py-2 text-sm text-gray-500">Loading suggestions...</li>
            ) : (
              suggestions.map((product) => (
                <li 
                  key={product.id}
                  onClick={() => handleSelectSuggestion(product)}
                  className="px-4 py-2 text-sm text-gray-700 hover:bg-orange-50 cursor-pointer"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="font-medium">{product.productName}</span>
                      <span className="text-xs text-gray-500 ml-2">{product.proCode}</span>
                    </div>
                    <span className="text-orange-600 font-medium">₹{parseFloat(product.price).toFixed(2)}</span>
                  </div>
                  {product.description && (
                    <p className="text-xs text-gray-500 mt-1 truncate">{product.description}</p>
                  )}
                </li>
              ))
            )}
          </ul>
        </div>
      )}
      
      {/* Remove the search tips section */}
    </div>
  )
}