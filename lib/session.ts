import { cookies } from "next/headers";

export const AUTH_COOKIE_NAME = "aura_access_token";
export const REFRESH_COOKIE_NAME = "aura_refresh_token";

export interface SessionData {
  accessToken: string;
  refreshToken?: string;
  user?: {
    employeeId: string;
  };
}

/**
 * Creates HttpOnly session cookies for production grade security.
 */
export async function createAuthSession(accessToken: string, refreshToken?: string): Promise<void> {
  const cookieStore = await cookies();
  const maxAge = 7 * 24 * 60 * 60; // 7 days in seconds

  cookieStore.set(AUTH_COOKIE_NAME, accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });

  if (refreshToken) {
    cookieStore.set(REFRESH_COOKIE_NAME, refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60, // 30 days
    });
  }
}

/**
 * Retrieves the current session token from server cookies.
 */
export async function getAuthSession(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_COOKIE_NAME)?.value;
}

/**
 * Destroys session cookies on logout.
 */
export async function destroyAuthSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
  cookieStore.delete(REFRESH_COOKIE_NAME);
}
