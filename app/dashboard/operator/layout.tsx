import { DashboardRoleGuard } from "@/components/dashboard/dashboard-role-guard"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import type { DashboardLayoutProps } from "@/types/dashboard"

export default function OperatorLayout({ children }: DashboardLayoutProps) {
  return (
    <DashboardRoleGuard role="operator">
      <DashboardShell role="operator">{children}</DashboardShell>
    </DashboardRoleGuard>
  )
}
