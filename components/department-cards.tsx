import Link from "next/link"
import {
  ArrowRight,
  Baby,
  Bone,
  Brain,
  HeartPulse,
  Scan,
  Stethoscope,
  type LucideIcon,
} from "lucide-react"

import type { Department } from "@/lib/departments"

const departmentIcons: Record<string, LucideIcon> = {
  "heart-pulse": HeartPulse,
  brain: Brain,
  baby: Baby,
  scan: Scan,
  bone: Bone,
  stethoscope: Stethoscope,
}

const DEFAULT_ICON_STYLE =
  "bg-gradient-to-br from-cyan-100 to-cyan-50 text-cyan-600 ring-cyan-200/80"

const departmentIconStyles: Record<string, string> = {
  cardiology:
    "bg-gradient-to-br from-rose-100 to-rose-50 text-rose-500 ring-rose-200/80",
  neurology:
    "bg-gradient-to-br from-violet-100 to-violet-50 text-violet-500 ring-violet-200/80",
  pediatrics:
    "bg-gradient-to-br from-amber-100 to-amber-50 text-amber-600 ring-amber-200/80",
  dermatology:
    "bg-gradient-to-br from-teal-100 to-teal-50 text-teal-600 ring-teal-200/80",
  orthopedics:
    "bg-gradient-to-br from-orange-100 to-orange-50 text-orange-500 ring-orange-200/80",
  "general-medicine":
    "bg-gradient-to-br from-sky-100 to-sky-50 text-sky-600 ring-sky-200/80",
}

interface DepartmentCardsProps {
  departments: Department[]
  variant: "compact" | "detailed"
}

export function DepartmentCards({
  departments,
  variant,
}: DepartmentCardsProps) {
  if (departments.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-[#52718C]">
        No departments are currently available.
      </p>
    )
  }

  const isDetailed = variant === "detailed"

  return (
    <div
      className={
        isDetailed
          ? "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          : "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
      }
    >
      {departments.map((department) => {
        const Icon = departmentIcons[department.icon] ?? Stethoscope
        const iconStyle =
          departmentIconStyles[department.slug] ?? DEFAULT_ICON_STYLE

        return (
          <article
            key={department._id}
            className={[
              "group relative flex h-full flex-col overflow-hidden rounded-3xl border border-[#dce8f5] bg-white shadow-[0_16px_40px_-24px_rgba(40,110,180,0.4),0_4px_14px_-8px_rgba(23,59,91,0.07)] transition-all duration-300 focus-within:-translate-y-1 hover:-translate-y-1 hover:border-cyan-300/25 hover:shadow-[0_28px_60px_-24px_rgba(8,84,150,0.5)]",
              isDetailed ? "p-6" : "p-5",
            ].join(" ")}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(34,211,238,0.16),transparent_55%),linear-gradient(135deg,#030917_0%,#0b2c49_52%,#102f49_100%)] opacity-0 transition-opacity duration-300 group-focus-within:opacity-100 group-hover:opacity-100"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-16 size-44 rounded-full bg-sky-200/60 blur-3xl transition-all duration-500 ease-out group-hover:scale-110 group-hover:bg-cyan-300/20"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-sky-300/70 via-sky-200/40 to-transparent group-hover:from-cyan-300/50 group-hover:via-cyan-200/20"
            />

            <div className="relative flex items-start justify-between gap-3">
              <span
                className={`inline-flex size-12 shrink-0 items-center justify-center rounded-2xl ring-1 transition-transform duration-300 group-hover:scale-105 ${iconStyle}`}
              >
                <Icon
                  className="size-[22px]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </span>

              <span className="relative inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#eef6fd] px-3 py-1 text-xs font-semibold text-[#285b85] ring-1 ring-[#d5e6f5] transition-colors duration-300 group-hover:bg-cyan-300/10 group-hover:text-cyan-100 group-hover:ring-cyan-200/20">
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-current opacity-60"
                />
                {department.verifiedDoctorCount}
                {isDetailed && <span className="font-medium">verified</span>}
              </span>
            </div>

            <h3 className="relative mt-5 text-lg font-semibold tracking-tight text-[#173B5B] transition-colors duration-300 group-hover:text-white">
              {department.name}
            </h3>

            <p className="relative mt-2 flex-1 text-sm leading-6 text-[#52718C] transition-colors duration-300 group-hover:text-slate-200/80">
              {department.description}
            </p>

            {isDetailed && (
              <Link
                href={`/find-specialists?department=${encodeURIComponent(
                  department.name
                )}`}
                className="relative mt-6 inline-flex items-center justify-between gap-3 rounded-xl border border-[#dce9f6] bg-white/80 py-2 pr-2 pl-4 text-sm font-semibold text-[#173B5B] shadow-[0_6px_18px_-12px_rgba(23,59,91,0.4)] backdrop-blur-sm transition-colors duration-300 group-hover:border-cyan-200/25 group-hover:bg-white/[0.06] group-hover:text-white hover:border-cyan-300/50 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#08B9D1]/50 focus-visible:outline-none"
              >
                <span className="truncate">
                  Explore {department.name.toLowerCase()} specialists
                </span>
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#e5f2fc] text-[#285b85] transition-all duration-300 group-hover:translate-x-0.5 group-hover:bg-cyan-300/15 group-hover:text-cyan-100"
                >
                  <ArrowRight className="size-3.5" />
                </span>
              </Link>
            )}
          </article>
        )
      })}
    </div>
  )
}
