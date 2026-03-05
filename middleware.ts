import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
    const token = request.cookies.get("auth_token");
    const { pathname } = request.nextUrl;

    // Define public routes that don't require authentication
    const publicRoutes = ["/login", "/signup"];
    const isPublicRoute = publicRoutes.includes(pathname);

    // If user is NOT logged in and tries to access a protected route (anything not public)
    if (!token && !isPublicRoute) {
        return NextResponse.redirect(new URL("/login", request.url));
    }

    // If user IS logged in and tries to access login/signup, redirect to dashboard
    if (token && isPublicRoute) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    // Role-based protection for HR routes
    const hrRoutes = ["/recruiter", "/jobs/new"];
    const isHrRoute = hrRoutes.some(route => pathname.startsWith(route));

    if (isHrRoute && token) {
        try {
            const user = JSON.parse(token.value);
            if (user.role !== "HR") {
                // Redirect non-HR users to dashboard
                return NextResponse.redirect(new URL("/dashboard", request.url));
            }
        } catch (e) {
            // Invalid token, force re-login
            const response = NextResponse.redirect(new URL("/login", request.url));
            response.cookies.delete("auth_token");
            return response;
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
