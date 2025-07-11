"use client"

import { createContext, useContext, useReducer, useEffect, useCallback } from 'react'
import { authService } from '../services/auth'

// Action types
const AUTH_ACTIONS = {
  SET_LOADING: 'SET_LOADING',
  SET_USER: 'SET_USER',
  SET_ERROR: 'SET_ERROR',
  LOGOUT: 'LOGOUT',
}

// Initial state
const initialState = {
  user: null,
  loading: true,
  error: null,
  isAuthenticated: false,
}

// Reducer
function authReducer(state, action) {
  switch (action.type) {
    case AUTH_ACTIONS.SET_LOADING:
      return {
        ...state,
        loading: action.payload,
        error: null,
      }
    
    case AUTH_ACTIONS.SET_USER:
      return {
        ...state,
        user: action.payload,
        isAuthenticated: !!action.payload,
        loading: false,
        error: null,
      }
    
    case AUTH_ACTIONS.SET_ERROR:
      return {
        ...state,
        error: action.payload,
        loading: false,
      }
    
    case AUTH_ACTIONS.LOGOUT:
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      }
    
    default:
      return state
  }
}

// Create context
const AuthContext = createContext()

// Provider component
export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // Check authentication status on mount
  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = useCallback(async () => {
    try {
      // First, check if we have a user in localStorage
      let storedUser = null;
      if (typeof window !== 'undefined' && window.localStorage) {
        const storedUserData = localStorage.getItem('user');
        if (storedUserData) {
          try {
            storedUser = JSON.parse(storedUserData);
            // Set the user from localStorage first for faster UI rendering
            dispatch({ type: AUTH_ACTIONS.SET_USER, payload: storedUser });
          } catch (parseError) {
            console.error('Error parsing stored user data:', parseError);
            localStorage.removeItem('user');
          }
        }
      }
      
      // Then, verify with the server
      try {
        const response = await authService.getCurrentUser();
        console.log('getCurrentUser response:', response); // Debug log
        
        // Handle the API response structure: { success: true, data: { user: {...} } }
        let user = null;
        if (response && response.success && response.data && response.data.user) {
          user = response.data.user;
        } else if (response && response.user) {
          user = response.user;
        } else if (response && response.data) {
          user = response.data;
        } else if (response && (response.id || response.email)) {
          user = response;
        }
        
        if (user && (user.id || user._id || user.email)) {
          // Store user in localStorage for persistence (only in browser)
          if (typeof window !== 'undefined' && window.localStorage) {
            localStorage.setItem('user', JSON.stringify(user));
          }
          dispatch({ type: AUTH_ACTIONS.SET_USER, payload: user });
        } else {
          // If server response is invalid but we have stored user, keep it
          if (storedUser) {
            console.log('Server response invalid, keeping stored user');
            // Keep the stored user that was already set
          } else {
            if (typeof window !== 'undefined' && window.localStorage) {
              localStorage.removeItem('user');
            }
            dispatch({ type: AUTH_ACTIONS.SET_USER, payload: null });
          }
        }
      } catch (serverError) {
        console.error('Server auth check failed:', serverError);
        
        // If server is unreachable but we have stored user, keep the user logged in
        if (storedUser) {
          console.log('Server unreachable, keeping stored user logged in');
          // The stored user is already set above
        } else {
          // Only clear auth if we have no stored user
          dispatch({ type: AUTH_ACTIONS.SET_USER, payload: null });
        }
      }
    } catch (error) {
      console.error('Error in checkAuth:', error);
      // On any unexpected error, try to maintain stored user if available
      if (typeof window !== 'undefined' && window.localStorage) {
        const storedUserData = localStorage.getItem('user');
        if (storedUserData) {
          try {
            const user = JSON.parse(storedUserData);
            dispatch({ type: AUTH_ACTIONS.SET_USER, payload: user });
            return;
          } catch (parseError) {
            console.error('Error parsing stored user data:', parseError);
            localStorage.removeItem('user');
          }
        }
      }
      dispatch({ type: AUTH_ACTIONS.SET_USER, payload: null });
    }
  }, []); // Close useCallback for checkAuth

  // Sign up
  const signUp = useCallback(async (userData) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true })
      const response = await authService.signUp(userData)
      
      // Handle the API response structure: { success: true, data: { user: {...} } }
      let user = null
      if (response.success && response.data && response.data.user) {
        user = response.data.user
      } else if (response.user) {
        user = response.user
      } else if (response.data) {
        user = response.data
      } else if (response.id || response.email) {
        user = response
      }
      
      if (user && (user.id || user._id || user.email)) {
        // Store user in localStorage for persistence (only in browser)
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.setItem('user', JSON.stringify(user))
        }
        dispatch({ type: AUTH_ACTIONS.SET_USER, payload: user })
      } else {
        throw new Error('Invalid response format')
      }
      
      return response
    } catch (error) {
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: error.message })
      throw error
    }
  }, []) // Close useCallback for signUp

  // Sign in
  const signIn = useCallback(async (credentials) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true })
      const response = await authService.signIn(credentials)
      
      // Handle the API response structure: { success: true, data: { user: {...} } }
      let user = null
      if (response.success && response.data && response.data.user) {
        user = response.data.user
      } else if (response.user) {
        user = response.user
      } else if (response.data) {
        user = response.data
      } else if (response.id || response.email) {
        user = response
      }
      
      if (user && (user.id || user._id || user.email)) {
        // Store user in localStorage for persistence (only in browser)
        if (typeof window !== 'undefined' && window.localStorage) {
          localStorage.setItem('user', JSON.stringify(user))
        }
        dispatch({ type: AUTH_ACTIONS.SET_USER, payload: user })
      } else {
        throw new Error('Invalid response format')
      }
      
      return response
    } catch (error) {
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: error.message })
      throw error
    }
  }, []) // Close useCallback for signIn

  // Sign out
  const signOut = useCallback(async () => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true })
      await authService.signOut()
      
      // Clear localStorage (only in browser)
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.removeItem('user')
      }
      
      // Clear session storage for welcome message
      if (typeof window !== 'undefined' && window.sessionStorage) {
        sessionStorage.removeItem('admin_welcome_shown')
        sessionStorage.removeItem('unauthorized_error_shown')
      }
      
      dispatch({ type: AUTH_ACTIONS.LOGOUT })
    } catch (error) {
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: error.message })
      
      // Even if the API call fails, we should still log out locally
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.removeItem('user')
      }
      
      // Clear session storage for welcome message
      if (typeof window !== 'undefined' && window.sessionStorage) {
        sessionStorage.removeItem('admin_welcome_shown')
        sessionStorage.removeItem('unauthorized_error_shown')
      }
      
      dispatch({ type: AUTH_ACTIONS.LOGOUT })
    }
  }, []) // Close useCallback for signOut

  // Forgot password
  const forgotPassword = useCallback(async (email, redirectTo) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true })
      const response = await authService.forgotPassword(email, redirectTo)
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false })
      return response
    } catch (error) {
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: error.message })
      throw error
    }
  }, []) // Close useCallback for forgotPassword

  // Reset password
  const resetPassword = useCallback(async (token, newPassword) => {
    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: true })
      const response = await authService.resetPassword(token, newPassword)
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: false })
      return response
    } catch (error) {
      dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: error.message })
      throw error
    }
  }, []) // Close useCallback for resetPassword

  // Clear error
  const clearError = useCallback(() => {
    dispatch({ type: AUTH_ACTIONS.SET_ERROR, payload: null })
  }, [])

  // Helper function to check if user is admin
  const isAdmin = useCallback(() => {
    return state.user && state.user.role === 'admin'
  }, [state.user])

  const value = {
    ...state,
    signUp,
    signIn,
    signOut,
    forgotPassword,
    resetPassword,
    clearError,
    checkAuth,
    isAdmin,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// Hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
