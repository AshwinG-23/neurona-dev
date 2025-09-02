// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { adminAuth } from "@/lib/firebase/admin"; // Firebase Admin SDK wrapper
import { getFirestore } from "firebase-admin/firestore";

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
    const decodedClaims = await adminAuth.verifySessionCookie(sessionCookie, true);
    const uid = decodedClaims.uid;

    // Check if user is email verified
    if (!decodedClaims.email_verified) {
      // User is not email verified - redirect to email verification page
      url.pathname = "/email-verification";
      return NextResponse.redirect(url);
    }

    // Get user role from Firestore
    const db = getFirestore();
    
    // Check both collections for user role
    const userDoc = await db.collection("users").doc(uid).get();
    const doctorDoc = await db.collection("doctors").doc(uid).get();

    let userRole: string | null = null;
    let registrationStatus: string | null = null;
    
    if (userDoc.exists) {
      userRole = "patient";
      registrationStatus = userDoc.data()?.registrationStatus || "pending";
    } else if (doctorDoc.exists) {
      userRole = "doctor";
      registrationStatus = doctorDoc.data()?.registrationStatus || "pending";
    }

    if (!userRole) {
      // User exists in auth but not in Firestore - redirect to email verification
      url.pathname = "/email-verification";
      return NextResponse.redirect(url);
    }

    // Check if user has completed registration
    if (registrationStatus !== "completed") {
      // User hasn't completed registration - redirect to email verification
      url.pathname = "/email-verification";
      return NextResponse.redirect(url);
    }

    // Check if user is trying to access the correct dashboard
    const requestedPath = url.pathname;
    
    if (requestedPath === "/dashboard" || requestedPath === "/dashboard/") {
      // Redirect to role-specific dashboard
      if (userRole === "patient") {
        url.pathname = "/dashboard/patient";
        return NextResponse.redirect(url);
      } else if (userRole === "doctor") {
        url.pathname = "/dashboard/doctor";
        return NextResponse.redirect(url);
      }
    }

    // Check role-based access
    if (requestedPath.startsWith("/dashboard/patient") && userRole !== "patient") {
      // Doctor trying to access patient dashboard - redirect to their dashboard
      url.pathname = "/dashboard/doctor";
      return NextResponse.redirect(url);
    }

    if (requestedPath.startsWith("/dashboard/doctor") && userRole !== "doctor") {
      // Patient trying to access doctor dashboard - redirect to their dashboard
      url.pathname = "/dashboard/patient";
      return NextResponse.redirect(url);
    }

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
