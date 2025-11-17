import { requireAuth } from "@/lib/auth-utils";
import { caller } from "@/trpc/server";
import HomePageClient from "./home-page-client";

const Page = async () => {
  const session = await requireAuth();
  const data = await caller.getUsers();
  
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

  return <HomePageClient userName={userName} userEmail={userEmail} userImage={userImage} />;
};

export default Page;