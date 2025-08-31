"use client";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase/client";
import { collection, getDocs } from "firebase/firestore";

export default function PatientDashboard() {
  const { user } = useAuth();
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!user) return;
    const checkReports = async () => {
      const reportsRef = collection(db, "patients", user.uid, "reports");
      const snap = await getDocs(reportsRef);
      if (snap.empty) {
        router.replace("/dashboard/patient/survey");
      }
      setChecking(false);
    };
    checkReports();
  }, [user]);

  if (checking) return <p>Loading...</p>;
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Welcome back, {user?.name}</h1>
      <p className="mt-2">You can view your reports and therapy plan here.</p>
    </div>
  );
}
