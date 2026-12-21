"use client";

import { useEffect, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { notFound, usePathname, useRouter } from "next/navigation";

import { normalizeRole } from "@/lib/auth-role";
import { useSession } from "@/lib/auth-client";
import { DASHBOARD_ROLE_BY_USER_ROLE } from "@/lib/route-access";
import type { DashboardRole } from "@/types/dashboard";

interface DashboardRoleGuardProps {
  role: DashboardRole;
  children: ReactNode;
}

function GuardFallback() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-[#F2F6FA]">
      <Loader2 className="size-6 animate-spin text-[#173B5B]" />
    </div>
  );
}

/**
 * Client-side role gate for a dashboard workspace, backed by the live Better
 * Auth session:
 * - no session: redirect to login (the proxy normally handles this first);
 * - session with a different role: render the 404 not-found page.
 */
export function DashboardRoleGuard({
  role,
  children,
}: DashboardRoleGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  const userRole = normalizeRole(session?.user?.role) ?? "user";
  const isAuthorized =
    Boolean(session?.user) && DASHBOARD_ROLE_BY_USER_ROLE[userRole] === role;

  useEffect(() => {
    if (isPending || session?.user) return;
    router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [isPending, session, pathname, router]);

  if (isPending || !session?.user) {
    return <GuardFallback />;
  }

  if (!isAuthorized) {
    notFound();
  }

  return <>{children}</>;
}
