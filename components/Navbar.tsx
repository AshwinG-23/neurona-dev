"use client";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="w-full bg-white shadow-sm px-6 py-3 flex justify-between">
      <Link href="/" className="font-bold text-xl">Neurona</Link>
      <div className="flex gap-4">
        {!user ? (
          <Button asChild><Link href="/login">Login</Link></Button>
        ) : (
          <>
            <Button asChild variant="outline"><Link href="/dashboard">Dashboard</Link></Button>
            <Button onClick={logout}>Logout</Button>
          </>
        )}
      </div>
    </nav>
  );
}
