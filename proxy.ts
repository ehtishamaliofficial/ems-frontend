import { NextResponse, type NextRequest } from "next/server";

// Protected routes requiring authentication
const protectedRoutes = ["/dashboard", "/app"];

// Public routes accessible without auth
const publicOnlyRoutes = ["/"];

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const authToken = request.cookies.get("aura_access_token")?.value;

  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );
  const isPublicOnlyRoute = publicOnlyRoutes.some(
    (route) => pathname === route
  );

  // 1. Redirect unauthenticated users trying to access protected routes
  if (isProtectedRoute && !authToken) {
    const loginUrl = new URL("/", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Redirect authenticated users away from login page to dashboard
  if (isPublicOnlyRoute && authToken) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

// Config matcher to bypass static files, API routes, and favicon
export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
