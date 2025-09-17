const API_BASE_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:8080';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  getAuthHeaders() {
    const token = localStorage.getItem('supabase.auth.token');
    const headers = {
      'Content-Type': 'application/json'
    };

    // Only add Authorization header if token exists and is not empty
    if (token && token.trim()) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  }

  async handleResponse(response) {
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Network error' }));

      // Handle rate limiting with retry
      if (response.status === 429) {
        const retryAfter = response.headers.get('Retry-After') || '60';
        throw new Error(`Rate limit exceeded. Retry after ${retryAfter} seconds.`);
      }

      throw new Error(error.error || error.message || 'API request failed');
    }
    return response.json();
  }

  // Retry mechanism with exponential backoff
  async retryRequest(requestFn, maxRetries = 3, baseDelay = 1000) {
    let lastError;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await requestFn();
      } catch (error) {
        lastError = error;

        // Don't retry on rate limiting errors
        if (error.message.includes('Rate limit exceeded')) {
          throw error;
        }

        // Don't retry on authentication errors
        if (error.message.includes('Unauthorized') || error.message.includes('Forbidden')) {
          throw error;
        }

        // If this is the last attempt, throw the error
        if (attempt === maxRetries) {
          throw error;
        }

        // Wait with exponential backoff
        const delay = baseDelay * Math.pow(2, attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw lastError;
  }

  async requestOtp(email, phone) {
    const response = await fetch(`${this.baseURL}/api/auth/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, phone })
    });
    return this.handleResponse(response);
  }

  async verifyOtp(email, phone, token) {
    const response = await fetch(`${this.baseURL}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, phone, token })
    });
    return this.handleResponse(response);
  }

  async getCurrentUser() {
    return this.retryRequest(async () => {
      const response = await fetch(`${this.baseURL}/api/auth/me`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });
      return this.handleResponse(response);
    });
  }

  async updateUserStatus(isOnline) {
    const response = await fetch(`${this.baseURL}/api/auth/status`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ isOnline })
    });
    return this.handleResponse(response);
  }

  async createRoom(roomData) {
    const response = await fetch(`${this.baseURL}/api/rooms/create`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(roomData)
    });
    return this.handleResponse(response);
  }

  async joinRoom(roomId) {
    const response = await fetch(`${this.baseURL}/api/rooms/join?roomId=${encodeURIComponent(roomId)}`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getRoom(roomId) {
    return this.retryRequest(async () => {
      const response = await fetch(`${this.baseURL}/api/rooms/${encodeURIComponent(roomId)}`, {
        method: 'GET',
        headers: this.getAuthHeaders()
      });
      return this.handleResponse(response);
    });
  }

  async leaveRoom(roomId) {
    const response = await fetch(`${this.baseURL}/api/rooms/${encodeURIComponent(roomId)}/leave`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async sendMessage(roomId, message) {
    const response = await fetch(`${this.baseURL}/api/rooms/${encodeURIComponent(roomId)}/message`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({
        content: message.trim(),
        messageType: 'text'
      })
    });
    return this.handleResponse(response);
  }

  async healthCheck() {
    const response = await fetch(`${this.baseURL}/actuator/health`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    return this.handleResponse(response);
  }
}

export default new ApiService();
