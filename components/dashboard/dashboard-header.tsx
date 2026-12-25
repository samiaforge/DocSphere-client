"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Loader2, LogOut } from "lucide-react"

import {
  dashboardRoleMeta,
  getDashboardPageTitle,
} from "@/components/dashboard/nav-config"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { authClient, useSession } from "@/lib/auth-client"
import { useDoctorProfileImage } from "@/lib/doctor-profile-image"
import type { DashboardHeaderProps } from "@/types/dashboard"
import type { DashboardUser } from "@/types/user"

function getInitials(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.trim() || "U"
  const parts = source
    .split(/[\s@._-]+/)
    .map((part) => part.trim())
    .filter(Boolean)

  if (parts.length === 0) return "U"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase()
}

function UserAvatar({ name, email, image }: DashboardUser) {
  const [failedImageSrc, setFailedImageSrc] = useState<string | null>(null)
  const showImage = !!image && failedImageSrc !== image

  if (showImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- avatar URLs may be external (e.g. Google) and remotePatterns are not configured.
      <img
        src={image}
        alt={name?.trim() || "User avatar"}
        width={32}
        height={32}
        className="size-8 shrink-0 rounded-full object-cover ring-1 ring-[#DCE5ED]"
        referrerPolicy="no-referrer"
        onError={() => setFailedImageSrc(image ?? null)}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#EAF1F7] text-[11px] font-bold text-[#173B5B] ring-1 ring-[#DCE5ED]"
    >
      {getInitials(name, email)}
    </span>
  )
}

export function DashboardHeader({ role }: DashboardHeaderProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const [signingOut, setSigningOut] = useState(false)

  const user = session?.user
  const doctorImage = useDoctorProfileImage(role === "operator", user?.id)
  const meta = dashboardRoleMeta[role]
  const title = getDashboardPageTitle(role, pathname)

  async function handleSignOut() {
    if (signingOut) return

    setSigningOut(true)

    try {
      await authClient.signOut()
    } finally {
      setSigningOut(false)
      router.push("/login")
      router.refresh()
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-[#DCE5ED] bg-white/95 px-3 backdrop-blur sm:px-4">
      <SidebarTrigger className="-ml-1 text-[#173B5B]" />
      <Separator orientation="vertical" className="mr-1 hidden h-5 sm:block" />

      <div className="min-w-0 flex-1">
        <p className="truncate text-[11px] font-semibold tracking-[0.14em] text-[#8CA0B3] uppercase">
          {meta.label}
        </p>
        <p className="truncate text-sm font-semibold text-[#173B5B]">{title}</p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {isPending ? (
          <>
            <div className="hidden h-4 w-24 animate-pulse rounded bg-[#EAF1F7] sm:block" />
            <div className="size-8 animate-pulse rounded-full bg-[#EAF1F7]" />
          </>
        ) : user ? (
          <>
            <div className="hidden min-w-0 text-right sm:block">
              <p className="max-w-[180px] truncate text-sm font-semibold text-[#173B5B]">
                {user.name || "DocSphere user"}
              </p>
              <p className="text-[11px] font-medium text-[#52718C]">
                {meta.label}
              </p>
            </div>

            <UserAvatar
              name={user.name}
              email={user.email}
              image={role === "operator" ? doctorImage : user.image}
            />

            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => void handleSignOut()}
              disabled={signingOut}
              aria-label="Log out"
              title="Log out"
              className="text-[#52718C] hover:bg-red-50 hover:text-red-600"
            >
              {signingOut ? <Loader2 className="animate-spin" /> : <LogOut />}
            </Button>
          </>
        ) : (
          <Link
            href="/login"
            className="inline-flex h-8 items-center rounded-lg bg-[#08B9D1] px-3 text-sm font-semibold text-[#10364B] transition-colors hover:bg-[#079CB3]"
          >
            Sign in
          </Link>
        )}
      </div>
    </header>
  )
}
