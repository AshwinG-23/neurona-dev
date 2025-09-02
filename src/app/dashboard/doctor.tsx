"use client";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Users, Calendar, FileText, MessageSquare, Shield, AlertCircle, CheckCircle, Clock, Brain } from "lucide-react";
import { motion } from "framer-motion";

export default function DoctorDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    if (user.role !== "doctor") {
      router.push("/dashboard/patient");
      return;
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!user || user.role !== "doctor") {
    return null; // Will redirect in useEffect
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold text-slate-900">Doctor Dashboard</h1>
              <p className="text-slate-600 mt-2">Welcome back, Dr. {user.name}</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge 
                variant={user.verified ? "default" : "secondary"}
                className={`px-3 py-1 text-sm font-medium ${
                  user.verified 
                    ? "bg-emerald-100 text-emerald-800 border-emerald-200" 
                    : "bg-amber-100 text-amber-800 border-amber-200"
                }`}
              >
                {user.verified ? (
                  <>
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Verified
                  </>
                ) : (
                  <>
                    <Clock className="w-4 h-4 mr-1" />
                    Pending Verification
                  </>
                )}
              </Badge>
            </div>
          </div>

          {/* Verification Status Alert */}
          {!user.verified && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.2 }}
            >
              <Alert className="border-amber-200 bg-amber-50 border-l-4 border-l-amber-400">
                <AlertCircle className="h-5 w-5 text-amber-600" />
                <AlertDescription className="text-amber-800">
                  <strong>Account Verification Required:</strong> Your account is currently pending admin verification. 
                  This process typically takes 24-48 hours. You'll be able to access all features once verified.
                </AlertDescription>
              </Alert>
            </motion.div>
          )}
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <Card className="hover:shadow-lg transition-all duration-300 border-0 shadow-sm bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Users className="h-5 w-5 text-blue-600" />
                Active Patients
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-blue-600">12</p>
              <p className="text-sm text-slate-600 mt-1">Currently under care</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all duration-300 border-0 shadow-sm bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Calendar className="h-5 w-5 text-emerald-600" />
                Today's Sessions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-emerald-600">3</p>
              <p className="text-sm text-slate-600 mt-1">Scheduled appointments</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all duration-300 border-0 shadow-sm bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="h-5 w-5 text-purple-600" />
                Reports to Review
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-purple-600">7</p>
              <p className="text-sm text-slate-600 mt-1">Pending review</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-all duration-300 border-0 shadow-sm bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Brain className="h-5 w-5 text-indigo-600" />
                AI Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-indigo-600">24</p>
              <p className="text-sm text-slate-600 mt-1">Generated this week</p>
            </CardContent>
          </Card>
        </motion.div>

        {/* Main Content Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="grid lg:grid-cols-2 gap-6"
        >
          {/* Recent Patient Activity */}
          <Card className="border-0 shadow-sm bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                Recent Patient Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-medium">Sarah Johnson</p>
                    <p className="text-sm text-slate-600">Completed mood assessment</p>
                  </div>
                  <span className="text-xs text-slate-500">2 hours ago</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-medium">Mike Chen</p>
                    <p className="text-sm text-slate-600">Scheduled follow-up session</p>
                  </div>
                  <span className="text-xs text-slate-500">1 day ago</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-medium">Emma Davis</p>
                    <p className="text-sm text-slate-600">Submitted journal entry</p>
                  </div>
                  <span className="text-xs text-slate-500">3 days ago</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="border-0 shadow-sm bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-emerald-600" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  disabled={!user.verified}
                >
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Send Patient Message
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  disabled={!user.verified}
                >
                  <FileText className="mr-2 h-4 w-4" />
                  Review Patient Report
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  disabled={!user.verified}
                >
                  <Calendar className="mr-2 h-4 w-4" />
                  Schedule Session
                </Button>
                <Button 
                  className="w-full justify-start" 
                  variant="outline"
                  disabled={!user.verified}
                >
                  <Brain className="mr-2 h-4 w-4" />
                  View AI Insights
                </Button>
              </div>
              
              {!user.verified && (
                <div className="mt-4 p-3 bg-slate-50 rounded-lg">
                  <p className="text-sm text-slate-600 text-center">
                    Actions will be available after account verification
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Additional Info for Unverified Doctors */}
        {!user.verified && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-8"
          >
            <Card className="border-0 shadow-sm bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-amber-800">
                  <Clock className="h-5 w-5" />
                  What Happens Next?
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="text-center p-4">
                    <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-amber-600 font-bold">1</span>
                    </div>
                    <h4 className="font-semibold text-slate-900 mb-2">Review Process</h4>
                    <p className="text-sm text-slate-600">Our team will review your credentials and experience</p>
                  </div>
                  <div className="text-center p-4">
                    <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-amber-600 font-bold">2</span>
                    </div>
                    <h4 className="font-semibold text-slate-900 mb-2">Verification</h4>
                    <p className="text-sm text-slate-600">We'll verify your medical license and qualifications</p>
                  </div>
                  <div className="text-center p-4">
                    <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-amber-600 font-bold">3</span>
                    </div>
                    <h4 className="font-semibold text-slate-900 mb-2">Access Granted</h4>
                    <p className="text-sm text-slate-600">Full access to patient management and AI tools</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
}
