"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase/client";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  getIdToken,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

type Role = "patient" | "doctor";

interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: Role;
  age?: number;
  gender?: string;
  specialty?: string;
  degree?: string;
  yearsOfExperience?: number;
  verified?: boolean;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  registerPatient: (data: {
    name: string;
    email: string;
    password: string;
    age?: number;
    gender?: string;
  }) => Promise<void>;
  registerDoctor: (data: {
    name: string;
    email: string;
    password: string;
    specialty: string;
    degree: string;
    yearsOfExperience?: number;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);
export const useAuth = () => useContext(AuthContext)!;

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      // get Firestore profile from either users or doctors collection
      const uSnap = await getDoc(doc(db, "users", fbUser.uid));
      const dSnap = await getDoc(doc(db, "doctors", fbUser.uid));

      if (uSnap.exists()) {
        const data = uSnap.data();
        setUser({
          uid: fbUser.uid,
          email: fbUser.email!,
          name: data.name,
          role: "patient",
          age: data.age,
          gender: data.gender,
        });
      } else if (dSnap.exists()) {
        const data = dSnap.data();
        setUser({
          uid: fbUser.uid,
          email: fbUser.email!,
          name: data.name,
          role: "doctor",
          specialty: data.specialty,
          degree: data.degree,
          yearsOfExperience: data.yearsOfExperience,
          verified: data.verified,
        });
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const login = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email, password);

    // exchange for secure session cookie
    const idToken = await getIdToken(cred.user, true);
    await fetch("/api/sessionLogin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
  };

  const registerPatient = async ({ name, email, password, age, gender }: any) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await setDoc(doc(db, "users", cred.user.uid), {
      name,
      email,
      role: "patient",
      age,
      gender,
    });
    // create session cookie after registration
    const idToken = await getIdToken(cred.user, true);
    await fetch("/api/sessionLogin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
  };

  const registerDoctor = async ({ name, email, password, specialty, degree, yearsOfExperience }: any) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await setDoc(doc(db, "doctors", cred.user.uid), {
      name,
      email,
      role: "doctor",
      specialty,
      degree,
      yearsOfExperience,
      verified: false,
    });
    const idToken = await getIdToken(cred.user, true);
    await fetch("/api/sessionLogin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
  };

  const logout = async () => {
    await signOut(auth);
    await fetch("/api/sessionLogout", { method: "POST" });
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, registerPatient, registerDoctor, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};
