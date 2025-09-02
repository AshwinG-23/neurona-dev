"use client";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase/client";
import { collection, getDocs } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, Calendar, FileText, MessageSquare, TrendingUp, Heart } from "lucide-react";
import Link from "next/link";

export default function PatientDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [hasReports, setHasReports] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.push("/login");
      return;
    }
    if (user.role !== "patient") {
      router.push("/dashboard/doctor");
      return;
    }

    const checkReports = async () => {
      try {
        const reportsRef = collection(db, "patients", user.uid, "reports");
        const snap = await getDocs(reportsRef);
        setHasReports(!snap.empty);
        setChecking(false);
      } catch (error) {
        console.error("Error checking reports:", error);
        setChecking(false);
      }
    };
    
    checkReports();
  }, [user, loading, router]);

  if (loading || checking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!user || user.role !== "patient") {
    return null; // Will redirect in useEffect
  }

  if (!hasReports) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center space-y-6">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
            <Brain className="h-10 w-10 text-emerald-600" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome to Neurona, {user.name}!</h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            To get started with your personalized mental health journey, we need to understand your current situation better.
          </p>
          <Button asChild size="lg" className="bg-emerald-600 hover:bg-emerald-700">
            <Link href="/dashboard/patient/survey">
              Take Your First Assessment
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Welcome back, {user.name}</h1>
        <p className="text-slate-600 mt-2">Here's your personalized mental health overview</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-emerald-600" />
              Progress Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-emerald-600">78</p>
            <p className="text-sm text-slate-600 mt-1">+12 from last week</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="h-5 w-5 text-blue-600" />
              Next Session
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold text-blue-600">Tomorrow</p>
            <p className="text-sm text-slate-600 mt-1">2:00 PM with Dr. Smith</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5 text-purple-600" />
              Reports
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-purple-600">5</p>
            <p className="text-sm text-slate-600 mt-1">Completed assessments</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Heart className="h-5 w-5 text-red-600" />
              Mood Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold text-red-600">Improving</p>
            <p className="text-sm text-slate-600 mt-1">Consistent positive trend</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div>
                  <p className="font-medium">Mood Assessment</p>
                  <p className="text-sm text-slate-600">Completed daily check-in</p>
                </div>
                <span className="text-xs text-slate-500">2 hours ago</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div>
                  <p className="font-medium">Therapy Session</p>
                  <p className="text-sm text-slate-600">Completed with Dr. Smith</p>
                </div>
                <span className="text-xs text-slate-500">1 day ago</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div>
                  <p className="font-medium">Journal Entry</p>
                  <p className="text-sm text-slate-600">Reflection on progress</p>
                </div>
                <span className="text-xs text-slate-500">3 days ago</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <Button className="w-full justify-start" variant="outline">
                <Brain className="mr-2 h-4 w-4" />
                Take Daily Assessment
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <MessageSquare className="mr-2 h-4 w-4" />
                Message Your Therapist
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <FileText className="mr-2 h-4 w-4" />
                View Progress Report
              </Button>
              <Button asChild className="w-full justify-start" variant="outline">
                <Link href="/dashboard/patient/chatbot">
                  <Brain className="mr-2 h-4 w-4" />
                  Chat with AI Assistant
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
