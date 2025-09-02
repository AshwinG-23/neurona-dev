"use client"

import type React from "react"

import { useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Brain, Heart, Users, Shield, ArrowRight, Award, Stethoscope } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { motion, useInView, useAnimation } from "framer-motion"
import { useAuth } from "@/context/AuthContext"
import { useRouter } from "next/navigation"

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 60 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
}

const fadeInLeft = {
  hidden: { opacity: 0, x: -60 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.8, ease: "easeOut" },
  },
}

const fadeInRight = {
  hidden: { opacity: 0, x: 60 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.8, ease: "easeOut" },
  },
}

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.1,
    },
  },
}

const scaleIn = {
  hidden: { opacity: 0, scale: 0.8 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.6, ease: "easeOut" },
  },
}

// Animated section component
function AnimatedSection({
  children,
  className = "",
  animation = fadeInUp,
}: {
  children: React.ReactNode
  className?: string
  animation?: any
}) {
  const controls = useAnimation()
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: "-100px" })

  useEffect(() => {
    if (inView) {
      controls.start("visible")
    }
  }, [controls, inView])

  return (
    <motion.div ref={ref} animate={controls} initial="hidden" variants={animation} className={className}>
      {children}
    </motion.div>
  )
}

export default function HomePage() {
  const { user } = useAuth()
  const router = useRouter()

  const handleBookSession = () => {
    if (user) {
      // If user is logged in, redirect to their appropriate dashboard
      if (user.role === "patient") {
        router.push("/dashboard/patient")
      } else if (user.role === "doctor") {
        router.push("/dashboard/doctor")
      }
    } else {
      // If user is not logged in, redirect to login
      router.push("/login")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Hero Section */}
      <section className="relative px-4 py-20 md:py-32 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Hero Text - Animate from left */}
            <motion.div className="space-y-8" initial="hidden" animate="visible" variants={staggerContainer}>
              <motion.div className="space-y-4" variants={fadeInLeft}>
                <motion.h1
                  className="text-4xl md:text-6xl font-bold text-slate-900 leading-tight"
                  variants={fadeInLeft}
                >
                  Where Psychiatry Meets{" "}
                  <motion.span className="text-emerald-600" variants={scaleIn}>
                    Personalized Therapy
                  </motion.span>
                </motion.h1>
                <motion.p className="text-xl text-slate-600 leading-relaxed" variants={fadeInLeft}>
                  Neurona combines AI-driven insights with human expertise to deliver personalized mental health care
                  that adapts to your unique journey.
                </motion.p>
              </motion.div>

              <motion.div className="flex flex-col sm:flex-row gap-4" variants={fadeInLeft}>
                <Button
                  onClick={handleBookSession}
                  size="lg"
                  className="bg-emerald-600 hover:bg-emerald-700 transform hover:scale-105 transition-all duration-300"
                >
                  Book a Session
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="hover:scale-105 transition-all duration-300 bg-transparent"
                >
                  <Link href="/wellness-centre">Explore Wellness Centre</Link>
                </Button>
              </motion.div>

              <motion.div variants={fadeInLeft}>
                <Button
                  asChild
                  variant="ghost"
                  className="text-blue-600 hover:text-blue-700 hover:scale-105 transition-all duration-300"
                >
                  <Link href="/stress-check">
                    <Brain className="mr-2 h-4 w-4" />
                    Talk to AI
                  </Link>
                </Button>
              </motion.div>
            </motion.div>

            {/* Hero Image - Animate from right */}
            <motion.div className="relative" initial="hidden" animate="visible" variants={fadeInRight}>
              <motion.div
                className="relative bg-gradient-to-br from-blue-100 to-emerald-100 rounded-3xl p-8"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3 }}
              >
                <Image
                  src="/placeholder.svg?height=400&width=500&text=AI+and+therapist+collaboration"
                  alt="AI and therapist collaboration"
                  width={500}
                  height={400}
                  className="rounded-2xl"
                />
              </motion.div>

              {/* Floating elements */}
              <motion.div
                className="absolute -top-4 -right-4 w-20 h-20 bg-emerald-500 rounded-full opacity-20"
                animate={{
                  y: [0, -10, 0],
                  rotate: [0, 180, 360],
                }}
                transition={{
                  duration: 6,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                }}
              />
              <motion.div
                className="absolute -bottom-6 -left-6 w-16 h-16 bg-blue-500 rounded-full opacity-20"
                animate={{
                  y: [0, 10, 0],
                  rotate: [360, 180, 0],
                }}
                transition={{
                  duration: 8,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                }}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <AnimatedSection className="px-4 py-16 bg-white">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <motion.h2 className="text-3xl md:text-4xl font-bold text-slate-900" variants={fadeInUp}>
            Our Mission
          </motion.h2>
          <motion.p className="text-lg text-slate-600 leading-relaxed" variants={fadeInUp}>
            At Neurona, we believe mental health care should be as unique as you are. By combining cutting-edge AI
            technology with compassionate human therapists, we create personalized treatment plans that evolve with your
            progress.
          </motion.p>
        </div>
      </AnimatedSection>

      {/* Why Choose Neurona */}
      <AnimatedSection className="px-4 py-16 bg-slate-50" animation={staggerContainer}>
        <div className="max-w-6xl mx-auto">
          <motion.h2 className="text-3xl md:text-4xl font-bold text-center text-slate-900 mb-12" variants={fadeInUp}>
            Why Choose Neurona?
          </motion.h2>

          <motion.div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8" variants={staggerContainer}>
            <motion.div variants={scaleIn}>
              <Card className="border-0 shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-105 group">
                <CardContent className="p-6 text-center space-y-4">
                  <motion.div
                    className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto group-hover:bg-blue-200 transition-colors duration-300"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                  >
                    <Brain className="h-6 w-6 text-blue-600" />
                  </motion.div>
                  <h3 className="font-semibold text-slate-900">AI-Powered Insights</h3>
                  <p className="text-sm text-slate-600">
                    Advanced AI analyzes your patterns to provide personalized recommendations
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={scaleIn}>
              <Card className="border-0 shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-105 group">
                <CardContent className="p-6 text-center space-y-4">
                  <motion.div
                    className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto group-hover:bg-emerald-200 transition-colors duration-300"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                  >
                    <Heart className="h-6 w-6 text-emerald-600" />
                  </motion.div>
                  <h3 className="font-semibold text-slate-900">Human Connection</h3>
                  <p className="text-sm text-slate-600">
                    Licensed therapists and psychiatrists provide expert care and support
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={scaleIn}>
              <Card className="border-0 shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-105 group">
                <CardContent className="p-6 text-center space-y-4">
                  <motion.div
                    className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto group-hover:bg-purple-200 transition-colors duration-300"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                  >
                    <Users className="h-6 w-6 text-purple-600" />
                  </motion.div>
                  <h3 className="font-semibold text-slate-900">Community Support</h3>
                  <p className="text-sm text-slate-600">
                    Connect with others on similar journeys in safe, anonymous spaces
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={scaleIn}>
              <Card className="border-0 shadow-sm hover:shadow-xl transition-all duration-300 hover:scale-105 group">
                <CardContent className="p-6 text-center space-y-4">
                  <motion.div
                    className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto group-hover:bg-amber-200 transition-colors duration-300"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                  >
                    <Shield className="h-6 w-6 text-amber-600" />
                  </motion.div>
                  <h3 className="font-semibold text-slate-900">Privacy First</h3>
                  <p className="text-sm text-slate-600">
                    Your data is encrypted and secure, with full control over your privacy
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </div>
      </AnimatedSection>

      {/* Expert-Crafted Therapy Tools Section */}
      <AnimatedSection className="px-4 py-20 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Content - Animate from left */}
            <motion.div className="space-y-8" variants={fadeInLeft}>
              <div className="space-y-6">
                <motion.div className="flex items-center gap-3" variants={fadeInLeft}>
                  <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
                    <Award className="h-6 w-6 text-indigo-600" />
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold text-slate-900">Expert-Crafted Therapy Tools</h2>
                </motion.div>

                <motion.p className="text-xl text-slate-600 leading-relaxed" variants={fadeInLeft}>
                  Unlike many wellness apps with generic features, Neurona offers tools that are carefully researched
                  and created by licensed psychiatrists and therapists.
                </motion.p>

                <motion.p className="text-lg text-slate-700 leading-relaxed" variants={fadeInLeft}>
                  Each element—whether it's guided journaling, sound therapy, or CBT-based modules—is grounded in
                  clinical evidence to support real mental health outcomes, not just temporary relief.
                </motion.p>
              </div>

              <motion.div className="grid gap-4" variants={staggerContainer}>
                <motion.div
                  className="flex items-center gap-4 p-4 bg-indigo-50 rounded-xl"
                  variants={scaleIn}
                  whileHover={{ scale: 1.02 }}
                >
                  <Stethoscope className="h-6 w-6 text-indigo-600 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-slate-900">Clinically Validated</h4>
                    <p className="text-sm text-slate-600">Every tool is backed by peer-reviewed research</p>
                  </div>
                </motion.div>

                <motion.div
                  className="flex items-center gap-4 p-4 bg-emerald-50 rounded-xl"
                  variants={scaleIn}
                  whileHover={{ scale: 1.02 }}
                >
                  <Brain className="h-6 w-6 text-emerald-600 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-slate-900">Therapist-Designed</h4>
                    <p className="text-sm text-slate-600">Created by licensed mental health professionals</p>
                  </div>
                </motion.div>

                <motion.div
                  className="flex items-center gap-4 p-4 bg-blue-50 rounded-xl"
                  variants={scaleIn}
                  whileHover={{ scale: 1.02 }}
                >
                  <Heart className="h-6 w-6 text-blue-600" />
                  <div>
                    <h4 className="font-semibold text-slate-900">Evidence-Based</h4>
                    <p className="text-sm text-slate-600">Proven techniques for lasting mental health improvement</p>
                  </div>
                </motion.div>
              </motion.div>

              <motion.div variants={fadeInLeft}>
                <Button
                  asChild
                  size="lg"
                  className="bg-indigo-600 hover:bg-indigo-700 transform hover:scale-105 transition-all duration-300"
                >
                  <Link href="/wellness-centre">
                    Explore Our Tools
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </motion.div>
            </motion.div>

            {/* Image - Animate from right */}
            <motion.div className="relative" variants={fadeInRight}>
              <motion.div
                className="relative bg-gradient-to-br from-indigo-100 to-purple-100 rounded-3xl p-8"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3 }}
              >
                <Image
                  src="/placeholder.svg?height=500&width=600&text=Expert+therapists+creating+tools"
                  alt="Expert therapists creating evidence-based tools"
                  width={600}
                  height={500}
                  className="rounded-2xl"
                />
              </motion.div>

              {/* Floating badges */}
              <motion.div
                className="absolute -top-6 -left-6 bg-white rounded-full p-4 shadow-lg"
                animate={{
                  y: [0, -8, 0],
                  rotate: [0, 5, 0],
                }}
                transition={{
                  duration: 4,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                }}
              >
                <Award className="h-8 w-8 text-indigo-600" />
              </motion.div>

              <motion.div
                className="absolute -bottom-4 -right-4 bg-white rounded-full p-3 shadow-lg"
                animate={{
                  y: [0, 8, 0],
                  rotate: [0, -5, 0],
                }}
                transition={{
                  duration: 5,
                  repeat: Number.POSITIVE_INFINITY,
                  ease: "easeInOut",
                }}
              >
                <Stethoscope className="h-6 w-6 text-emerald-600" />
              </motion.div>
            </motion.div>
          </div>
        </div>
      </AnimatedSection>

      {/* CTA Section */}
      <AnimatedSection className="px-4 py-20 bg-gradient-to-r from-emerald-600 to-blue-600">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <motion.h2 className="text-3xl md:text-4xl font-bold text-white" variants={fadeInUp}>
            Ready to Start Your Journey?
          </motion.h2>
          <motion.p className="text-xl text-emerald-100" variants={fadeInUp}>
            Take the first step towards better mental health with personalized care.
          </motion.p>
          <motion.div className="flex flex-col sm:flex-row gap-4 justify-center" variants={staggerContainer}>
            <motion.div variants={scaleIn}>
              <Button
                onClick={handleBookSession}
                size="lg"
                variant="secondary"
                className="transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                Book Your First Session
              </Button>
            </motion.div>
            <motion.div variants={scaleIn}>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-emerald-600 bg-transparent transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                <Link href="/how-it-works">Learn How It Works</Link>
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </AnimatedSection>
    </div>
  )
}
