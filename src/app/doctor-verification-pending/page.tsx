// src/app/doctor-verification-pending/page.tsx
"use client";
import { useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { motion } from "framer-motion";
import { Clock, Shield, CheckCircle, AlertCircle, Brain, LogOut } from "lucide-react";
import Link from "next/link";

export default function DoctorVerificationPendingPage() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();

  // Redirect if not a doctor or if already verified
  useEffect(() => {
    if (!loading && (!user || user.role !== "doctor")) {
      router.push("/login");
    } else if (!loading && user && user.role === "doctor" && user.verified && user.registrationStatus === "completed") {
      router.push("/dashboard/doctor");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
            <CardContent className="text-center py-12">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">Loading</h2>
              <p className="text-slate-600">Please wait...</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!user || user.role !== "doctor") {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo and Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Brain className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Welcome, Dr. {user.name}</h1>
          <p className="text-slate-600">Your account is being verified</p>
        </motion.div>

        {/* Verification Status Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center space-y-4">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto">
                <Clock className="w-8 h-8 text-amber-600" />
              </div>
              <CardTitle className="text-2xl">Verification in Progress</CardTitle>
              <CardDescription>
                Your doctor account is currently under review by our admin team.
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Current Status */}
              <Alert className="border-amber-200 bg-amber-50">
                <Shield className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-800">
                  <strong>Status:</strong> {user.registrationStatus === "pending" ? "Pending Admin Verification" : "Under Review"}
                </AlertDescription>
              </Alert>

              {/* Account Information */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">Account Information</h3>
                <div className="bg-slate-50 rounded-lg p-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600">Name:</span>
                    <span className="text-sm font-medium text-slate-900">{user.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600">Email:</span>
                    <span className="text-sm font-medium text-slate-900">{user.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600">Specialty:</span>
                    <span className="text-sm font-medium text-slate-900">{user.specialty}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-600">Degree:</span>
                    <span className="text-sm font-medium text-slate-900">{user.degree}</span>
                  </div>
                  {user.yearsOfExperience && (
                    <div className="flex justify-between">
                      <span className="text-sm text-slate-600">Experience:</span>
                      <span className="text-sm font-medium text-slate-900">{user.yearsOfExperience} years</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Verification Process */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-slate-900">Verification Process</h3>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                    <div>
                      <p className="text-sm font-medium text-slate-900">Account Created</p>
                      <p className="text-xs text-slate-500">Your doctor account has been successfully created</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                    <div>
                      <p className="text-sm font-medium text-slate-900">Email Verified</p>
                      <p className="text-xs text-slate-500">Your email address has been confirmed</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-5 h-5 bg-amber-100 rounded-full flex items-center justify-center">
                      <Clock className="w-3 h-3 text-amber-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900">Admin Review</p>
                      <p className="text-xs text-slate-500">Our team is verifying your credentials (24-48 hours)</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="w-5 h-5 bg-slate-200 rounded-full flex items-center justify-center">
                      <CheckCircle className="w-3 h-3 text-slate-400" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-400">Dashboard Access</p>
                      <p className="text-xs text-slate-400">Available after verification is complete</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Next Steps */}
              <Alert className="border-blue-200 bg-blue-50">
                <AlertCircle className="h-4 w-4 text-blue-600" />
                <AlertDescription className="text-blue-800">
                  <strong>What's next?</strong> You'll receive an email notification once your account is verified. This process typically takes 24-48 hours during business days.
                </AlertDescription>
              </Alert>

              {/* Actions */}
              <div className="space-y-3">
                <Button
                  onClick={logout}
                  variant="outline"
                  className="w-full h-11 border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-300"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </Button>
              </div>

              {/* Help Section */}
              <div className="text-center pt-4 border-t border-slate-200">
                <p className="text-sm text-slate-600">
                  Need help? Contact our support team at{" "}
                  <a href="mailto:support@neurona.com" className="text-emerald-600 hover:text-emerald-700 underline">
                    support@neurona.com
                  </a>
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}