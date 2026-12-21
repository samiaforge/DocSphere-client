import {
  BadgeCheck,
  Building2,
  CalendarCheck,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  ReceiptText,
  Search,
  UserRound,
  Users,
  Wallet,
} from "lucide-react"

import type {
  DashboardNavSection,
  DashboardRole,
  DashboardRoleMeta,
} from "@/types/dashboard"

const adminNav: DashboardNavSection[] = [
  {
    label: "Overview",
    items: [
      {
        title: "Analytics",
        href: "/dashboard/admin",
        icon: ChartNoAxesCombined,
        description: "Platform activity, revenue and growth at a glance.",
        exact: true,
      },
    ],
  },
  {
    label: "Management",
    items: [
      {
        title: "All Users",
        href: "/dashboard/admin/users",
        icon: Users,
        description: "Browse every registered account and manage roles.",
      },
      {
        title: "Doctor Verification",
        href: "/dashboard/admin/doctor-verification",
        icon: BadgeCheck,
        description:
          "Review doctor applications, credentials and account status.",
      },
      {
        title: "Departments",
        href: "/dashboard/admin/departments",
        icon: Building2,
        description:
          "Maintain the medical departments and specialties offered.",
      },
    ],
  },
  {
    label: "Operations",
    items: [
      {
        title: "All Bookings",
        href: "/dashboard/admin/bookings",
        icon: CalendarCheck,
        description: "Oversee every consultation booking across the platform.",
      },
      {
        title: "Transaction Audit",
        href: "/dashboard/admin/transactions",
        icon: ReceiptText,
        description: "Inspect payment records and transaction history.",
      },
    ],
  },
]

const patientNav: DashboardNavSection[] = [
  {
    label: "Dashboard",
    items: [
      {
        title: "Overview",
        href: "/dashboard/patient",
        icon: LayoutDashboard,
        description: "Your healthcare activity at a glance.",
        exact: true,
      },
      {
        title: "My Appointments",
        href: "/dashboard/patient/appointments",
        icon: CalendarCheck,
        description:
          "View upcoming, in-progress, completed and cancelled consultations.",
      },
      {
        title: "Payment History",
        href: "/dashboard/patient/payments",
        icon: CreditCard,
        description: "Review payments and download receipts.",
      },
    ],
  },
  {
    label: "Discover",
    items: [
      {
        title: "Find Specialists",
        href: "/find-specialists",
        icon: Search,
        description: "Search verified doctors by department, location and fee.",
      },
    ],
  },
  {
    label: "Account",
    items: [
      {
        title: "My Profile",
        href: "/profile",
        icon: UserRound,
        description: "Manage your personal details, bio and avatar.",
      },
    ],
  },
]

const operatorNav: DashboardNavSection[] = [
  {
    label: "Practice",
    items: [
      {
        title: "Overview",
        href: "/dashboard/operator",
        icon: LayoutDashboard,
        description: "Your practice at a glance.",
        exact: true,
      },
      {
        title: "Schedule & Slots",
        href: "/dashboard/operator/schedule",
        icon: CalendarDays,
        description: "Create, edit and remove consultation time slots.",
      },
      {
        title: "Patient Queue",
        href: "/dashboard/operator/patients",
        icon: ClipboardList,
        description:
          "Review scheduled patients and update consultation progress.",
      },
      {
        title: "Analytics & Earnings",
        href: "/dashboard/operator/analytics",
        icon: Wallet,
        description: "Track revenue, appointment volume and patient feedback.",
      },
    ],
  },
  {
    label: "Account",
    items: [
      {
        title: "My Profile",
        href: "/profile",
        icon: UserRound,
        description: "Manage your professional profile and account details.",
      },
    ],
  },
]

const dashboardNav: Record<DashboardRole, DashboardNavSection[]> = {
  admin: adminNav,
  patient: patientNav,
  operator: operatorNav,
}

export const dashboardRoleMeta: Record<DashboardRole, DashboardRoleMeta> = {
  admin: {
    label: "Admin",
    workspace: "Admin workspace",
    title: "Admin dashboard",
    description:
      "Review users, verify doctors, manage departments, bookings and transactions from one workspace.",
  },
  patient: {
    label: "Patient",
    workspace: "Patient workspace",
    title: "Patient dashboard",
    description:
      "Manage your appointments, payments and care journey from one place.",
  },
  operator: {
    label: "Doctor",
    workspace: "Doctor workspace",
    title: "Doctor dashboard",
    description:
      "Manage your schedule, patient queue and earnings from one place.",
  },
}

export function getDashboardNav(role: DashboardRole) {
  return dashboardNav[role]
}

export function getDashboardPageTitle(role: DashboardRole, pathname: string) {
  const match = getDashboardNav(role)
    .flatMap((section) => section.items)
    .filter(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
    )
    .sort((a, b) => b.href.length - a.href.length)[0]

  return match?.title ?? "Dashboard"
}
