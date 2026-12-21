

import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';

const API_BASE_URL = '/api';

function createApiClient(): AxiosInstance {
  const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true, // Send session cookies to backend
  });

  // Request interceptor: attach JWT Bearer token to every request
  api.interceptors.request.use(
    async (config: InternalAxiosRequestConfig): Promise<InternalAxiosRequestConfig> => {
      try {
        // Obtain JWT from Better Auth /api/auth/token endpoint
        // This exchanges the session cookie for a JWT
        const tokenRes = await axios.get('/api/auth/token', {
          withCredentials: true,
        });

        // Extract token from response - try multiple response formats
        const token =
          tokenRes.data?.data?.token ||
          tokenRes.data?.token ||
          tokenRes?.data?.data?.token;

        // Ensure token is valid and not undefined, null, or empty
        if (token && typeof token === 'string' && token.trim().length > 0) {
          config.headers.Authorization = `Bearer ${token}`;
        } else {
          console.debug('API client: token is invalid or empty, proceeding without auth header');
        }
      } catch (error) {
        // If token refresh fails (e.g., not authenticated, session not available),
        // continue without token - backend will return 401 which the client can handle
        console.debug('API client: token refresh skipped or failed', error);
      }
      return config;
    },
    (error) => Promise.reject(error),
  );

  return api;
}

/**
 * Pre-configured API instance with auth interceptor.
 * Use this for all protected API requests.
 */
export const api = createApiClient();

/**
 * Generic GET request with automatic JWT attachment.
 */
export async function get<T>(endpoint: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
  return api.get<T>(endpoint, config);
}

/**
 * Generic POST request with automatic JWT attachment.
 */
export async function post<T, D>(endpoint: string, data?: D, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
  return api.post<T, AxiosResponse<T>, D>(endpoint, data, config);
}

/**
 * Generic PUT request with automatic JWT attachment.
 */
export async function put<T, D>(endpoint: string, data?: D, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
  return api.put<T, AxiosResponse<T>, D>(endpoint, data, config);
}

/**
 * Generic DELETE request with automatic JWT attachment.
 */
export async function remove<T>(endpoint: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
  return api.delete<T>(endpoint, config);
}

/**
 * Standard API response envelope returned by the backend.
 */
export interface ApiEnvelope<T = any> {
  success: boolean;
  message?: string;
  data?: T;
}

/**
 * Dashboard-specific API endpoints
 */
export const dashboard = {
  /**
   * GET /api/dashboard/donor-summary - Returns donor's dashboard statistics
   */
  async donorSummary() {
    return get<ApiEnvelope>('/dashboard/donor-summary');
  },

  /**
   * GET /api/dashboard/all-requests - Returns all donation requests (volunteers/admins)
   */
  async allRequests(filters?: {
    status?: string;
    bloodGroup?: string;
    district?: string;
    upazila?: string;
  }) {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.bloodGroup) params.append('bloodGroup', filters.bloodGroup);
    if (filters?.district) params.append('district', filters.district);
    if (filters?.upazila) params.append('upazila', filters.upazila);

    return get<ApiEnvelope>(`/dashboard/all-requests${params.toString() ? '?' + params.toString() : ''}`);
  },

  /**
   * GET /api/funding/stats - Returns funding statistics
   */
  async fundingStats() {
    return get<ApiEnvelope>('/funding/stats');
  },

  /**
   * DELETE /api/requests/:id - Cancels/deletes a donation request.
   * Soft deletion sets status to 'canceled' respecting existing
   * payment, funding and assignment relationships.
   */
  async deleteRequest(requestId: string) {
    return remove<{ success: boolean; message?: string }>(`/requests/${requestId}`);
  },
};

/**
 * Funding-specific API endpoints
 */
export const funding = {
  async stats() {
    return get('/funding/stats');
  },

  async transactions() {
    return get('/funding/transactions');
  },
};