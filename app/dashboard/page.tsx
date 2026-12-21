"use client";

import { useEffect } from "react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

import { normalizeRole } from "@/lib/auth-role";
import { useSession } from "@/lib/auth-client";
import { DASHBOARD_HOME_BY_USER_ROLE } from "@/lib/route-access";


export default function DashboardIndexPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login?next=%2Fdashboard");
      return;
    }

    const role = normalizeRole(session.user.role) ?? "user";
    router.replace(DASHBOARD_HOME_BY_USER_ROLE[role]);
  }, [isPending, session, router]);

  return (
    <div className="flex min-h-svh items-center justify-center bg-[#F2F6FA]">
      <Loader2 className="size-6 animate-spin text-[#173B5B]" />
    </div>
  );
}
