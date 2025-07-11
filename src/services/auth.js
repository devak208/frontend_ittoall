const AUTH_API_BASE_URL = process.env.NEXT_PUBLIC_AUTH_API_URL || 'http://192.168.90.56:5000/api/auth'
const AUTH_V1_API_BASE_URL = process.env.NEXT_PUBLIC_AUTH_V1_API_URL || 'http://192.168.90.56:5000/api/v1/auth'
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://192.168.90.56:5000/api/v1'

class AuthService {
  async request(endpoint, options = {}) {
    const url = `${AUTH_API_BASE_URL}${endpoint}`;
    const config = {
      credentials: 'include', // Include cookies
      mode: 'cors', // Explicitly enable CORS
      headers: {
        'Content-Type': 'application/json',
        'Accept': '*/*',
        ...options.headers,
      },
      withCredentials: true, // Explicitly include credentials for XMLHttpRequest/Fetch API
      ...options,
    };

    try {
      const response = await fetch(url, config);

      // Handle 404 and other HTTP errors
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Unauthorized. Please log in again.');
        }
        if (response.status === 404) {
          throw new Error('Endpoint not found. Please check your API configuration.');
        }
        if (response.status === 429) {
          throw new Error('Too many requests. Please try again later.');
        }

        // Try to get error message from response
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (parseError) {
          // If we can't parse the error response, use the default message
        }
        throw new Error(errorMessage);
      }

      // Handle empty responses
      const text = await response.text();
      if (!text) {
        throw new Error('Empty response from server');
      }

      try {
        const data = JSON.parse(text);
        return data;
      } catch (parseError) {
        console.error('Failed to parse JSON response:', text);
        throw new Error('Invalid JSON response from server');
      }
    } catch (error) {
      console.error('Auth API request failed:', error);
      throw error;
    }
  }

  async requestV1(endpoint, options = {}) {
    const url = `${AUTH_V1_API_BASE_URL}${endpoint}`;
    const config = {
      credentials: 'include', // Include cookies
      mode: 'cors', // Explicitly enable CORS
      headers: {
        'Content-Type': 'application/json',
        'Accept': '*/*',
        ...options.headers,
      },
      withCredentials: true, // Explicitly include credentials for XMLHttpRequest/Fetch API
      ...options,
    };

    try {
      const response = await fetch(url, config);

      // Handle 404 and other HTTP errors
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Unauthorized. Please log in again.');
        }
        if (response.status === 404) {
          throw new Error('Endpoint not found. Please check your API configuration.');
        }
        if (response.status === 429) {
          throw new Error('Too many requests. Please try again later.');
        }

        // Try to get error message from response
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (parseError) {
          // If we can't parse the error response, use the default message
        }
        throw new Error(errorMessage);
      }

      // Handle empty responses
      const text = await response.text();
      if (!text) {
        throw new Error('Empty response from server');
      }

      try {
        const data = JSON.parse(text);
        
        // Add defensive check for data structure before accessing properties
        // This prevents the "Cannot read properties of undefined (reading 'id')" error
        if (data && typeof data === 'object') {
          return data;
        } else {
          return { success: true, data: {} }; // Return a safe default structure
        }
      } catch (parseError) {
        console.error('Failed to parse JSON response:', text);
        throw new Error('Invalid JSON response from server');
      }
    } catch (error) {
      console.error('Auth API request failed:', error);
      throw error;
    }
  }

  async apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      credentials: 'include', // Include cookies
      mode: 'cors', // Explicitly enable CORS
      headers: {
        'Content-Type': 'application/json',
        'Accept': '*/*',
        ...options.headers,
      },
      withCredentials: true, // Explicitly include credentials for XMLHttpRequest/Fetch API
      ...options,
    };

    try {
      const response = await fetch(url, config);

      // Handle 404 and other HTTP errors
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Unauthorized. Please log in again.');
        }
        if (response.status === 404) {
          throw new Error('Endpoint not found. Please check your API configuration.');
        }
        if (response.status === 429) {
          throw new Error('Too many requests. Please try again later.');
        }

        // Try to get error message from response
        let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch (parseError) {
          // If we can't parse the error response, use the default message
        }
        throw new Error(errorMessage);
      }

      // Handle empty responses
      const text = await response.text();
      if (!text) {
        throw new Error('Empty response from server');
      }

      try {
        const data = JSON.parse(text);
        return data;
      } catch (parseError) {
        console.error('Failed to parse JSON response:', text);
        throw new Error('Invalid JSON response from server');
      }
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Sign up with email
  async signUp(userData) {
    return this.requestV1('/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  // Sign in with email
  async signIn(credentials) {
    const result = await this.requestV1('/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });

    // Verify if we received a valid session and cookie
    if (result.success) {
      // Log cookie presence for debugging
      console.log('Authentication successful', document.cookie);
    }

    return result;
  }

  // Sign out
  async signOut() {
    return this.requestV1('/logout', {
      method: 'POST',
      credentials: 'include', // Important for cookies
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }

  // Get current user
  async getCurrentUser() {
    return this.requestV1('/me');
  }

  // Forgot password
  async forgotPassword(email, redirectTo) {
    return this.request('/forget-password', {
      method: 'POST',
      body: JSON.stringify({
        email,
        redirectTo,
      }),
    });
  }

  // Reset password
  async resetPassword(token, newPassword) {
    return this.request('/reset-password', {
      method: 'POST',
      body: JSON.stringify({
        token,
        newPassword,
      }),
    });
  }

  // Check if user is authenticated
  async isAuthenticated() {
    try {
      await this.getCurrentUser();
      return true;
    } catch (error) {
      return false;
    }
  }

  // Helper to extract and parse cookies
  getCookieValue(cookieName) {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.startsWith(cookieName + '=')) {
        return cookie.substring(cookieName.length + 1);
      }
    }
    return null;
  }
}

export const authService = new AuthService();
