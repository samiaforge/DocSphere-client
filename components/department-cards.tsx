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

interface DepartmentAccent {
  surface: string
  border: string
  glow: string
  icon: string
  badge: string
  divider: string
  arrow: string
  shadow: string
}

const DEFAULT_ACCENT: DepartmentAccent = {
  surface: "from-cyan-50/80 via-white to-white",
  border: "border-cyan-100/90 hover:border-cyan-200",
  glow: "bg-cyan-200/50",
  icon: "bg-gradient-to-br from-cyan-100 to-cyan-50 text-cyan-600 ring-cyan-200/80",
  badge: "bg-cyan-50/90 text-cyan-700 ring-cyan-100",
  divider: "from-cyan-300/70 via-cyan-200/40 to-transparent",
  arrow: "bg-cyan-100/80 text-cyan-700",
  shadow: "hover:shadow-[0_26px_50px_-24px_rgba(8,145,178,0.38)]",
}

const departmentAccents: Record<string, DepartmentAccent> = {
  cardiology: {
    surface: "from-rose-50/80 via-white to-white",
    border: "border-rose-100/90 hover:border-rose-200",
    glow: "bg-rose-200/50",
    icon: "bg-gradient-to-br from-rose-100 to-rose-50 text-rose-500 ring-rose-200/80",
    badge: "bg-rose-50/90 text-rose-600 ring-rose-100",
    divider: "from-rose-300/70 via-rose-200/40 to-transparent",
    arrow: "bg-rose-100/80 text-rose-600",
    shadow: "hover:shadow-[0_26px_50px_-24px_rgba(225,29,72,0.32)]",
  },
  neurology: {
    surface: "from-violet-50/80 via-white to-white",
    border: "border-violet-100/90 hover:border-violet-200",
    glow: "bg-violet-200/50",
    icon: "bg-gradient-to-br from-violet-100 to-violet-50 text-violet-500 ring-violet-200/80",
    badge: "bg-violet-50/90 text-violet-600 ring-violet-100",
    divider: "from-violet-300/70 via-violet-200/40 to-transparent",
    arrow: "bg-violet-100/80 text-violet-600",
    shadow: "hover:shadow-[0_26px_50px_-24px_rgba(124,58,237,0.32)]",
  },
  pediatrics: {
    surface: "from-amber-50/80 via-white to-white",
    border: "border-amber-100/90 hover:border-amber-200",
    glow: "bg-amber-200/50",
    icon: "bg-gradient-to-br from-amber-100 to-amber-50 text-amber-600 ring-amber-200/80",
    badge: "bg-amber-50/90 text-amber-700 ring-amber-100",
    divider: "from-amber-300/70 via-amber-200/40 to-transparent",
    arrow: "bg-amber-100/80 text-amber-700",
    shadow: "hover:shadow-[0_26px_50px_-24px_rgba(217,119,6,0.32)]",
  },
  dermatology: {
    surface: "from-teal-50/80 via-white to-white",
    border: "border-teal-100/90 hover:border-teal-200",
    glow: "bg-teal-200/50",
    icon: "bg-gradient-to-br from-teal-100 to-teal-50 text-teal-600 ring-teal-200/80",
    badge: "bg-teal-50/90 text-teal-700 ring-teal-100",
    divider: "from-teal-300/70 via-teal-200/40 to-transparent",
    arrow: "bg-teal-100/80 text-teal-700",
    shadow: "hover:shadow-[0_26px_50px_-24px_rgba(13,148,136,0.32)]",
  },
  orthopedics: {
    surface: "from-orange-50/80 via-white to-white",
    border: "border-orange-100/90 hover:border-orange-200",
    glow: "bg-orange-200/50",
    icon: "bg-gradient-to-br from-orange-100 to-orange-50 text-orange-500 ring-orange-200/80",
    badge: "bg-orange-50/90 text-orange-600 ring-orange-100",
    divider: "from-orange-300/70 via-orange-200/40 to-transparent",
    arrow: "bg-orange-100/80 text-orange-600",
    shadow: "hover:shadow-[0_26px_50px_-24px_rgba(234,88,12,0.32)]",
  },
  "general-medicine": {
    surface: "from-sky-50/80 via-white to-white",
    border: "border-sky-100/90 hover:border-sky-200",
    glow: "bg-sky-200/50",
    icon: "bg-gradient-to-br from-sky-100 to-sky-50 text-sky-600 ring-sky-200/80",
    badge: "bg-sky-50/90 text-sky-700 ring-sky-100",
    divider: "from-sky-300/70 via-sky-200/40 to-transparent",
    arrow: "bg-sky-100/80 text-sky-700",
    shadow: "hover:shadow-[0_26px_50px_-24px_rgba(2,132,199,0.32)]",
  },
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
        const accent = departmentAccents[department.slug] ?? DEFAULT_ACCENT

        return (
          <article
            key={department._id}
            className={[
              "group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-gradient-to-br shadow-[0_12px_35px_-26px_rgba(23,59,91,0.5)] transition-all duration-300 focus-within:-translate-y-1 hover:-translate-y-1",
              accent.surface,
              accent.border,
              accent.shadow,
              isDetailed ? "p-6" : "p-5",
            ].join(" ")}
          >
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -top-16 -right-16 size-44 rounded-full blur-3xl transition-transform duration-500 ease-out group-hover:scale-125 ${accent.glow}`}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r ${accent.divider}`}
            />

            <div className="relative flex items-start justify-between gap-3">
              <span
                className={`inline-flex size-12 shrink-0 items-center justify-center rounded-2xl ring-1 transition-transform duration-300 group-hover:scale-105 ${accent.icon}`}
              >
                <Icon
                  className="size-[22px]"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </span>

              <span
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${accent.badge}`}
              >
                <span
                  aria-hidden="true"
                  className="size-1.5 rounded-full bg-current opacity-60"
                />
                {department.verifiedDoctorCount}
                {isDetailed && <span className="font-medium">verified</span>}
              </span>
            </div>

            <h3 className="relative mt-5 text-lg font-semibold tracking-tight text-[#173B5B]">
              {department.name}
            </h3>

            <p className="relative mt-2 flex-1 text-sm leading-6 text-[#52718C]">
              {department.description}
            </p>

            {isDetailed && (
              <Link
                href={`/find-specialists?department=${encodeURIComponent(
                  department.name
                )}`}
                className="relative mt-6 inline-flex items-center justify-between gap-3 rounded-xl border border-white/80 bg-white/70 py-2 pr-2 pl-4 text-sm font-semibold text-[#173B5B] shadow-[0_6px_18px_-12px_rgba(23,59,91,0.4)] backdrop-blur-sm transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-[#08B9D1]/50 focus-visible:outline-none"
              >
                <span className="truncate">
                  Explore {department.name.toLowerCase()} specialists
                </span>
                <span
                  aria-hidden="true"
                  className={`flex size-7 shrink-0 items-center justify-center rounded-full transition-all duration-300 group-hover:translate-x-0.5 ${accent.arrow}`}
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
