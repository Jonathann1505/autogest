import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  // Better Auth guarda la sesión en la cookie 'better-auth.session_token' por defecto
  const sessionToken = request.cookies.get("better-auth.session_token")?.value;
  const isAuthPage = request.nextUrl.pathname.startsWith("/login") || request.nextUrl.pathname.startsWith("/registro");
  const isProtectedPage = ["/dashboard", "/vehiculos", "/mantenimiento", "/alertas", "/calendario", "/reportes", "/admin"].some(p => request.nextUrl.pathname.startsWith(p));

  // Si no hay token y es una página protegida, redirigir al login
  if (!sessionToken && isProtectedPage) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Si hay token y está en login o registro, redirigir al dashboard
  if (sessionToken && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/vehiculos/:path*",
    "/mantenimiento/:path*",
    "/alertas/:path*",
    "/calendario/:path*",
    "/reportes/:path*",
    "/admin/:path*",
    "/login",
    "/registro"
  ]
};
