import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import type { DashboardLayoutProps } from "@/types/dashboard"

export default function DoctorLayout({ children }: DashboardLayoutProps) {
  return <DashboardShell role="doctor">{children}</DashboardShell>
}
