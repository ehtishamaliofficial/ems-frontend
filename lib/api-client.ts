/**
 * Production-Grade API Client for AURA EMS
 * Centralized API client supporting configurable headers, custom interceptors,
 * 401 Unauthorized auto-logout redirection, error handling, and type-safe HTTP methods.
 */

export interface ApiClientOptions extends RequestInit {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean>;
}

export interface ApiResponse<T = unknown> {
  data: T;
  message: string;
  statusCode: number;
  success: boolean;
  timestamp: string;
}

class ApiClient {
  private baseUrl: string;
  private defaultHeaders: Record<string, string>;

  constructor(baseUrl = "/api/v1") {
    this.baseUrl = baseUrl;
    this.defaultHeaders = {
      "Content-Type": "application/json",
      Accept: "application/json",
      "X-Client-App": "AURA-EMS-Web",
    };
  }

  /**
   * Set custom global header (e.g., Auth token, Tenant ID, Language)
   */
  public setHeader(key: string, value: string): void {
    this.defaultHeaders[key] = value;
  }

  /**
   * Remove a global header
   */
  public removeHeader(key: string): void {
    delete this.defaultHeaders[key];
  }

  /**
   * Helper method to build query strings
   */
  private buildUrl(endpoint: string, params?: Record<string, string | number | boolean>): string {
    const url = new URL(
      endpoint.startsWith("http") ? endpoint : `${this.baseUrl}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`,
      typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"
    );

    if (params) {
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          url.searchParams.append(key, String(val));
        }
      });
    }

    return url.pathname + url.search;
  }

  /**
   * Centralized HTTP Fetch Interceptor with 401 Auto-Logout Handling
   */
  public async request<T = unknown>(endpoint: string, options: ApiClientOptions = {}): Promise<ApiResponse<T>> {
    const { params, headers, ...customConfig } = options;

    const requestUrl = this.buildUrl(endpoint, params);
    const combinedHeaders = {
      ...this.defaultHeaders,
      ...headers,
    };

    const config: RequestInit = {
      method: "GET",
      headers: combinedHeaders,
      ...customConfig,
    };

    try {
      const response = await fetch(requestUrl, config);

      // HTTP 401 Interceptor: Session Expired / Unauthorized -> Trigger Auto Logout & Redirect
      if (response.status === 401) {
        console.warn("[ApiClient] 401 Unauthorized detected. Clearing session and redirecting...");
        if (typeof window !== "undefined") {
          try {
            await fetch("/api/v1/auth/logout", { method: "POST" });
          } catch {
            // Ignore logout errors — we're redirecting anyway
          }
          window.location.href = "/?session=expired";
        }
        // Throw immediately to prevent callers from processing the response
        throw new Error("Session expired. Redirecting to login.");
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP Error ${response.status}`);
      }

      return data as ApiResponse<T>;
    } catch (error) {
      console.error(`[ApiClient Error] ${config.method} ${endpoint}:`, error);
      throw error;
    }
  }

  // Type-safe HTTP Methods
  public async get<T = unknown>(endpoint: string, options?: ApiClientOptions): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: "GET" });
  }

  public async post<T = unknown>(endpoint: string, body?: unknown, options?: ApiClientOptions): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: "POST",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  public async put<T = unknown>(endpoint: string, body?: unknown, options?: ApiClientOptions): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...options,
      method: "PUT",
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  public async delete<T = unknown>(endpoint: string, options?: ApiClientOptions): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: "DELETE" });
  }
}

// Export singleton instance for app-wide reuse
export const apiClient = new ApiClient();
export default apiClient;
