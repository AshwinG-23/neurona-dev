"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase/client";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  getIdToken,
  sendEmailVerification,
  User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

type Role = "patient" | "doctor";
type RegistrationStatus = "pending" | "verified" | "completed";

interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: Role;
  age?: number;
  gender?: string;
  specialty?: string;
  degree?: string;
  phoneNumber?: string;
  yearsOfExperience?: number;
  verified?: boolean;
  emailVerified: boolean;
  registrationStatus: RegistrationStatus;
  createdAt: Date;
  updatedAt: Date;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  pendingUser: {
    uid: string;
    email: string;
    role: Role;
    data: any;
  } | null;
  login: (email: string, password: string) => Promise<void>;
  registerPatient: (data: {
    name: string;
    email: string;
    password: string;
    age?: number;
    gender?: string;
  }) => Promise<{ success: boolean; message: string }>;
  registerDoctor: (data: {
    name: string;
    email: string;
    password: string;
    phoneNumber: string;
    specialty: string;
    degree: string;
    yearsOfExperience?: number;
  }) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  checkEmailVerification: () => Promise<boolean>;
  completeRegistration: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);
export const useAuth = () => useContext(AuthContext)!;

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [pendingUser, setPendingUser] = useState<{
    uid: string;
    email: string;
    role: Role;
    data: any;
  } | null>(null);

  // Helper function to clean up localStorage
  const cleanupPendingRegistration = (uid?: string) => {
    if (uid) {
      localStorage.removeItem(`pending_registration_${uid}`);
    } else {
      // Clean up all pending registrations
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('pending_registration_')) {
          localStorage.removeItem(key);
        }
      });
    }
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setLoading(true);
      
      if (!fbUser) {
        setUser(null);
        setPendingUser(null);
        setLoading(false);
        return;
      }

      try {
        // Check if user is email verified
        if (!fbUser.emailVerified) {
          // User exists but email not verified - check if we have pending registration data
          const pendingData = localStorage.getItem(`pending_registration_${fbUser.uid}`);
          if (pendingData) {
            try {
              const parsed = JSON.parse(pendingData);
              setPendingUser({
                uid: fbUser.uid,
                email: fbUser.email!,
                role: parsed.role,
                data: parsed.data,
              });
            } catch (error) {
              console.error("Error parsing pending registration data:", error);
              cleanupPendingRegistration(fbUser.uid);
            }
          }
          setUser(null);
          setLoading(false);
          return;
        }

        // User is email verified - check Firestore for profile
        const userDoc = await getDoc(doc(db, "users", fbUser.uid));
        const doctorDoc = await getDoc(doc(db, "doctors", fbUser.uid));

        if (userDoc.exists()) {
          const data = userDoc.data();
          const userProfile: UserProfile = {
            uid: fbUser.uid,
            email: fbUser.email!,
            name: data.name,
            role: "patient",
            age: data.age,
            gender: data.gender,
            emailVerified: fbUser.emailVerified,
            registrationStatus: data.registrationStatus || "completed",
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate() || new Date(),
          };
          setUser(userProfile);
          setPendingUser(null);
          cleanupPendingRegistration(fbUser.uid);
        } else if (doctorDoc.exists()) {
          const data = doctorDoc.data();
          const userProfile: UserProfile = {
            uid: fbUser.uid,
            email: fbUser.email!,
            name: data.name,
            role: "doctor",
            specialty: data.specialty,
            degree: data.degree,
            phoneNumber: data.phoneNumber,
            yearsOfExperience: data.yearsOfExperience,
            verified: data.verified,
            emailVerified: fbUser.emailVerified,
            registrationStatus: data.registrationStatus || "completed",
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate() || new Date(),
          };
          setUser(userProfile);
          setPendingUser(null);
          cleanupPendingRegistration(fbUser.uid);
        } else {
          // User has verified email but no Firestore profile
          // Check if we have pending registration data to complete
          const pendingData = localStorage.getItem(`pending_registration_${fbUser.uid}`);
          if (pendingData) {
            try {
              const parsed = JSON.parse(pendingData);
              setPendingUser({
                uid: fbUser.uid,
                email: fbUser.email!,
                role: parsed.role,
                data: parsed.data,
              });
            } catch (error) {
              console.error("Error parsing pending registration data:", error);
              cleanupPendingRegistration(fbUser.uid);
            }
          }
          setUser(null);
        }
      } catch (error) {
        console.error("Error fetching user profile:", error);
        setUser(null);
        setPendingUser(null);
      }
      
      setLoading(false);
    });

    return () => unsub();
  }, []);

  // Note: Redirect logic should be handled by individual pages/components
  // to avoid unwanted redirects when users are on appropriate pages

  const login = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    
    // Check if email is verified
    if (!cred.user.emailVerified) {
      await signOut(auth); // Sign out unverified user
      throw new Error("Please verify your email before logging in. Check your inbox for a verification link.");
    }

    // Create secure session cookie
    const idToken = await getIdToken(cred.user, true);
    await fetch("/api/sessionLogin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
  };

  const registerPatient = async ({ name, email, password, age, gender }: any) => {
    try {
      // Clean up any existing pending registrations first
      cleanupPendingRegistration();

      // Create user account
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      
      // Send email verification
      await sendEmailVerification(cred.user);
      
      // Store pending registration data
      const pendingData = {
        role: "patient" as Role,
        data: { name, email, age, gender },
        timestamp: Date.now(),
      };
      localStorage.setItem(`pending_registration_${cred.user.uid}`, JSON.stringify(pendingData));
      
      // Don't sign out - keep user signed in for verification process
      
      return {
        success: true,
        message: "Registration initiated! Please verify your email to complete the process.",
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message,
      };
    }
  };

  const registerDoctor = async ({ name, email, password, phoneNumber, specialty, degree, yearsOfExperience }: any) => {
    try {
      // Clean up any existing pending registrations first
      cleanupPendingRegistration();

      // Create user account
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      
      // Send email verification
      await sendEmailVerification(cred.user);
      
      // Store pending registration data
      const pendingData = {
        role: "doctor" as Role,
        data: { name, email, phoneNumber, specialty, degree, yearsOfExperience },
        timestamp: Date.now(),
      };
      localStorage.setItem(`pending_registration_${cred.user.uid}`, JSON.stringify(pendingData));
      
      // Don't sign out - keep user signed in for verification process
      
      return {
        success: true,
        message: "Registration initiated! Please verify your email to complete the process.",
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message,
      };
    }
  };

  const resendVerificationEmail = async () => {
    if (!auth.currentUser) {
      throw new Error("No user logged in");
    }
    await sendEmailVerification(auth.currentUser);
  };

  const checkEmailVerification = async (): Promise<boolean> => {
    if (!auth.currentUser) {
      return false;
    }
    
    // Reload user to get latest email verification status
    await auth.currentUser.reload();
    return auth.currentUser.emailVerified;
  };

  const completeRegistration = async () => {
    if (!pendingUser || !auth.currentUser) {
      throw new Error("No pending registration found");
    }

    // Ensure email is verified before completing
    const isEmailVerified = await checkEmailVerification();
    if (!isEmailVerified) {
      throw new Error("Email must be verified before completing registration");
    }

    const now = new Date();
    
    try {
      if (pendingUser.role === "patient") {
        const userData = {
          name: pendingUser.data.name,
          email: pendingUser.data.email,
          role: "patient",
          age: pendingUser.data.age,
          gender: pendingUser.data.gender,
          emailVerified: true,
          registrationStatus: "completed",
          createdAt: now,
          updatedAt: now,
        };

        await setDoc(doc(db, "users", pendingUser.uid), userData);
        
        // Update local user state immediately
        const newUser: UserProfile = {
          uid: pendingUser.uid,
          email: pendingUser.data.email,
          name: pendingUser.data.name,
          role: "patient",
          age: pendingUser.data.age,
          gender: pendingUser.data.gender,
          emailVerified: true,
          registrationStatus: "completed",
          createdAt: now,
          updatedAt: now,
        };
        setUser(newUser);
        
      } else if (pendingUser.role === "doctor") {
        const doctorData = {
          name: pendingUser.data.name,
          email: pendingUser.data.email,
          role: "doctor",
          phoneNumber: pendingUser.data.phoneNumber,
          specialty: pendingUser.data.specialty,
          degree: pendingUser.data.degree,
          yearsOfExperience: pendingUser.data.yearsOfExperience,
          verified: false, // Requires admin verification
          emailVerified: true,
          registrationStatus: "pending", // Pending admin verification
          createdAt: now,
          updatedAt: now,
        };

        await setDoc(doc(db, "doctors", pendingUser.uid), doctorData);
        
        // Update local user state immediately
        const newUser: UserProfile = {
          uid: pendingUser.uid,
          email: pendingUser.data.email,
          name: pendingUser.data.name,
          role: "doctor",
          specialty: pendingUser.data.specialty,
          degree: pendingUser.data.degree,
          phoneNumber: pendingUser.data.phoneNumber,
          yearsOfExperience: pendingUser.data.yearsOfExperience,
          verified: false,
          emailVerified: true,
          registrationStatus: "pending",
          createdAt: now,
          updatedAt: now,
        };
        setUser(newUser);
      }

      // Create session cookie after successful registration
      const idToken = await getIdToken(auth.currentUser, true);
      await fetch("/api/sessionLogin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      // Clear pending registration data and state
      cleanupPendingRegistration(pendingUser.uid);
      setPendingUser(null);

    } catch (error) {
      console.error("Error completing registration:", error);
      throw new Error("Failed to complete registration. Please try again.");
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      await fetch("/api/sessionLogout", { method: "POST" });
    } catch (error) {
      console.error("Error during logout:", error);
    } finally {
      setUser(null);
      setPendingUser(null);
      cleanupPendingRegistration(); // Clean up any pending registrations
    }
  };

  return (
    <AuthContext.Provider
      value={{ 
        user, 
        loading, 
        pendingUser,
        login, 
        registerPatient, 
        registerDoctor, 
        logout,
        resendVerificationEmail,
        checkEmailVerification,
        completeRegistration,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};