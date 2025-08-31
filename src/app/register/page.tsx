// src/app/register/page.tsx
"use client";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const { registerPatient, registerDoctor } = useAuth();
  const router = useRouter();
  const [role, setRole] = useState<"patient"|"doctor">("patient");
  const [form, setForm] = useState<any>({ email:"", password:"", name:"" });
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if(role==="patient") {
        await registerPatient(form);
      } else {
        await registerDoctor(form);
      }
      router.push("/dashboard");
    } catch(err:any) {
      setError(err.message);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-2xl font-bold mb-4">Register as {role}</h1>
      <div className="flex gap-4 mb-4">
        <button onClick={()=>setRole("patient")} className={`px-4 py-2 rounded ${role==="patient"?"bg-blue-600 text-white":"bg-gray-200"}`}>Patient</button>
        <button onClick={()=>setRole("doctor")} className={`px-4 py-2 rounded ${role==="doctor"?"bg-blue-600 text-white":"bg-gray-200"}`}>Doctor</button>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 w-80">
        <input placeholder="Name" onChange={(e)=>setForm({...form, name:e.target.value})} className="border p-2 rounded"/>
        <input type="email" placeholder="Email" onChange={(e)=>setForm({...form, email:e.target.value})} className="border p-2 rounded"/>
        <input type="password" placeholder="Password" onChange={(e)=>setForm({...form, password:e.target.value})} className="border p-2 rounded"/>
        <button type="submit" className="bg-blue-600 text-white py-2 rounded">Register</button>
      </form>
      {error && <p className="text-red-500 mt-2">{error}</p>}
    </div>
  );
}
