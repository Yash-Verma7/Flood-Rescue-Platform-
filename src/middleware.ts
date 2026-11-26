import { getToken } from "next-auth/jwt";
import { NextRequest, NextResponse } from "next/server";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  const isCitizenRoute =
    pathname.startsWith("/request/new") || pathname.startsWith("/my-requests");
  const isDashboardRoute = pathname.startsWith("/dashboard");
  const isAdminOnlyRoute = pathname.startsWith("/dashboard/users");

  if (isCitizenRoute) {
    if (!token) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  if (isDashboardRoute) {
    if (!token) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }

    const role = token.role as string | undefined;

    if (isAdminOnlyRoute && role !== "ADMIN") {
      if (role === "OPERATOR") {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
      return NextResponse.redirect(new URL("/my-requests", req.url));
    }

    if (role !== "OPERATOR" && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/my-requests", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/request/new", "/my-requests/:path*", "/dashboard/:path*"],
};
