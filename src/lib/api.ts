// Custom API client for Monastery 360 backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface ApiResponse<T> {
  success?: boolean;
  data?: T;
  error?: string;
  message?: string;
  pagination?: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    
    const defaultHeaders = {
      'Content-Type': 'application/json',
    };

    const token = localStorage.getItem('auth_token');
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  // Authentication
  async register(email: string, password: string, name: string) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
  }

  async login(email: string, password: string) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async getProfile() {
    return this.request('/auth/profile');
  }

  async updateProfile(data: { name?: string; email?: string }) {
    return this.request('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async changePassword(currentPassword: string, newPassword: string) {
    return this.request('/auth/change-password', {
      method: 'PATCH',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  }

  // Monasteries
  async getMonasteries(params?: {
    region?: string;
    architecture?: string;
    featured?: boolean;
    limit?: number;
    offset?: number;
  }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    
    const query = searchParams.toString();
    return this.request(`/monasteries${query ? `?${query}` : ''}`);
  }

  async getMonastery(id: number) {
    return this.request(`/monasteries/${id}`);
  }

  async searchMonasteries(query: string) {
    return this.request(`/monasteries/search/${encodeURIComponent(query)}`);
  }

  async getMonasteriesByRegion(region: string) {
    return this.request(`/monasteries/region/${encodeURIComponent(region)}`);
  }

  async getFeaturedMonasteries() {
    return this.request('/monasteries/featured/list');
  }

  async getMonasteryStats() {
    return this.request('/monasteries/stats/overview');
  }

  // Events
  async getEvents(params?: {
    upcoming?: boolean;
    featured?: boolean;
    category?: string;
    monastery?: string;
    limit?: number;
    offset?: number;
  }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    
    const query = searchParams.toString();
    return this.request(`/events${query ? `?${query}` : ''}`);
  }

  async getEvent(id: number) {
    return this.request(`/events/${id}`);
  }

  async getUpcomingEvents(limit = 10) {
    return this.request(`/events/upcoming/list?limit=${limit}`);
  }

  async getFeaturedEvents(limit = 6) {
    return this.request(`/events/featured/list?limit=${limit}`);
  }

  async getEventsByDateRange(start: string, end: string) {
    return this.request(`/events/date/${start}/${end}`);
  }

  async getEventsByCategory(category: string) {
    return this.request(`/events/category/${encodeURIComponent(category)}`);
  }

  async searchEvents(query: string) {
    return this.request(`/events/search/${encodeURIComponent(query)}`);
  }

  async getEventStats() {
    return this.request('/events/stats/overview');
  }

  // Contact
  async submitContact(data: {
    name: string;
    email: string;
    subject: string;
    category?: string;
    message: string;
  }) {
    return this.request('/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Feedback
  async submitFeedback(data: {
    name: string;
    email: string;
    category: string;
    rating: string;
    subject: string;
    message: string;
    improvements?: string;
  }) {
    return this.request('/feedback', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Chat
  async sendChatMessage(messages: Array<{ role: string; content: string }>, sessionId?: string) {
    return this.request('/chat', {
      method: 'POST',
      body: JSON.stringify({ messages, sessionId }),
    });
  }

  async getChatHistory(sessionId: string) {
    return this.request(`/chat/history/${sessionId}`);
  }

  async createChatSession() {
    return this.request('/chat/session', {
      method: 'POST',
    });
  }

  // Archives
  async getArchives(params?: {
    type?: string;
    monastery_id?: number;
    tag?: string;
    limit?: number;
    offset?: number;
  }) {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }
    
    const query = searchParams.toString();
    return this.request(`/archives${query ? `?${query}` : ''}`);
  }

  async getArchive(id: number) {
    return this.request(`/archives/${id}`);
  }

  async searchArchives(query: string) {
    return this.request(`/archives/search/${encodeURIComponent(query)}`);
  }

  async getArchivesByType(type: string) {
    return this.request(`/archives/type/${encodeURIComponent(type)}`);
  }

  async getArchivesByMonastery(monasteryId: number) {
    return this.request(`/archives/monastery/${monasteryId}`);
  }

  async getArchiveTypes() {
    return this.request('/archives/types/list');
  }

  async getArchiveTags() {
    return this.request('/archives/tags/list');
  }

  async getArchiveStats() {
    return this.request('/archives/stats/overview');
  }
}

// Create and export API client instance
export const api = new ApiClient(API_BASE_URL);

// Export types for use in components
export type { ApiResponse };
