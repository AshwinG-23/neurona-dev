"use client";
import { useAuth } from "@/context/AuthContext";

export default function DoctorDashboard() {
  const { user } = useAuth();
  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold">Doctor Dashboard</h1>
      {!user?.verified && <p className="bg-yellow-100 p-2 mt-2">Pending Admin Verification</p>}
      <div className="mt-4">
        <p>Your patients list will appear here.</p>
      </div>
    </div>
  );
}
