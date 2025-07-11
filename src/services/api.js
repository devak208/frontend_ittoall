const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://192.168.90.56:5000/api/v1';

class ApiService {
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'An error occurred');
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Get all devices (admin endpoint)
  async getAllDevices() {
    return this.request('/');
  }

  // Get pending device requests (devices with isApproved: false)
  async getPendingRequests() {
    const response = await this.getAllDevices();
    return response.data?.filter(device => device.isApproved === false) || [];
  }

  // Get approved devices only (devices with isApproved: true)
  async getApprovedDevices() {
    const response = await this.getAllDevices();
    return response.data?.filter(device => device.isApproved === true) || [];
  }

  // Get disabled devices
  async getDisabledDevices() {
    return this.request('/disabled');
  }

  // Get rejected devices
  async getRejectedDevices() {
    return this.request('/rejected');
  }

  // Approve disabled device (move back to active)
  async approveDisabledDevice(androidId, approvalData) {
    return this.request(`/disabled/${androidId}/approve`, {
      method: 'PATCH',
      body: JSON.stringify(approvalData),
    });
  }

  // Approve device
  async approveDevice(androidId, approvalData) {
    return this.request(`/${androidId}/approve`, {
      method: 'PATCH',
      body: JSON.stringify(approvalData),
    });
  }

  // Reject device
  async rejectDevice(androidId, rejectionData) {
    return this.request(`/${androidId}/reject`, {
      method: 'PATCH',
      body: JSON.stringify(rejectionData),
    });
  }

  // Disable device
  async disableDevice(androidId, notes) {
    return this.request(`/${androidId}/disable`, {
      method: 'PATCH',
      body: JSON.stringify({ 
        actionBy: 'Admin',
        notes: notes || 'Disabled via admin panel'
      }),
    });
  }

  // Extend device approval
  async extendApproval(androidId, extensionData) {
    return this.request(`/${androidId}/extend`, {
      method: 'PATCH',
      body: JSON.stringify(extensionData),
    });
  }

  // Check device approval status
  async getDeviceStatus(androidId) {
    return this.request(`/${androidId}/status`);
  }

  // Get device history
  async getDeviceHistory(androidId) {
    return this.request(`/${androidId}/history`);
  }

  // Process expired devices manually (admin endpoint)
  async processExpiredDevices() {
    return this.request('/process-expired', {
      method: 'POST',
    });
  }

  // Authentication endpoints
  // Reset password
  async resetPassword(token, newPassword) {
    return this.request('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({
        token: token,
        password: newPassword
      }),
    });
  }

  // Request password reset (forgot password)
  async requestPasswordReset(email) {
    return this.request('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({
        email: email
      }),
    });
  }
}

export const apiService = new ApiService();
