"use client"

import { usePathname } from "next/navigation"
import { Navbar } from "@/components/Navbar"

function isDashboardPath(pathname: string) {
  return pathname === "/dashboard" || pathname.startsWith("/dashboard/")
}

export function SiteChrome() {
  const pathname = usePathname()

  if (isDashboardPath(pathname)) return null

  return <Navbar />
}
