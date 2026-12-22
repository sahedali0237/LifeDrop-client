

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
// Existing callers rely on the loose default; new dashboard methods narrow it
// at their call sites.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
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
   * GET /api/dashboard/overview - Returns overview statistics for admin/volunteer
   */
  async overview() {
    return get<ApiEnvelope>('/dashboard/overview');
  },

  /**
   * DELETE /api/requests/:id - Cancels/deletes a donation request.
   * Soft deletion sets status to 'canceled' respecting existing
   * payment, funding and assignment relationships.
   */
  async deleteRequest(requestId: string) {
    return remove<{ success: boolean; message?: string }>(`/requests/${requestId}`);
  },

  /**
   * GET /api/dashboard/all-users - Returns paginated users (admin only)
   */
  async allUsers(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  }) {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', String(params.page));
    if (params?.limit) query.append('limit', String(params.limit));
    if (params?.search) query.append('search', params.search);
    if (params?.status) query.append('status', params.status);
    return get<ApiEnvelope>(
      `/dashboard/all-users${query.toString() ? '?' + query.toString() : ''}`,
    );
  },

  /**
   * PATCH /api/dashboard/users/:id/status - Block or unblock a user (admin only)
   */
  async updateUserStatus(userId: string, status: 'active' | 'blocked') {
    return api.patch<ApiEnvelope>(`/dashboard/users/${userId}/status`, { status });
  },

  /**
   * PATCH /api/dashboard/users/:id/role - Promote a user (admin only)
   */
  async updateUserRole(userId: string, role: 'volunteer' | 'admin') {
    return api.patch<ApiEnvelope>(`/dashboard/users/${userId}/role`, { role });
  },

  /**
   * GET /api/dashboard/stats - Shared admin/volunteer dashboard statistics
   */
  async stats() {
    return get<ApiEnvelope>('/dashboard/stats');
  },

  /**
   * GET /api/dashboard/all-blood-donation-request - Paginated global requests
   * (admin and volunteer only)
   */
  async allBloodDonationRequests(params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    bloodGroup?: string;
    district?: string;
    upazila?: string;
  }) {
    const query = new URLSearchParams();
    if (params?.page) query.append('page', String(params.page));
    if (params?.limit) query.append('limit', String(params.limit));
    if (params?.search) query.append('search', params.search);
    if (params?.status) query.append('status', params.status);
    if (params?.bloodGroup) query.append('bloodGroup', params.bloodGroup);
    if (params?.district) query.append('district', params.district);
    if (params?.upazila) query.append('upazila', params.upazila);
    return get<ApiEnvelope>(
      `/dashboard/all-blood-donation-request${query.toString() ? '?' + query.toString() : ''}`,
    );
  },

  /**
   * PATCH /api/dashboard/donation-requests/:id/status - Status update only
   * (admin and volunteer)
   */
  async updateDonationRequestStatus(requestId: string, status: string) {
    return api.patch<ApiEnvelope>(`/dashboard/donation-requests/${requestId}/status`, {
      status,
    });
  },

  /**
   * PATCH /api/dashboard/donation-requests/:id - Edit request details (admin only)
   */
  async updateDonationRequest(
    requestId: string,
    payload: Record<string, unknown>,
  ) {
    return api.patch<ApiEnvelope>(`/dashboard/donation-requests/${requestId}`, payload);
  },

  /**
   * DELETE /api/dashboard/donation-requests/:id - Soft-delete request (admin only)
   */
  async deleteDonationRequest(requestId: string) {
    return remove<ApiEnvelope>(`/dashboard/donation-requests/${requestId}`);
  },

  /**
   * GET /api/requests/:id - Single request details
   */
  async getRequest(requestId: string) {
    return get<ApiEnvelope>(`/requests/${requestId}`);
  },

  /**
   * PATCH /api/requests/:id - Edit own request fields (creator only,
   * backend enforces ownership and rejects terminal requests).
   */
  async updateOwnRequest(
    requestId: string,
    payload: Record<string, unknown>,
  ) {
    return api.patch<ApiEnvelope>(`/requests/${requestId}`, payload);
  },

  /**
   * PATCH /api/requests/:id { status } - Creator status transition:
   * pending -> inprogress/canceled, inprogress -> done/canceled.
   * (Not /confirm or /book: those booking endpoints reject the creator.)
   */
  async updateOwnRequestStatus(
    requestId: string,
    status: 'pending' | 'inprogress' | 'done' | 'canceled',
  ) {
    return api.patch<ApiEnvelope>(`/requests/${requestId}`, { status });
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

type CheckoutPayload = {
  amountMinor: number;
  currency?: string;
  name?: string;
  email?: string;
  message?: string;
};

type CheckoutResponse = {
  url: string;
  sessionId: string;
  donationId: string;
};

/**
 * Stripe donation API endpoints
 */
export const stripe = {
  /** POST /api/stripe/checkout - Create a Checkout Session for a donation */
  async checkout(payload: CheckoutPayload) {
    return post<ApiEnvelope<CheckoutResponse>, CheckoutPayload>(
      '/stripe/checkout',
      payload,
    );
  },

  /** GET /api/stripe/donation/:sessionId - Look up a donation by Stripe session id */
  async donation(sessionId: string) {
    return get<ApiEnvelope<{
      status: string;
      amountMinor: number;
      currency: string;
      name: string;
      email: string;
      createdAt: string;
      paidAt?: string;
    }>>(`/stripe/donation/${encodeURIComponent(sessionId)}`);
  },

  /** GET /api/stripe/donations - Authenticated user's own donations */
  async myDonations() {
    return get<ApiEnvelope<{
      donations: Array<{
        id: string;
        amountMinor: number;
        currency: string;
        status: string;
        createdAt: string;
        paidAt?: string;
        stripePaymentIntentId?: string;
      }>;
    }>>('/stripe/donations');
  },

  /** GET /api/stripe/admin/donations - Admin: all donations + totals */
  async adminDonations() {
    return get<ApiEnvelope<{
      donations: Array<{
        id: string;
        donor: string;
        email: string;
        amountMinor: number;
        currency: string;
        status: string;
        createdAt: string;
        paidAt?: string;
        stripePaymentIntentId?: string;
        userId: string | null;
      }>;
      totals: {
        allTimeMinor: number;
        thisMonthMinor: number;
        currency: string;
      };
    }>>('/stripe/admin/donations');
  },
};