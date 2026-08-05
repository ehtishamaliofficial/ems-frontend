"use client";

import { useEffect, useRef } from "react";

/**
 * Global Fetch Interceptor — catches 401 Unauthorized responses from ANY
 * fetch() call (including raw fetch used outside the ApiClient) and
 * redirects to the login page after clearing server-side session cookies.
 *
 * Mounted once in the root layout. Uses a debounce flag to prevent
 * multiple concurrent 401s from racing each other.
 */
export function ApiInterceptor() {
  const isRedirecting = useRef(false);

  useEffect(() => {
    // Only run in the browser
    if (typeof window === "undefined") return;

    const originalFetch = window.fetch.bind(window);

    window.fetch = async (...args: Parameters<typeof fetch>) => {
      const response = await originalFetch(...args);

      // Intercept 401 Unauthorized
      if (response.status === 401 && !isRedirecting.current) {
        // Check if this is an auth endpoint itself (avoid infinite loop)
        const url = typeof args[0] === "string" ? args[0] : args[0] instanceof Request ? args[0].url : "";
        const isAuthRoute = url.includes("/api/v1/auth/login") || url.includes("/api/v1/auth/logout");

        if (!isAuthRoute) {
          isRedirecting.current = true;
          console.warn("[ApiInterceptor] 401 Unauthorized detected. Clearing session and redirecting to login...");

          try {
            // Clear server-side HttpOnly session cookies
            await originalFetch("/api/v1/auth/logout", { method: "POST" });
          } catch {
            // Ignore logout errors — we're redirecting anyway
          }

          window.location.href = "/?session=expired";
        }
      }

      return response;
    };

    // Cleanup: restore original fetch on unmount
    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  // This component renders nothing — it's a side-effect-only provider
  return null;
}

export default ApiInterceptor;
