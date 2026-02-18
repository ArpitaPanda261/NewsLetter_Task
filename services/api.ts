
import { 
  AuthResponse, 
  Organization, 
  User, 
  Subscriber, 
  NewsletterList, 
  Campaign, 
  ClickStat 
} from '../types';

const BASE_URL = 'http://localhost:8000/api';

const getAuthToken = () => {
  try {
    return localStorage.getItem('newsletter_token');
  } catch (e) {
    return null;
  }
};

const getAuthHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {};
  const token = getAuthToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
};

// Http class with static methods for GET, POST, PUT, PATCH
class Http {
  private static async request<T>(
    method: string,
    endpoint: string,
    body?: any
  ): Promise<T> {
    const isPublicEndpoint =
      endpoint.startsWith('/users/login') || endpoint.startsWith('/users/register');
    const token = getAuthToken();
    if (!isPublicEndpoint && !token) {
      throw new Error('Authentication required');
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    };

    const options: RequestInit = { method, headers };

    if (body && method !== 'GET') {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, options);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'An unknown error occurred' }));
      throw new Error(error.message || response.statusText);
    }

    // Handle empty responses
    if (response.status === 204 || response.headers.get('content-length') === '0') {
      return {} as T;
    }

    return response.json();
  }

  static get<T>(endpoint: string): Promise<T> {
    return this.request<T>('GET', endpoint);
  }

  static post<T>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>('POST', endpoint, body);
  }

  static put<T>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>('PUT', endpoint, body);
  }

  static patch<T>(endpoint: string, body?: any): Promise<T> {
    return this.request<T>('PATCH', endpoint, body);
  }

  static delete<T>(endpoint: string): Promise<T> {
    return this.request<T>('DELETE', endpoint);
  }
}

export const api = {
  auth: {
    register: (data: any) => Http.post<{ message: string; userId: string }>('/users/register', data),
    login: (data: any) => Http.post<AuthResponse>('/users/login', data),
    getProfile: (userId: string) => Http.get<User>(`/users/profile/${userId}`),
    updateProfile: (userId: string, data: any) => Http.patch<User>(`/users/profile/${userId}`, data),
  },

  organizations: {
    list: () => Http.get<Organization[]>('/organizations/'),
    create: (name: string) => Http.post<Organization>('/organizations/', { name }),
  },

  subscribers: {
    list: (page = 1, limit = 10) => Http.get<Subscriber[]>(`/subscribers?page=${page}&limit=${limit}`),
    create: (email: string, customFields?: any, gpgPublicKey?: string) =>
      Http.post<Subscriber>('/subscribers/', { email, customFields, gpgPublicKey }),
    update: (id: string, data: any) => Http.put<Subscriber>(`/subscribers/${id}`, data),
  },

  lists: {
    list: () => Http.get<NewsletterList[]>('/lists/'),
    create: (data: { name: string; customFields: any }) => Http.post<NewsletterList>('/lists/', data),
    update: (id: string, data: any) => Http.put<NewsletterList>(`/lists/${id}`, data),
    importCsv: async (listId: string, file: File) => {
      const token = getAuthToken();
      if (!token) {
        throw new Error('Authentication required');
      }
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch(`${BASE_URL}/lists/${listId}/import-csv`, {
        method: 'POST',
        headers: {
          ...getAuthHeaders(),
        },
        body: formData,
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: 'CSV import failed' }));
        throw new Error(error.message || 'CSV import failed');
      }
      return response.json();
    },
    segment: (listId: string, filters: any) => Http.post<{ total: number; data: Subscriber[] }>(`/lists/${listId}/segment`, filters),
  },

  campaigns: {
    list: () => Http.get<Campaign[]>('/campaigns'),
    create: (data: any) => Http.post<Campaign>('/campaigns', data),
    send: (id: string, filters: any = {}) => Http.post<any>(`/campaigns/${id}/send`, filters),
  },

  analytics: {
    getStats: () => Http.get<ClickStat[]>('/click-stats/'),
    trackClick: (campaignId: string, link: string) => Http.post<ClickStat>('/click-stats/', { campaignId, link }),
  },
};
