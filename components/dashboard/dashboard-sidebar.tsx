"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowLeft, HeartPulse } from "lucide-react"

import {
  dashboardRoleMeta,
  getDashboardNav,
} from "@/components/dashboard/nav-config"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import type { DashboardSidebarProps } from "@/types/dashboard"

function isNavItemActive(pathname: string, href: string, exact?: boolean) {
  if (pathname === href) return true
  if (exact) return false
  return pathname.startsWith(`${href}/`)
}

export function DashboardSidebar({ role }: DashboardSidebarProps) {
  const pathname = usePathname()
  const meta = dashboardRoleMeta[role]

  return (
    <Sidebar collapsible="icon" className="border-r border-[#DCE5ED]">
      <SidebarHeader className="border-b border-[#DCE5ED] p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="DocSphere home"
              render={<Link href="/" />}
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-[#173B5B] text-white">
                <HeartPulse className="size-4" />
              </div>
              <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate text-sm font-bold text-[#173B5B]">
                  DocSphere
                </span>
                <span className="truncate text-xs font-medium text-[#52718C]">
                  {meta.workspace}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {getDashboardNav(role).map((section) => (
          <SidebarGroup key={section.label ?? section.items[0]?.href}>
            {section.label && (
              <SidebarGroupLabel>{section.label}</SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu
                className={role === "patient" ? "gap-1.5" : undefined}
              >
                {section.items.map((item) => {
                  const Icon = item.icon
                  const active = isNavItemActive(
                    pathname,
                    item.href,
                    item.exact
                  )

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        isActive={active}
                        aria-current={active ? "page" : undefined}
                        tooltip={item.title}
                        render={<Link href={item.href} />}
                      >
                        <Icon />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-[#DCE5ED]">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Back to DocSphere"
              render={<Link href="/" />}
            >
              <ArrowLeft />
              <span>Back to site</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
