import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

export type DashboardRole = "admin" | "patient" | "operator"

export type DashboardNavItem = {
  title: string
  href: string
  icon: LucideIcon
  description: string
  exact?: boolean
}

export type DashboardNavSection = {
  label?: string
  items: DashboardNavItem[]
}

export type DashboardRoleMeta = {
  label: string
  workspace: string
  title: string
  description: string
}

export type DashboardShellProps = {
  role: DashboardRole
  children: ReactNode
}

export type DashboardSidebarProps = {
  role: DashboardRole
}

export type DashboardHeaderProps = {
  role: DashboardRole
}

export type DashboardLayoutProps = {
  children: ReactNode
}

export type DashboardOverviewProps = {
  role: DashboardRole
}

export type DashboardPlaceholderProps = {
  title: string
  description: string
}
