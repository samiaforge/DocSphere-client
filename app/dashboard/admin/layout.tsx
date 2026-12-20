import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import type { DashboardLayoutProps } from "@/types/dashboard"

export default function AdminLayout({ children }: DashboardLayoutProps) {
  return <DashboardShell role="admin">{children}</DashboardShell>
}
