// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { adminAuth } from "@/lib/firebase/admin"; // Firebase Admin SDK wrapper

export async function middleware(req: NextRequest) {
  const sessionCookie = req.cookies.get("__session")?.value;

  const url = req.nextUrl.clone();
  const isDashboard = url.pathname.startsWith("/dashboard");

  if (!isDashboard) {
    // Public routes (landing, login, register, etc.)
    return NextResponse.next();
  }

  if (!sessionCookie) {
    // No cookie → redirect to login
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  try {
    // Verify session cookie with Firebase Admin
    await adminAuth.verifySessionCookie(sessionCookie, true);
    return NextResponse.next();
  } catch (err) {
    // Invalid/expired cookie → redirect to login
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
}

// Tell Next.js which paths use this middleware
export const config = {
  matcher: ["/dashboard/:path*"],
};
