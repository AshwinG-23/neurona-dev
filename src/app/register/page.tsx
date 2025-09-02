// src/app/register/page.tsx
"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion, AnimatePresence } from "framer-motion";
import { 
  User, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  Phone, 
  GraduationCap, 
  Stethoscope, 
  Calendar,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Brain,
  RefreshCw,
  Clock
} from "lucide-react";
import Link from "next/link";

export default function RegisterPage() {
  const { registerPatient, registerDoctor, checkEmailVerification, completeRegistration } = useAuth();
  const router = useRouter();
  const [role, setRole] = useState<"patient" | "doctor">("patient");
  const [step, setStep] = useState<"form" | "verification" | "completing">("form");
  const [loading, setLoading] = useState(false);
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // Form state
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    age: "",
    gender: "",
    phoneNumber: "",
    specialty: "",
    degree: "",
    yearsOfExperience: "",
  });

  // Form validation
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Email verification state
  const [verificationCheckInterval, setVerificationCheckInterval] = useState<NodeJS.Timeout | null>(null);
  const [verificationAttempts, setVerificationAttempts] = useState(0);
  const [lastVerificationCheck, setLastVerificationCheck] = useState<Date | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (verificationCheckInterval) {
        clearInterval(verificationCheckInterval);
      }
    };
  }, [verificationCheckInterval]);

  // Auto-check email verification every 3 seconds when in verification step
  useEffect(() => {
    if (step === "verification") {
      const interval = setInterval(async () => {
        try {
          const isVerified = await checkEmailVerification();
          setLastVerificationCheck(new Date());
          setVerificationAttempts(prev => prev + 1);
          
          if (isVerified) {
            clearInterval(interval);
            setStep("completing");
            await handleCompleteRegistration();
          }
        } catch (error) {
          console.error("Error checking email verification:", error);
        }
      }, 3000);

      setVerificationCheckInterval(interval);
      
      return () => clearInterval(interval);
    }
  }, [step, checkEmailVerification]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Basic required fields
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) newErrors.email = "Email is invalid";
    
    if (!form.password) newErrors.password = "Password is required";
    else if (form.password.length < 6) newErrors.password = "Password must be at least 6 characters";
    
    if (!form.confirmPassword) newErrors.confirmPassword = "Please confirm your password";
    else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    // Role-specific validation
    if (role === "patient") {
      if (form.age && (parseInt(form.age) < 1 || parseInt(form.age) > 120)) {
        newErrors.age = "Age must be between 1 and 120";
      }
    }

    if (role === "doctor") {
      if (!form.phoneNumber.trim()) newErrors.phoneNumber = "Phone number is required";
      if (!form.specialty.trim()) newErrors.specialty = "Specialty is required";
      if (!form.degree.trim()) newErrors.degree = "Degree is required";
      if (form.yearsOfExperience && (parseInt(form.yearsOfExperience) < 0 || parseInt(form.yearsOfExperience) > 50)) {
        newErrors.yearsOfExperience = "Years of experience must be between 0 and 50";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    if (!validateForm()) return;

    setLoading(true);

    try {
      let result;
      
      if (role === "patient") {
        result = await registerPatient({
          name: form.name,
          email: form.email,
          password: form.password,
          age: form.age ? parseInt(form.age) : undefined,
          gender: form.gender || undefined,
        });
      } else {
        result = await registerDoctor({
          name: form.name,
          email: form.email,
          password: form.password,
          phoneNumber: form.phoneNumber,
          specialty: form.specialty,
          degree: form.degree,
          yearsOfExperience: form.yearsOfExperience ? parseInt(form.yearsOfExperience) : undefined,
        });
      }

      if (result.success) {
        setSuccess(result.message);
        setStep("verification");
      } else {
        setError(result.message);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteRegistration = async () => {
    try {
      setVerificationLoading(true);
      await completeRegistration();
      
      // Clear any remaining localStorage items related to registration
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('pending_registration_')) {
          localStorage.removeItem(key);
        }
      });
      
      setSuccess("Registration completed successfully! Redirecting to dashboard...");
      
      // Small delay to show success message
      setTimeout(() => {
        // The AuthContext will handle redirect based on role
      }, 1500);
      
    } catch (err: any) {
      setError(err.message);
      setStep("verification"); // Go back to verification step
    } finally {
      setVerificationLoading(false);
    }
  };

  const handleManualVerificationCheck = async () => {
    setVerificationLoading(true);
    try {
      const isVerified = await checkEmailVerification();
      setLastVerificationCheck(new Date());
      setVerificationAttempts(prev => prev + 1);
      
      if (isVerified) {
        setStep("completing");
        await handleCompleteRegistration();
      } else {
        setError("Email not yet verified. Please check your inbox and click the verification link.");
        setTimeout(() => setError(""), 3000);
      }
    } catch (error) {
      setError("Failed to check email verification. Please try again.");
      setTimeout(() => setError(""), 3000);
    } finally {
      setVerificationLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const isFormValid = () => {
    // Check basic required fields
    if (!form.name.trim() || !form.email.trim() || !form.password || !form.confirmPassword) {
      return false;
    }
    
    // Check password match
    if (form.password !== form.confirmPassword) {
      return false;
    }
    
    // Check password length
    if (form.password.length < 6) {
      return false;
    }
    
    // Check email format
    if (!/\S+@\S+\.\S+/.test(form.email)) {
      return false;
    }
    
    // Check role-specific required fields
    if (role === "doctor") {
      if (!form.phoneNumber.trim() || !form.specialty.trim() || !form.degree.trim()) {
        return false;
      }
    }
    
    return true;
  };

  const handleBackToForm = () => {
    if (verificationCheckInterval) {
      clearInterval(verificationCheckInterval);
    }
    setStep("form");
    setError("");
    setSuccess("");
    setVerificationAttempts(0);
    setLastVerificationCheck(null);
  };

  if (step === "completing") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
              <CardContent className="text-center py-12">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  {verificationLoading ? (
                    <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin" />
                  ) : (
                    <CheckCircle className="w-8 h-8 text-emerald-600" />
                  )}
                </div>
                <h2 className="text-xl font-semibold text-slate-900 mb-2">
                  {verificationLoading ? "Completing Registration" : "Registration Complete!"}
                </h2>
                <p className="text-slate-600">
                  {verificationLoading 
                    ? "Please wait while we complete your registration..." 
                    : success || "Your account has been created successfully!"
                  }
                </p>
                {error && (
                  <Alert variant="destructive" className="mt-4 border-red-200 bg-red-50">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-red-700">{error}</AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  if (step === "verification") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
              <CardHeader className="text-center space-y-4">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                  <Mail className="w-8 h-8 text-blue-600" />
                </div>
                <CardTitle className="text-2xl">Verify Your Email</CardTitle>
                <CardDescription>
                  We've sent a verification link to <strong>{form.email}</strong>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert className="border-blue-200 bg-blue-50">
                  <Clock className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-blue-800">
                    {success || "Please check your email and click the verification link to complete your registration."}
                  </AlertDescription>
                </Alert>

                {/* Auto-checking indicator */}
                <div className="text-center text-sm text-slate-600">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Auto-checking verification status...</span>
                  </div>
                  {lastVerificationCheck && (
                    <p className="text-xs">
                      Last checked: {lastVerificationCheck.toLocaleTimeString()}
                      {verificationAttempts > 0 && ` (${verificationAttempts} checks)`}
                    </p>
                  )}
                </div>
                
                {error && (
                  <Alert variant="destructive" className="border-red-200 bg-red-50">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-red-700">{error}</AlertDescription>
                  </Alert>
                )}
                
                <div className="space-y-3">
                  <Button
                    onClick={handleManualVerificationCheck}
                    disabled={verificationLoading}
                    className="w-full h-11 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
                  >
                    {verificationLoading ? (
                      <div className="flex items-center space-x-2">
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Checking...</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="w-4 h-4" />
                        <span>I've Verified My Email</span>
                      </div>
                    )}
                  </Button>

                  <Button
                    onClick={handleBackToForm}
                    variant="outline"
                    className="w-full h-11 border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all duration-300"
                  >
                    Back to Registration Form
                  </Button>
                </div>

                <div className="text-center text-sm text-slate-600">
                  <p>Didn't receive the email? Check your spam folder or try registering again with a different email address.</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-emerald-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Logo and Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
              <Brain className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Join Neurona</h1>
          <p className="text-slate-600">Create your account and start your mental health journey</p>
        </motion.div>

        {/* Registration Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm">
            <CardHeader className="space-y-4">
              <CardTitle className="text-xl text-center">Create Account</CardTitle>
              
              {/* Role Selection */}
              <div className="flex gap-2 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setRole("patient")}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                    role === "patient"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <User className="w-4 h-4 inline mr-2" />
                  Patient
                </button>
                <button
                  type="button"
                  onClick={() => setRole("doctor")}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                    role === "doctor"
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Stethoscope className="w-4 h-4 inline mr-2" />
                  Doctor
                </button>
              </div>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Information */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-medium text-slate-700">
                      Full Name *
                    </Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                      <Input
                        id="name"
                        placeholder="Enter your full name"
                        value={form.name}
                        onChange={(e) => handleInputChange("name", e.target.value)}
                        className={`pl-10 h-11 ${errors.name ? "border-red-300 focus:border-red-500 focus:ring-red-500" : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-500"}`}
                        required
                      />
                    </div>
                    {errors.name && <p className="text-sm text-red-600">{errors.name}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-medium text-slate-700">
                      Email Address *
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter your email"
                        value={form.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        className={`pl-10 h-11 ${errors.email ? "border-red-300 focus:border-red-500 focus:ring-red-500" : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-500"}`}
                        required
                      />
                    </div>
                    {errors.email && <p className="text-sm text-red-600">{errors.email}</p>}
                  </div>
                </div>

                {/* Password Fields */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-medium text-slate-700">
                      Password *
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                      <Input
                        id="password"
                        type="password"
                        placeholder="Create a password"
                        value={form.password}
                        onChange={(e) => handleInputChange("password", e.target.value)}
                        className={`pl-10 pr-10 h-11 ${errors.password ? "border-red-300 focus:border-red-500 focus:ring-red-500" : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-500"}`}
                        required
                      />
                    </div>
                    {errors.password && <p className="text-sm text-red-600">{errors.password}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-sm font-medium text-slate-700">
                      Confirm Password *
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                      <Input
                        id="confirmPassword"
                        type="password"
                        placeholder="Confirm your password"
                        value={form.confirmPassword}
                        onChange={(e) => handleInputChange("confirmPassword", e.target.value)}
                        className={`pl-10 h-11 ${errors.confirmPassword ? "border-red-300 focus:border-red-500 focus:ring-red-500" : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-500"}`}
                        required
                      />
                    </div>
                    {errors.confirmPassword && <p className="text-sm text-red-600">{errors.confirmPassword}</p>}
                  </div>
                </div>

                {/* Role-specific Fields */}
                <AnimatePresence mode="wait">
                  {role === "patient" ? (
                    <motion.div
                      key="patient-fields"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="grid md:grid-cols-2 gap-4"
                    >
                      <div className="space-y-2">
                        <Label htmlFor="age" className="text-sm font-medium text-slate-700">
                          Age
                        </Label>
                        <Input
                          id="age"
                          type="number"
                          placeholder="Enter your age"
                          value={form.age}
                          onChange={(e) => handleInputChange("age", e.target.value)}
                          className="h-11 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500"
                        />
                        {errors.age && <p className="text-sm text-red-600">{errors.age}</p>}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="gender" className="text-sm font-medium text-slate-700">
                          Gender
                        </Label>
                        <Select value={form.gender} onValueChange={(value) => handleInputChange("gender", value)}>
                          <SelectTrigger className="h-11 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500">
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="male">Male</SelectItem>
                            <SelectItem value="female">Female</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                            <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="doctor-fields"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-4"
                    >
                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="phoneNumber" className="text-sm font-medium text-slate-700">
                            Phone Number *
                          </Label>
                          <div className="relative">
                            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                            <Input
                              id="phoneNumber"
                              type="tel"
                              placeholder="Enter your phone number"
                              value={form.phoneNumber}
                              onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
                              className={`pl-10 h-11 ${errors.phoneNumber ? "border-red-300 focus:border-red-500 focus:ring-red-500" : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-500"}`}
                              required
                            />
                          </div>
                          {errors.phoneNumber && <p className="text-sm text-red-600">{errors.phoneNumber}</p>}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="specialty" className="text-sm font-medium text-slate-700">
                            Specialty *
                          </Label>
                          <div className="relative">
                            <Stethoscope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                            <Input
                              id="specialty"
                              placeholder="e.g., Psychiatry, Psychology"
                              value={form.specialty}
                              onChange={(e) => handleInputChange("specialty", e.target.value)}
                              className={`pl-10 h-11 ${errors.specialty ? "border-red-300 focus:border-red-500 focus:ring-red-500" : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-500"}`}
                              required
                            />
                          </div>
                          {errors.specialty && <p className="text-sm text-red-600">{errors.specialty}</p>}
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="degree" className="text-sm font-medium text-slate-700">
                            Degree *
                          </Label>
                          <div className="relative">
                            <GraduationCap className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                            <Input
                              id="degree"
                              placeholder="e.g., MD, PhD, PsyD"
                              value={form.degree}
                              onChange={(e) => handleInputChange("degree", e.target.value)}
                              className={`pl-10 h-11 ${errors.degree ? "border-red-300 focus:border-red-500 focus:ring-red-500" : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-500"}`}
                              required
                            />
                          </div>
                          {errors.degree && <p className="text-sm text-red-600">{errors.degree}</p>}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="yearsOfExperience" className="text-sm font-medium text-slate-700">
                            Years of Experience
                          </Label>
                          <Input
                            id="yearsOfExperience"
                            type="number"
                            placeholder="Enter years of experience"
                            value={form.yearsOfExperience}
                            onChange={(e) => handleInputChange("yearsOfExperience", e.target.value)}
                            className="h-11 border-slate-200 focus:border-emerald-500 focus:ring-emerald-500"
                          />
                          {errors.yearsOfExperience && <p className="text-sm text-red-600">{errors.yearsOfExperience}</p>}
                        </div>
                      </div>

                      {/* Doctor Verification Notice */}
                      <Alert className="border-amber-200 bg-amber-50">
                        <AlertCircle className="h-4 w-4 text-amber-600" />
                        <AlertDescription className="text-amber-800">
                          <strong>Important:</strong> After email verification, your account will require admin verification before you can access the doctor dashboard. This process typically takes 24-48 hours.
                        </AlertDescription>
                      </Alert>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Error Display */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Alert variant="destructive" className="border-red-200 bg-red-50">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription className="text-red-700">{error}</AlertDescription>
                    </Alert>
                  </motion.div>
                )}

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={loading || !isFormValid()}
                  className="w-full h-11 bg-gradient-to-r from-emerald-600 to-blue-600 hover:from-emerald-700 hover:to-blue-700 text-white font-medium shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Creating Account...</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <span>Create Account</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  )}
                </Button>

                {/* Terms and Login Link */}
                <div className="text-center space-y-4">
                  <p className="text-xs text-slate-500">
                    By creating an account, you agree to our{" "}
                    <Link href="/terms" className="text-emerald-600 hover:text-emerald-700 underline">
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy" className="text-emerald-600 hover:text-emerald-700 underline">
                      Privacy Policy
                    </Link>
                  </p>

                  <div className="border-t border-slate-200 pt-4">
                    <p className="text-sm text-slate-600">
                      Already have an account?{" "}
                      <Link href="/login" className="text-emerald-600 hover:text-emerald-700 font-medium">
                        Sign in here
                      </Link>
                    </p>
                  </div>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}