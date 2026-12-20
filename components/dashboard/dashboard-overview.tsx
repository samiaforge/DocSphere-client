import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import {
  dashboardRoleMeta,
  getDashboardNav,
} from "@/components/dashboard/nav-config"
import type { DashboardOverviewProps } from "@/types/dashboard"

export function DashboardOverview({ role }: DashboardOverviewProps) {
  const meta = dashboardRoleMeta[role]
  const items = getDashboardNav(role)
    .flatMap((section) => section.items)
    .filter((item) => !item.exact)

  return (
    <section className="p-4 md:p-6">
      <div className="rounded-2xl border border-[#DCE5ED] bg-white p-6 shadow-sm">
        <p className="text-xs font-semibold tracking-[0.16em] text-[#8CA0B3] uppercase">
          {meta.workspace}
        </p>
        <h1 className="mt-2 text-2xl font-bold text-[#173B5B]">{meta.title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#52718C]">
          {meta.description}
        </p>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => {
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-xl border border-[#DCE5ED] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#52718C]/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#52718C] focus-visible:outline-none"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-10 items-center justify-center rounded-lg bg-[#EAF1F7] text-[#173B5B]">
                  <Icon className="size-5" />
                </span>
                <ArrowUpRight className="size-4 text-[#8CA0B3] transition group-hover:text-[#173B5B]" />
              </div>
              <p className="mt-4 font-semibold text-[#173B5B]">{item.title}</p>
              <p className="mt-1 text-sm leading-5 text-[#52718C]">
                {item.description}
              </p>
            </Link>
          )
        })}
      </div>
    </section>
  )
}
