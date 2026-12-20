import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import type { DashboardLayoutProps } from "@/types/dashboard"

export default function OperatorLayout({ children }: DashboardLayoutProps) {
  return <DashboardShell role="operator">{children}</DashboardShell>
}
