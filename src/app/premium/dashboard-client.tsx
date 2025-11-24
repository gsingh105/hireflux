// src/app/premium/dashboard-client.tsx
"use client";

import { useHasActiveSubscription } from "@/features/payment/use-subscription";
import { LogoutButton } from "../logout";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { 
  Brain,
  Briefcase, 
  Users, 
  Phone,
  FileText,
  Download,
  Plus,
  Crown,
  Sparkles,
  Bell,
  Calendar,
  TrendingUp,
  Loader2
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface Job {
  id: string;
  title: string;
  status: string;
  _count: { candidates: number };
}

interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: string;
  job: { title: string };
  interviews: Interview[];
}

interface Interview {
  id: string;
  vapiCallStatus: string | null;
  reportGenerated: boolean;
  score: number | null;
}

export function DashboardClient({ session }: { session: any }) {
  const { hasActiveSubscription, isLoading } = useHasActiveSubscription();
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedJob, setSelectedJob] = useState<string>("");
  const [loadingStates, setLoadingStates] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    if (!isLoading && !hasActiveSubscription) {
      toast.error("You're not subscribed with the premium");
      router.push("/");
    }
  }, [hasActiveSubscription, isLoading, router]);

  useEffect(() => {
    if (hasActiveSubscription) {
      fetchJobs();
      fetchCandidates();
    }
  }, [hasActiveSubscription]);

  const fetchJobs = async () => {
    try {
      const res = await fetch("/api/jobs");
      const data = await res.json();
      setJobs(data);
    } catch (error) {
      toast.error("Failed to fetch jobs");
    }
  };

  const fetchCandidates = async () => {
    try {
      const res = await fetch("/api/candidates");
      const data = await res.json();
      setCandidates(data);
    } catch (error) {
      toast.error("Failed to fetch candidates");
    }
  };

  const handleInitiateCall = async (candidateId: string) => {
    setLoadingStates(prev => ({ ...prev, [candidateId]: true }));
    try {
      const res = await fetch("/api/interviews/initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId }),
      });

      if (res.ok) {
        toast.success("Interview call initiated!");
        fetchCandidates();
      } else {
        toast.error("Failed to initiate call");
      }
    } catch (error) {
      toast.error("Error initiating call");
    } finally {
      setLoadingStates(prev => ({ ...prev, [candidateId]: false }));
    }
  };

  const handleDownloadReport = async (interviewId: string, candidateName: string) => {
    try {
      const res = await fetch(`/api/interviews/${interviewId}/download`);
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `interview-report-${candidateName}.pdf`;
      a.click();
      toast.success("Report downloaded!");
    } catch (error) {
      toast.error("Failed to download report");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 flex items-center justify-center">
        <div className="text-white">Loading subscription status...</div>
      </div>
    );
  }

  if (!hasActiveSubscription) {
    return null;
  }

  const userName = session?.user?.name || session?.user?.email || "User";
  const userEmail = session?.user?.email || "";
  const userImage = session?.user?.image || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userEmail}`;

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-purple-500/5 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-blue-500/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <header className="relative z-10 border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-blue-400">
                Hireflux
              </span>
            </div>

            <div className="flex items-center gap-4">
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
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 mb-4">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-purple-300">HR Dashboard</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Welcome back, {userName.split(' ')[0]}!
          </h1>
          <p className="text-slate-400">Manage your recruitment process with AI-powered interviews.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            icon={<Briefcase className="w-6 h-6" />}
            title="Active Jobs"
            value={jobs.filter(j => j.status === "active").length.toString()}
            color="purple"
          />
          <StatCard
            icon={<Users className="w-6 h-6" />}
            title="Total Candidates"
            value={candidates.length.toString()}
            color="blue"
          />
          <StatCard
            icon={<Phone className="w-6 h-6" />}
            title="Interviews Completed"
            value={candidates.filter(c => c.interviews[0]?.vapiCallStatus === "completed").length.toString()}
            color="green"
          />
          <StatCard
            icon={<FileText className="w-6 h-6" />}
            title="Reports Generated"
            value={candidates.filter(c => c.interviews[0]?.reportGenerated).length.toString()}
            color="orange"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <CreateJobDialog onSuccess={fetchJobs} />
          <AddCandidateDialog jobs={jobs} onSuccess={fetchCandidates} />
        </div>

        {/* Jobs List */}
        <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-xl mb-8">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Your Job Postings</h2>
            <div className="space-y-3">
              {jobs.length === 0 ? (
                <p className="text-slate-400 text-center py-4">No jobs posted yet</p>
              ) : (
                jobs.map(job => (
                  <div key={job.id} className="flex items-center justify-between p-4 border border-slate-800 rounded-lg hover:bg-slate-800/50">
                    <div>
                      <h3 className="font-medium text-white">{job.title}</h3>
                      <p className="text-sm text-slate-400">{job._count.candidates} candidates</p>
                    </div>
                    <Badge variant={job.status === "active" ? "default" : "secondary"}>
                      {job.status}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Candidates List */}
        <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-xl">
          <CardContent className="p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Candidates</h2>
            <div className="space-y-3">
              {candidates.length === 0 ? (
                <p className="text-slate-400 text-center py-4">No candidates added yet</p>
              ) : (
                candidates.map(candidate => {
                  const latestInterview = candidate.interviews[0];
                  const isCallInProgress = latestInterview?.vapiCallStatus === "in-progress";
                  const isCallCompleted = latestInterview?.vapiCallStatus === "completed";
                  const hasReport = latestInterview?.reportGenerated;

                  return (
                    <div key={candidate.id} className="flex items-center justify-between p-4 border border-slate-800 rounded-lg hover:bg-slate-800/50">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full flex items-center justify-center text-white font-semibold">
                          {candidate.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-white">{candidate.name}</p>
                          <p className="text-sm text-slate-400">{candidate.job.title}</p>
                          <p className="text-xs text-slate-500">{candidate.phone}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {latestInterview?.score && (
                          <Badge variant="outline" className="text-purple-400 border-purple-400">
                            Score: {latestInterview.score}/100
                          </Badge>
                        )}
                        {!latestInterview || latestInterview.vapiCallStatus === "failed" ? (
                          <Button
                            size="sm"
                            onClick={() => handleInitiateCall(candidate.id)}
                            disabled={loadingStates[candidate.id]}
                            className="bg-purple-600 hover:bg-purple-700"
                          >
                            {loadingStates[candidate.id] ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <>
                                <Phone className="w-4 h-4 mr-2" />
                                Call
                              </>
                            )}
                          </Button>
                        ) : isCallInProgress ? (
                          <Badge className="bg-yellow-600">
                            <Phone className="w-3 h-3 mr-1 animate-pulse" />
                            In Progress
                          </Badge>
                        ) : isCallCompleted && hasReport ? (
                          <Button
                            size="sm"
                            onClick={() => handleDownloadReport(latestInterview.id, candidate.name)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <Download className="w-4 h-4 mr-2" />
                            Download Report
                          </Button>
                        ) : isCallCompleted ? (
                          <Badge className="bg-blue-600">Processing...</Badge>
                        ) : null}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

function StatCard({ icon, title, value, color }: {
  icon: React.ReactNode;
  title: string;
  value: string;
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
    <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-xl">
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
        </div>
      </CardContent>
    </Card>
  );
}

function CreateJobDialog({ onSuccess }: { onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    requirements: "",
    location: "",
    employmentType: "full-time",
    salaryRange: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast.success("Job created successfully!");
        setOpen(false);
        setFormData({
          title: "",
          description: "",
          requirements: "",
          location: "",
          employmentType: "full-time",
          salaryRange: "",
        });
        onSuccess();
      } else {
        toast.error("Failed to create job");
      }
    } catch (error) {
      toast.error("Error creating job");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-xl hover:bg-slate-800/50 cursor-pointer transition-all">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-purple-500/20 to-purple-500/10">
                <Plus className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Create Job Posting</h3>
                <p className="text-sm text-slate-400">Add a new job position</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </DialogTrigger>
      <DialogContent className="bg-slate-900 border-slate-800 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white">Create New Job</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title" className="text-white">Job Title</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>
          <div>
            <Label htmlFor="description" className="text-white">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
              rows={4}
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>
          <div>
            <Label htmlFor="requirements" className="text-white">Requirements</Label>
            <Textarea
              id="requirements"
              value={formData.requirements}
              onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
              required
              rows={4}
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="location" className="text-white">Location</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div>
              <Label htmlFor="employmentType" className="text-white">Employment Type</Label>
              <Select
                value={formData.employmentType}
                onValueChange={(value) => setFormData({ ...formData, employmentType: value })}
              >
                <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="full-time">Full-time</SelectItem>
                  <SelectItem value="part-time">Part-time</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                  <SelectItem value="internship">Internship</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="salaryRange" className="text-white">Salary Range</Label>
            <Input
              id="salaryRange"
              value={formData.salaryRange}
              onChange={(e) => setFormData({ ...formData, salaryRange: e.target.value })}
              placeholder="e.g., $80,000 - $120,000"
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full bg-purple-600 hover:bg-purple-700">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create Job"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function AddCandidateDialog({ jobs, onSuccess }: { jobs: Job[]; onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    jobId: "",
    name: "",
    email: "",
    phone: "",
    experience: "",
    education: "",
    skills: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/candidates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        toast.success("Candidate added successfully!");
        setOpen(false);
        setFormData({
          jobId: "",
          name: "",
          email: "",
          phone: "",
          experience: "",
          education: "",
          skills: "",
        });
        onSuccess();
      } else {
        toast.error("Failed to add candidate");
      }
    } catch (error) {
      toast.error("Error adding candidate");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-xl hover:bg-slate-800/50 cursor-pointer transition-all">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-500/10">
                <Users className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Add Candidate</h3>
                <p className="text-sm text-slate-400">Register a new candidate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </DialogTrigger>
      <DialogContent className="bg-slate-900 border-slate-800 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white">Add New Candidate</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="jobId" className="text-white">Job Position</Label>
            <Select
              value={formData.jobId}
              onValueChange={(value) => setFormData({ ...formData, jobId: value })}
              required
            >
              <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                <SelectValue placeholder="Select a job" />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                {jobs.map(job => (
                  <SelectItem key={job.id} value={job.id}>{job.title}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name" className="text-white">Full Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>
            <div>
              <Label htmlFor="email" className="text-white">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="phone" className="text-white">Phone Number</Label>
            <Input
              id="phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              required
              placeholder="+1234567890"
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>
          <div>
            <Label htmlFor="experience" className="text-white">Experience</Label>
            <Textarea
              id="experience"
              value={formData.experience}
              onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
              rows={3}
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>
          <div>
            <Label htmlFor="education" className="text-white">Education</Label>
            <Input
              id="education"
              value={formData.education}
              onChange={(e) => setFormData({ ...formData, education: e.target.value })}
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>
          <div>
            <Label htmlFor="skills" className="text-white">Skills</Label>
            <Textarea
              id="skills"
              value={formData.skills}
              onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              rows={2}
              placeholder="JavaScript, React, Node.js, etc."
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>
          <Button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add Candidate"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}