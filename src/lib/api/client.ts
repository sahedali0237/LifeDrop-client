/**
 * Centralized API client with JWT authentication interceptor.
 * 
 * Handles the Better Auth JWT flow:
 *   1. Client logs in via POST /api/auth/sign-in/email (sets session_token cookie)
 *   2. Client calls /api/auth/token to exchange session cookie for JWT
 *   3. JWT is stored in memory and attached as Authorization: Bearer <token>
 *   4. All protected API requests include the Bearer token
 * 
 * Usage:
 *   import api from '@/lib/api/client';
 *   const res = await api.get('/api/dashboard/donor-summary');
 */

import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

// Base API URL - use relative paths for same-origin requests
// The backend runs on port 5000, frontend on 3000 ( proxied in development )
const API_BASE_URL = '/api';

/**
 * Creates an axios instance with JWT authentication interceptor.
 * The interceptor obtains a fresh JWT from /api/auth/token and attaches
 * Authorization: Bearer <token> to every request.
 * 
 * The interceptor:
 *   - Retrieves the JWT using Better Auth's /api/auth/token endpoint
 *   - Waits for the session to be available before requesting the token
 *   - Validates the token is not undefined, null, or empty
 *   - Attaches Authorization: Bearer <token> to every protected request
 *   - Handles token retrieval failures gracefully
 */
function createApiClient(): AxiosInstance {
  const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true, // Send session cookies to backend
  });

  // Request interceptor: attach JWT Bearer token to every request
  api.interceptors.request.use(
    async (config): Promise<AxiosRequestConfig> => {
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
  return api.post<T, D>(endpoint, data, config);
}

/**
 * Generic PUT request with automatic JWT attachment.
 */
export async function put<T, D>(endpoint: string, data?: D, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
  return api.put<T, D>(endpoint, data, config);
}

/**
 * Generic DELETE request with automatic JWT attachment.
 */
export async function remove<T>(endpoint: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
  return api.delete<T>(endpoint, config);
}

/**
 * Dashboard-specific API endpoints
 */
export const dashboard = {
  /**
   * GET /api/dashboard/donor-summary - Returns donor's dashboard statistics
   */
  async donorSummary() {
    return get('/dashboard/donor-summary');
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

    return get(`/dashboard/all-requests${params.toString() ? '?' + params.toString() : ''}`);
  },

  /**
   * GET /api/funding/stats - Returns funding statistics
   */
  async fundingStats() {
    return get('/funding/stats');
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