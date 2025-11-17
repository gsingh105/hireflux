// src/app/premium/dashboard-client.tsx
"use client";

import { useHasActiveSubscription } from "@/features/payment/use-subscription";
import { LogoutButton } from "../logout";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useEffect } from "react";
import { 
  Brain,
  Briefcase, 
  Users, 
  TrendingUp, 
  Calendar,
  Search,
  Bell,
  Settings,
  Crown,
  Sparkles
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function DashboardClient({ session }: { session: any }) {
  const { hasActiveSubscription, isLoading } = useHasActiveSubscription();
  const router = useRouter();

  // Check subscription and redirect if not active
  useEffect(() => {
    if (!isLoading && !hasActiveSubscription) {
      toast.error("You're not subscribed with the premium");
      router.push("/");
    }
  }, [hasActiveSubscription, isLoading, router]);

  // Show loading while checking subscription
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 flex items-center justify-center">
        <div className="text-white">Loading subscription status...</div>
      </div>
    );
  }

  // Don't render if no subscription (will redirect)
  if (!hasActiveSubscription) {
    return null;
  }

  // Get user initials for avatar fallback
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const userName = session?.user?.name || session?.user?.email || "User";
  const userEmail = session?.user?.email || "";
  const userImage = session?.user?.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userEmail}`;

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

            {/* User Profile & Premium Badge */}
            <div className="flex items-center gap-4">
              {/* Premium Badge */}
              <div className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-purple-500/30">
                <Crown className="w-4 h-4 text-yellow-400" />
                <span className="text-sm font-semibold text-purple-300">Premium</span>
              </div>

              <button className="p-2 hover:bg-slate-800 rounded-full transition-colors">
                <Bell className="w-5 h-5 text-slate-400" />
              </button>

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

      <main className="relative z-10 container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 mb-4">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-purple-300">Dashboard</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Welcome back, {userName.split(' ')[0]}!
          </h1>
          <p className="text-slate-400">Here's what's happening with your recruitment today.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={<Briefcase className="w-6 h-6" />}
            title="Active Jobs"
            value="12"
            trend="+2 this week"
            color="purple"
          />
          <StatCard
            icon={<Users className="w-6 h-6" />}
            title="Total Applicants"
            value="248"
            trend="+18 today"
            color="blue"
          />
          <StatCard
            icon={<Calendar className="w-6 h-6" />}
            title="Interviews Scheduled"
            value="8"
            trend="3 this week"
            color="green"
          />
          <StatCard
            icon={<TrendingUp className="w-6 h-6" />}
            title="Hired"
            value="15"
            trend="+3 this month"
            color="orange"
          />
        </div>

        {/* Quick Actions */}
        <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-xl mb-8">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <QuickActionButton
                icon={<Briefcase className="w-5 h-5" />}
                label="Post New Job"
              />
              <QuickActionButton
                icon={<Users className="w-5 h-5" />}
                label="Review Applicants"
              />
              <QuickActionButton
                icon={<Search className="w-5 h-5" />}
                label="Search Candidates"
              />
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Applications */}
          <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-xl">
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Recent Applications</h2>
              <div className="space-y-4">
                <ApplicationItem
                  name="Sarah Johnson"
                  position="Senior Frontend Developer"
                  time="2 hours ago"
                  status="new"
                />
                <ApplicationItem
                  name="Michael Chen"
                  position="Product Manager"
                  time="5 hours ago"
                  status="reviewed"
                />
                <ApplicationItem
                  name="Emily Rodriguez"
                  position="UX Designer"
                  time="1 day ago"
                  status="interview"
                />
                <ApplicationItem
                  name="James Wilson"
                  position="Backend Engineer"
                  time="2 days ago"
                  status="new"
                />
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Interviews */}
          <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-xl">
            <CardContent className="p-6">
              <h2 className="text-lg font-semibold text-white mb-4">Upcoming Interviews</h2>
              <div className="space-y-4">
                <InterviewItem
                  name="David Kim"
                  position="Backend Engineer"
                  date="Today, 2:00 PM"
                />
                <InterviewItem
                  name="Jessica Brown"
                  position="Data Scientist"
                  date="Tomorrow, 10:00 AM"
                />
                <InterviewItem
                  name="Alex Turner"
                  position="DevOps Engineer"
                  date="Nov 15, 3:30 PM"
                />
                <InterviewItem
                  name="Olivia Martinez"
                  position="Full Stack Developer"
                  date="Nov 16, 11:00 AM"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon, title, value, trend, color }: {
  icon: React.ReactNode;
  title: string;
  value: string;
  trend: string;
  color: string;
}) {
  const colorClasses = {
    purple: "from-purple-500/20 to-purple-500/10",
    blue: "from-blue-500/20 to-blue-500/10",
    green: "from-green-500/20 to-green-500/10",
    orange: "from-orange-500/20 to-orange-500/10"
  };

  const iconColorClasses = {
    purple: "text-purple-400",
    blue: "text-blue-400",
    green: "text-green-400",
    orange: "text-orange-400"
  };

  return (
    <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-xl hover:border-purple-500/50 transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className={`p-3 rounded-xl bg-gradient-to-br ${colorClasses[color as keyof typeof colorClasses]}`}>
            <div className={iconColorClasses[color as keyof typeof iconColorClasses]}>
              {icon}
            </div>
          </div>
        </div>
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <p className="text-2xl font-bold text-white mt-1">{value}</p>
          <p className="text-xs text-slate-500 mt-2">{trend}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function QuickActionButton({ icon, label }: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button className="flex items-center gap-3 p-4 border border-slate-800 rounded-lg hover:bg-slate-800/50 hover:border-purple-500/50 transition-all text-left group">
      <div className="text-purple-400 group-hover:scale-110 transition-transform">{icon}</div>
      <span className="font-medium text-slate-300 group-hover:text-white transition-colors">{label}</span>
    </button>
  );
}

function ApplicationItem({ name, position, time, status }: {
  name: string;
  position: string;
  time: string;
  status: string;
}) {
  const statusColors = {
    new: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    reviewed: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    interview: "bg-green-500/20 text-green-400 border-green-500/30"
  };

  return (
    <div className="flex items-center justify-between p-3 hover:bg-slate-800/50 rounded-lg transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full flex items-center justify-center text-white font-semibold">
          {name.charAt(0)}
        </div>
        <div>
          <p className="font-medium text-white">{name}</p>
          <p className="text-sm text-slate-400">{position}</p>
        </div>
      </div>
      <div className="text-right">
        <span className={`text-xs px-2 py-1 rounded-full border ${statusColors[status as keyof typeof statusColors]}`}>
          {status}
        </span>
        <p className="text-xs text-slate-500 mt-1">{time}</p>
      </div>
    </div>
  );
}

function InterviewItem({ name, position, date }: {
  name: string;
  position: string;
  date: string;
}) {
  return (
    <div className="flex items-center justify-between p-3 border-l-4 border-purple-500 bg-purple-500/10 rounded">
      <div className="flex items-center gap-3">
        <Calendar className="w-5 h-5 text-purple-400" />
        <div>
          <p className="font-medium text-white">{name}</p>
          <p className="text-sm text-slate-400">{position}</p>
        </div>
      </div>
      <p className="text-sm font-medium text-purple-400">{date}</p>
    </div>
  );
}