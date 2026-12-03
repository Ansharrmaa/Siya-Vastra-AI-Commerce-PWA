import { ApiError, CsrfResponse } from '@/types/auth';

const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080';
const BASE_URL = RAW_BASE_URL.trim().replace(/\/+$/, '').replace(/\/api\/v1$/i, '');
const AUTH_TOKEN_KEY = 'sv_auth_token';

class ApiClient {
  private csrfToken: string | null = null;
  private csrfHeaderName: string = 'X-XSRF-TOKEN';
  private csrfPromise: Promise<string | null> | null = null;
  private csrfChecked: boolean = false;

  public getBaseUrl(): string {
    return BASE_URL;
  }

  public setAuthToken(token?: string | null): void {
    if (typeof window === 'undefined') return;
    try {
      if (token && token.trim()) {
        window.sessionStorage.setItem(AUTH_TOKEN_KEY, token.trim());
      } else {
        window.sessionStorage.removeItem(AUTH_TOKEN_KEY);
      }
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }

  public getAuthToken(): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return window.sessionStorage.getItem(AUTH_TOKEN_KEY);
    } catch {
      return null;
    }
  }

  public clearAuthToken(): void {
    this.setAuthToken(null);
  }

  public getAuthHeaders(): Record<string, string> {
    const token = this.getAuthToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  private getCsrfFromCookie(): string | null {
    if (typeof document === 'undefined') return null;
    const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/);
    return match ? decodeURIComponent(match[1]) : null;
  }

  public async getCsrfToken(forceRefresh = false): Promise<string | null> {
    if (!forceRefresh) {
      const fromCookie = this.getCsrfFromCookie();
      if (fromCookie) {
        this.csrfToken = fromCookie;
        this.csrfChecked = true;
        return this.csrfToken;
      }
      if (this.csrfToken) {
        return this.csrfToken;
      }
      if (this.csrfChecked) {
        return null;
      }
    }

    if (this.csrfPromise && !forceRefresh) {
      return this.csrfPromise;
    }

    this.csrfPromise = (async () => {
      try {
        const response = await fetch(`${BASE_URL}/api/v1/auth/csrf`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Accept': 'application/json',
          },
        });

        this.csrfChecked = true;
        if (response.ok) {
          const data: CsrfResponse = await response.json();
          this.csrfToken = data.token || null;
          if (data.headerName) {
            this.csrfHeaderName = data.headerName;
          }
          return this.csrfToken;
        }
      } catch (err) {
        console.warn('Failed to initialize CSRF token:', err);
      } finally {
        this.csrfPromise = null;
      }
      return null;
    })();

    return this.csrfPromise;
  }

  public async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    const method = (options.method || 'GET').toUpperCase();
    const isMutating = ['POST', 'PUT', 'DELETE', 'PATCH'].includes(method);

    const headers: Record<string, string> = {
      'Accept': 'application/json',
      ...this.getAuthHeaders(),
      ...(options.headers as Record<string, string>),
    };

    if (options.body && typeof options.body === 'string') {
      headers['Content-Type'] = 'application/json';
    }

    // Attach CSRF header on mutating requests
    if (isMutating) {
      const token = await this.getCsrfToken();
      if (token) {
        headers[this.csrfHeaderName] = token;
      }
    }

    let response: Response;
    try {
      response = await fetch(url, {
        ...options,
        headers,
        credentials: 'include',
      });
    } catch (networkError) {
      throw {
        status: 0,
        message: 'Unable to connect to the server. Please check your internet connection.',
      } as ApiError;
    }

    // If CSRF token expired/invalid (403), retry once with fresh CSRF token
    if (response.status === 403 && isMutating) {
      const freshToken = await this.getCsrfToken(true);
      if (freshToken) {
        headers[this.csrfHeaderName] = freshToken;
        try {
          response = await fetch(url, {
            ...options,
            headers,
            credentials: 'include',
          });
        } catch {
          // Fall through to error handling
        }
      }
    }

    if (!response.ok) {
      if (response.status === 401) {
        this.clearAuthToken();
      }
      let errorData: Partial<ApiError> = {};
      try {
        errorData = await response.json();
      } catch {
        // If response is not JSON
      }

      const apiError: ApiError = {
        status: response.status,
        error: errorData.error || response.statusText,
        message: errorData.message || 'An unexpected error occurred. Please try again.',
        fieldErrors: errorData.fieldErrors,
        path: errorData.path,
        errorCode: errorData.errorCode,
        retryable: errorData.retryable,
        suggestedAction: errorData.suggestedAction,
        orderNumber: errorData.orderNumber,
        remainingRetries: errorData.remainingRetries,
      };

      throw apiError;
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return {} as T;
    }

    try {
      return (await response.json()) as T;
    } catch {
      return {} as T;
    }
  }

  public get<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  public post<T>(endpoint: string, body?: unknown, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  public delete<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();
