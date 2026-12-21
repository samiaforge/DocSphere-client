import { DashboardRoleGuard } from "@/components/dashboard/dashboard-role-guard"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import type { DashboardLayoutProps } from "@/types/dashboard"

export default function PatientLayout({ children }: DashboardLayoutProps) {
  return (
    <DashboardRoleGuard role="patient">
      <DashboardShell role="patient">{children}</DashboardShell>
    </DashboardRoleGuard>
  )
}
