"use client";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleDashboardClick = () => {
    if (user?.role === "patient") {
      router.push("/dashboard/patient");
    } else if (user?.role === "doctor") {
      router.push("/dashboard/doctor");
    }
  };

  return (
    <nav className="w-full bg-white shadow-sm px-6 py-3 flex justify-between items-center">
      <Link href="/" className="font-bold text-xl text-emerald-600">Neurona</Link>
      <div className="flex gap-4">
        {!user ? (
          <Button asChild>
            <Link href="/login">Login</Link>
          </Button>
        ) : (
          <>
            <Button
              onClick={handleDashboardClick}
              variant="outline"
            >
              Dashboard
            </Button>
            <Button onClick={logout} variant="destructive">Logout</Button>
          </>
        )}
        {/* Debug link for development */}
        <Button asChild variant="ghost" size="sm">
          <Link href="/debug">Debug</Link>
        </Button>
      </div>
    </nav>
  );
}
