
import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from 'axios';

const API_BASE_URL = '/api';

// Raw Axios instance for token fetching — no interceptors,
// so we avoid the recursive interceptor problem entirely.
const rawApi = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  // 10-second timeout for token fetch requests
  timeout: 10000,
});

// Shared in-flight token promise: one fetch per request cycle, reset on finish.
let tokenPromise: Promise<string> | null = null;

function createApiClient(): AxiosInstance {
  const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    // 10-second timeout for token fetch requests
    timeout: 10000,
  });

  // Attach JWT Bearer token to every request.
  api.interceptors.request.use(
    async (
      config: InternalAxiosRequestConfig,
    ): Promise<InternalAxiosRequestConfig> => {
      try {
        // Fetch the JWT token from the backend using a separate Axios instance
        // (rawApi) that has no request interceptors. This avoids the recursive
        // token-retrieval problem: the interceptor on `api` must not call
        // api.get('/api/auth/token') because that goes through the same interceptor,
        // creating a circular dependency. rawApi.baseURL is also '/api', so
        // rawApi.get('/auth/token') resolves to /api/auth/token correctly.
        if (!tokenPromise) {
          const tokenFn: Promise<string> = rawApi.get('/auth/token').then(
            (response) => {
              // Extract the token from the response.
              // The backend returns the JWT string or an object with a token field.
              if (typeof response.data === 'string') {
                return response.data;
              }
              if (response.data && typeof response.data === 'object' && 'token' in response.data) {
                return (response.data as { token: string }).token;
              }
              // Fallback: try to coerce to string
              return String(response.data);
            },
          );
          tokenPromise = tokenFn
            .then((t: string) => {
              // Clean up after resolution so future requests can fetch fresh token
              tokenPromise = null;
              return t;
            })
            .catch((err) => {
              // Token fetch failed (e.g. no session for public visitors).
              // Clear the cache so future requests can retry, and proceed without
              // the Authorization header so public pages still load.
              tokenPromise = null;
              return '';
            });
        }
        const token = await tokenPromise;

        if (typeof token === 'string' && token.trim().length > 0) {
          config.headers.Authorization = `Bearer ${token}`;
        } else {
          // No valid token: proceed without Authorization header so public pages still load
          console.debug(
            'API client: token is invalid or empty, proceeding without auth header',
          );
        }
      } catch (err) {
        // Token fetch failed – clear cache so retry attempts can fire again.
        // Do NOT re-throw: allow the request to proceed without auth header
        // so public endpoints can still be accessed anonymously via
        // the backend's optionalAuthMiddleware.
        tokenPromise = null;
        return config;
      }

      return config;
    },
    (error) => {
      // If the interceptor itself fails before setting the header, still allow
      // the request through without an auth header for public pages.
      return Promise.reject(error);
    },
  );

  return api;
}

export const api = createApiClient();

/**
 * Generic GET request.
 */
export async function get<T>(
  endpoint: string,
  config?: AxiosRequestConfig,
): Promise<AxiosResponse<T>> {
  return api.get<T>(endpoint, config);
}

/**
 * Generic POST request.
 */
export async function post<T, D>(
  endpoint: string,
  data?: D,
  config?: AxiosRequestConfig,
): Promise<AxiosResponse<T>> {
  return api.post<T, AxiosResponse<T>, D>(
    endpoint,
    data,
    config,
  );
}

/**
 * Generic PUT request.
 */
export async function put<T, D>(
  endpoint: string,
  data?: D,
  config?: AxiosRequestConfig,
): Promise<AxiosResponse<T>> {
  return api.put<T, AxiosResponse<T>, D>(
    endpoint,
    data,
    config,
  );
}

/**
 * Generic DELETE request.
 */
export async function remove<T>(
  endpoint: string,
  config?: AxiosRequestConfig,
): Promise<AxiosResponse<T>> {
  return api.delete<T>(endpoint, config);
}

export interface ApiEnvelope<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

/**
 * Dashboard API response shapes, derived from the backend response structure
 * as consumed by the admin and volunteer dashboard pages.
 */
interface DonationRequest {
  _id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila?: string;
  bloodGroup: string;
  status: string;
  donationDate: string;
  donationTime?: string;
  createdAt: string;
}

interface DashboardUser {
  _id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  avatar?: string;
  createdAt?: string;
}

interface AllRequestsResponse {
  requests: DonationRequest[];
  users: DashboardUser[];
}

interface FundingStatsResponse {
  total: number;
  totalContributors: number;
  currency: string;
  transactions: number;
}

interface RecentDonor {
  id: string;
  displayName: string;
  amountMinor: number;
  currency: string;
  paidAt: string | null;
  message: string;
}

/**
 * Dashboard API endpoints.
 */
export const dashboard = {
  async donorSummary() {
    return get<ApiEnvelope>('/dashboard/donor-summary');
  },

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

    return get<ApiEnvelope<AllRequestsResponse>>(
      `/dashboard/all-requests${params.toString() ? '?' + params.toString() : ''}`,
    );
  },

  async fundingStats() {
    return get<ApiEnvelope<FundingStatsResponse>>('/funding/stats');
  },

  async overview() {
    return get<ApiEnvelope>('/dashboard/overview');
  },

  async deleteRequest(requestId: string) {
    return remove<{ success: boolean; message?: string }>(
      `/requests/${requestId}`,
    );
  },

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

  async updateUserStatus(
    userId: string,
    status: 'active' | 'blocked',
  ) {
    return api.patch<ApiEnvelope>(
      `/dashboard/users/${userId}/status`,
      { status },
    );
  },

  async updateUserRole(
    userId: string,
    role: 'volunteer' | 'admin',
  ) {
    return api.patch<ApiEnvelope>(
      `/dashboard/users/${userId}/role`,
      { role },
    );
  },

  async stats() {
    return get<ApiEnvelope>('/dashboard/stats');
  },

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

  async updateDonationRequestStatus(
    requestId: string,
    status: string,
  ) {
    return api.patch<ApiEnvelope>(
      `/dashboard/donation-requests/${requestId}/status`,
      { status },
    );
  },

  async updateDonationRequest(
    requestId: string,
    payload: Record<string, unknown>,
  ) {
    return api.patch<ApiEnvelope>(
      `/dashboard/donation-requests/${requestId}`,
      payload,
    );
  },

  async deleteDonationRequest(requestId: string) {
    return remove<ApiEnvelope>(
      `/dashboard/donation-requests/${requestId}`,
    );
  },

  async getRequest(requestId: string) {
    return get<ApiEnvelope>(`/requests/${requestId}`);
  },

  async updateOwnRequest(
    requestId: string,
    payload: Record<string, unknown>,
  ) {
    return api.patch<ApiEnvelope>(
      `/requests/${requestId}`,
      payload,
    );
  },

  async updateOwnRequestStatus(
    requestId: string,
    status: 'pending' | 'inprogress' | 'done' | 'canceled',
  ) {
    return api.patch<ApiEnvelope>(
      `/requests/${requestId}`,
      { status },
    );
  },
};

/**
 * Funding API endpoints.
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
  isAnonymous?: boolean;
};

type CheckoutResponse = {
  url: string;
  sessionId: string;
  donationId: string;
};

/**
 * Stripe donation API endpoints.
 */
export const stripe = {
  async checkout(payload: CheckoutPayload) {
    return post<ApiEnvelope<CheckoutResponse>, CheckoutPayload>(
      '/stripe/checkout',
      payload,
    );
  },

  /**
   * Verify donation without using cached responses.
   */
  async donation(sessionId: string) {
    return get<ApiEnvelope<{
      status: string;
      amountMinor: number;
      currency: string;
      name: string;
      email: string;
      createdAt: string;
      paidAt?: string;
    }>>(
      `/stripe/donation/${encodeURIComponent(sessionId)}`,
      {
        params: {
          _verification: Date.now(),
        },
        headers: {
          'Cache-Control': 'no-cache, no-store, max-age=0',
          Pragma: 'no-cache',
          Expires: '0',
        },
      },
    );
  },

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

  async recentDonors() {
    return get<ApiEnvelope<RecentDonor[]>>('/stripe/recent-donors');
  },
};
