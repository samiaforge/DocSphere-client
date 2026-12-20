"use client"

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar"
import type { DashboardShellProps } from "@/types/dashboard"

export function DashboardShell({ role, children }: DashboardShellProps) {
  return (
    <SidebarProvider className="min-h-svh bg-[#F2F6FA]">
      <DashboardSidebar role={role} />
      <SidebarInset className="min-w-0 bg-[#F2F6FA]">
        <DashboardHeader role={role} />
        <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
