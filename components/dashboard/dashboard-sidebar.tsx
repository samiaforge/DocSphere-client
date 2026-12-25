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

const navButtonClassName =
  "h-10 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:font-semibold data-[active=true]:text-sidebar-accent-foreground data-[active=true]:shadow-[inset_3px_0_0_var(--sidebar-primary)]"

const mutedIconClassName = "text-[#BFD6E8]"
const activeIconClassName = "text-[#08B9D1]"

function isNavItemActive(pathname: string, href: string, exact?: boolean) {
  if (pathname === href) return true
  if (exact) return false
  return pathname.startsWith(`${href}/`)
}

export function DashboardSidebar({ role }: DashboardSidebarProps) {
  const pathname = usePathname()
  const meta = dashboardRoleMeta[role]

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="DocSphere home"
              render={<Link href="/" />}
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-[#ffffff] text-[#10364B]">
                <HeartPulse className="size-4" />
              </div>
              <div className="grid min-w-0 flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate text-sm font-bold text-white">
                  DocSphere
                </span>
                <span className="truncate text-xs font-medium text-[#A9C6DC]">
                  {meta.workspace}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="gap-2">
        {getDashboardNav(role).map((section) => (
          <SidebarGroup
            key={section.label ?? section.items[0]?.href}
            className="gap-1 px-2 py-3"
          >
            {section.label && (
              <SidebarGroupLabel className="text-[#A9C6DC]">
                {section.label}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu>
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
                        className={navButtonClassName}
                      >
                        <Icon
                          className={
                            active ? activeIconClassName : mutedIconClassName
                          }
                        />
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

      <SidebarFooter className="border-t border-sidebar-border p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Back to DocSphere"
              render={<Link href="/" />}
              className={navButtonClassName}
            >
              <ArrowLeft className={mutedIconClassName} />
              <span>Back to site</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
