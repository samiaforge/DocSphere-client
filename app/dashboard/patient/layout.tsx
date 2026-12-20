import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import type { DashboardLayoutProps } from "@/types/dashboard"

export default function PatientLayout({ children }: DashboardLayoutProps) {
  return <DashboardShell role="patient">{children}</DashboardShell>
}
