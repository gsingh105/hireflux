// src/app/premium/page.tsx (Server Component - NO "use client")
import { requireAuth } from "@/lib/auth-utils";
import { DashboardClient } from "./dashboard-client";

export default async function DashboardPage() {
  const session = await requireAuth();

  return <DashboardClient session={session} />;
}