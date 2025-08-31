"use client";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardIndex() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.push("/login");
    else if (user.role === "patient") router.push("/dashboard/patient");
    else router.push("/dashboard/doctor");
  }, [user, loading]);

  return <p className="p-6">Loading...</p>;
}
