"use client";
import { LogoutButton } from "./logout";
import { Brain, Sparkles, Zap, Target, Users, TrendingUp, ArrowRight, CheckCircle2, Crown, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import PaymentButton from "../features/payment/components/payment-button";
import { useHasActiveSubscription } from "@/features/payment/use-subscription";
import Link from "next/link";
import { useState } from "react"; // Added for potential error dismissal if needed

interface HomePageClientProps {
  userName: string;
  userEmail: string;
  userImage: string;
}

export default function HomePageClient({ userName, userEmail, userImage }: HomePageClientProps) {
  const { hasActiveSubscription, isLoading, error } = useHasActiveSubscription(); // Destructure error from ...rest for handling

  console.log('Subscription Status:', {
    hasActiveSubscription,
    isLoading,
    error
  });
 
  // Get user initials for avatar fallback
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };
  const features = [
    {
      icon: Brain,
      title: "AI-Powered Matching",
      description: "Advanced algorithms match candidates with perfect job opportunities in seconds"
    },
    {
      icon: Zap,
      title: "Instant Screening",
      description: "Automated resume screening saves hours of manual review time"
    },
    {
      icon: Target,
      title: "Precision Hiring",
      description: "Data-driven insights ensure you find the right talent every time"
    },
    {
      icon: Users,
      title: "Talent Pipeline",
      description: "Build and manage your candidate pool with intelligent recommendations"
    },
    {
      icon: TrendingUp,
      title: "Smart Analytics",
      description: "Real-time insights into your recruitment metrics and performance"
    },
  ];

  // Loading skeleton for premium elements
  const LoadingSkeleton = () => (
    <div className="animate-pulse rounded-full bg-slate-700 h-8 w-24"></div>
  );

  // Error fallback (treat as non-subscribed, but show a subtle alert)
  if (error) {
    console.error("Subscription fetch error:", error); // Log for debugging
    // Optionally, show a toast/banner here in a real app
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-purple-500/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-blue-500/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>
      {/* Header */}
      <header className="relative z-10 border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
                Hireflux
              </span>
            </div>
            {/* User Profile & Actions */}
            <div className="flex items-center gap-4">
              {/* Premium Badge/Button - Updated with loading skeleton and error fallback */}
              {isLoading ? (
                <LoadingSkeleton />
              ) : hasActiveSubscription ? (
                <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30">
                  <Crown className="w-4 h-4 text-yellow-400" />
                  <span className="text-sm font-semibold text-purple-300">Premium</span>
                </div>
              ) : error ? (
                <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-full bg-red-500/20 border border-red-500/30 text-sm text-red-300">
                  <AlertCircle className="w-4 h-4" />
                  <span>Sync Issue</span>
                </div>
              ) : (
                <Link href="#pricing">
                  <Button
                    variant="outline"
                    size="sm"
                    className="hidden sm:flex items-center gap-2 border-purple-500/50 hover:bg-purple-500/10 text-purple-300 hover:text-purple-200"
                  >
                    <Crown className="w-4 h-4" />
                    Get Premium
                  </Button>
                </Link>
              )}
              <div className="hidden md:flex flex-col items-end">
                <span className="text-sm font-medium text-white">{userName}</span>
                <span className="text-xs text-slate-400">{userEmail}</span>
              </div>
              <Avatar className="h-10 w-10 ring-2 ring-purple-500/20">
                <AvatarImage src={userImage} alt={userName} />
                <AvatarFallback className="bg-gradient-to-br from-purple-500 to-blue-500 text-white">
                  {getInitials(userName)}
                </AvatarFallback>
              </Avatar>
              <LogoutButton />
            </div>
          </div>
        </div>
      </header>
      {/* Main Content */}
      <main className="relative z-10 container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-16 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 mb-6">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-purple-300">Welcome to the Future of Hiring</span>
          </div>
         
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Revolutionize Your
            <span className="block bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
              Recruitment Process
            </span>
          </h1>
         
          <p className="text-xl text-slate-300 mb-8 leading-relaxed">
            Harness the power of artificial intelligence to find, screen, and hire
            top talent faster than ever before. Our AI-driven platform transforms
            recruitment from days to hours.
          </p>
          {/* Conditional CTA Buttons - Updated with loading skeleton and error fallback */}
          {isLoading ? (
            <LoadingSkeleton />
          ) : hasActiveSubscription ? (
            <Link href="/premium">
              <Button
                size="lg"
                className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-semibold px-8 py-6 text-lg rounded-full shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all"
              >
                Go to Your Dashboard
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          ) : error ? (
            <Button
              variant="outline"
              size="lg"
              className="border-red-500/50 hover:bg-red-500/10 text-red-300 hover:text-red-200 px-8 py-6 text-lg rounded-full"
            >
              <AlertCircle className="mr-2 w-5 h-5" />
              Retry Sync & Upgrade
            </Button>
          ) : (
            <PaymentButton />
          )}
        </div>
        {/* Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          {[
            { label: "Faster Hiring", value: "10x", icon: Zap },
            { label: "Success Rate", value: "95%", icon: Target },
            { label: "Time Saved", value: "80%", icon: TrendingUp }
          ].map((stat, idx) => (
            <Card key={idx} className="border-slate-800 bg-slate-900/50 backdrop-blur-xl">
              <CardContent className="p-6 text-center">
                <stat.icon className="w-8 h-8 text-purple-400 mx-auto mb-3" />
                <div className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400 mb-2">
                  {stat.value}
                </div>
                <div className="text-slate-400">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>
        {/* Features Grid */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-white text-center mb-12">
            Powerful AI Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <Card key={idx} className="border-slate-800 bg-slate-900/50 backdrop-blur-xl hover:border-purple-500/50 transition-all duration-300 group">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <feature.icon className="w-6 h-6 text-purple-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-slate-400">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        {/* Benefits Section */}
        <Card className="border-slate-800 bg-gradient-to-br from-purple-500/10 to-blue-500/10 backdrop-blur-xl">
          <CardContent className="p-8 md:p-12">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h2 className="text-3xl font-bold text-white mb-6">
                  Why Choose AI Recruitment?
                </h2>
                <div className="space-y-4">
                  {[
                    "Eliminate bias with objective AI analysis",
                    "Reduce time-to-hire by up to 75%",
                    "Access a global talent pool instantly",
                    "Improve candidate quality and retention",
                    "Scale your hiring without growing your team"
                  ].map((benefit, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-purple-400 mt-0.5 flex-shrink-0" />
                      <span className="text-slate-300">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="relative">
                <div className="aspect-square rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 backdrop-blur-xl border border-purple-500/20 flex items-center justify-center">
                  <Brain className="w-32 h-32 text-purple-400 opacity-50" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}