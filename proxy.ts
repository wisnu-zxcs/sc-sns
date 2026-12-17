import { NextResponse, type NextRequest } from "next/server";
import { getAuth, isAuthConfigured } from "@/lib/auth/server";

/**
 * First line of defence: finishes the Google sign-in and refreshes the session.
 * The real authorisation check is requireOwner() in each page and action.
 */
export default function proxy(request: NextRequest) {
  if (!isAuthConfigured()) {
    return NextResponse.redirect(new URL("/sign-in?error=not_configured", request.url));
  }
  return getAuth().middleware({ loginUrl: "/sign-in" })(request);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/learn/:path*",
    "/curriculum/:path*",
    "/review/:path*",
    "/exams/:path*",
    "/ssw/:path*",
    "/progress/:path*",
    "/settings/:path*",
    "/admin/:path*",
  ],
};
