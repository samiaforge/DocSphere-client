"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import Image from "next/image"

const NAV_ITEMS = [
  { label: "Home", href: "/", type: "route" },
  { label: "Find Specialists", href: "/find-specialists", type: "route" },
  { label: "Clinics & Departments", href: "/clinics-departments", type: "route" },
  { label: "How It Works", href: "/#how-it-works", type: "anchor", targetId: "how-it-works" },
  { label: "AI Health Assistant", href: "/ai-health-assistant", type: "route" },
]

export function Navbar() {
  const pathname = usePathname()
  const [openForPath, setOpenForPath] = React.useState(null)
  const [scrolled, setScrolled] = React.useState(false)
  const [authNotice, setAuthNotice] = React.useState("")
  const mobileMenuOpen = openForPath === pathname

  const closeMobileMenu = React.useCallback(() => {
    setOpenForPath(null)
  }, [])

  React.useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 24)
    }
    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  React.useEffect(() => {
    if (!mobileMenuOpen) return
    function onKeyDown(event) {
      if (event.key === "Escape") {
        closeMobileMenu()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [mobileMenuOpen, closeMobileMenu])

  React.useEffect(() => {
    if (!authNotice) return
    const timer = window.setTimeout(() => setAuthNotice(""), 3500)
    return () => window.clearTimeout(timer)
  }, [authNotice])

  function handleNavClick(event, item) {
    closeMobileMenu()

    if (item.type === "anchor" && pathname === "/") {
      const target = document.getElementById(item.targetId)
      if (target) {
        event.preventDefault()
        target.scrollIntoView({ behavior: "smooth", block: "start" })
        window.history.replaceState(null, "", item.href)
      }
    }
  }

  function handleAuthAction(actionLabel) {
    closeMobileMenu()
    setAuthNotice(`${actionLabel} will be available once authentication is connected.`)
  }

  function isItemActive(item) {
    if (item.type === "anchor") return false
    if (item.href === "/") return pathname === "/"
    return pathname?.startsWith(item.href)
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-4 z-50 flex flex-col items-center px-3 sm:top-5 sm:px-6">
      
      <nav
  aria-label="Primary navigation"
  className={cn(
    "pointer-events-auto w-full max-w-2xl rounded-2xl border px-3 py-2 backdrop-blur-xl transition-all duration-300 lg:w-fit lg:max-w-[calc(100vw-2rem)] lg:px-4",
    scrolled
      ? "border-gray/60 bg-black/40 shadow-[0_12px_40px_-12px_rgba(255,255,255,0.18),inset_0_1px_0_rgba(255,255,255,0.7)]"
      : "border-gray/60 bg-black/10 shadow-[0_8px_32px_-8px_rgba(255,255,255,0.15),inset_0_1px_0_rgba(255,255,255,0.5)]"
  )}
>
        <div className="flex items-center justify-between gap-3 lg:justify-start lg:gap-5">
          <Image
  src="/logo.png"
  alt="DocSphere"
  width={280}
  height={120}
  priority
  className="h-10 w-auto object-contain"
/>

          <ul className="hidden items-center gap-0.5 lg:flex  ">
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(item)
              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    onClick={(event) => handleNavClick(event, item)}
                    className={cn(
                      "inline-flex items-center whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-bold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600",
                      active
                        ? " text-[#3b7cb1] ring-1 ring-cyan-300/25"
                        : "text-white hover:bg-white/8 hover:text-white"
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>

          <div className="hidden items-center gap-2 border-l border-white/10 pl-3 lg:flex">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handleAuthAction("Login")}
              className="h-9 rounded-xl px-3.5 text-sm font-bold text-white hover:bg-white/10 hover:text-cyan-200"
            >
              Login
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => handleAuthAction("Register")}
              className="h-9 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-4 text-sm font-semibold text-slate-950 shadow-[0_6px_20px_-6px_rgba(34,211,238,0.65)] transition-all hover:from-cyan-300 hover:to-sky-400"
            >
              Register
            </Button>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            onClick={() => setOpenForPath((prev) => (prev === pathname ? null : pathname))}
            className="size-9 rounded-xl border border-white/10 bg-white/5 text-slate-100 hover:bg-white/10 hover:text-cyan-200 lg:hidden"
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>

        {mobileMenuOpen ? (
          <div
            id="mobile-nav-menu"
            className="mt-3 border-t border-white/10 pt-3 lg:hidden"
          >
            <ul className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const active = isItemActive(item)
                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={(event) => handleNavClick(event, item)}
                      className={cn(
                        "flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-cyan-400/14 text-cyan-200 ring-1 ring-cyan-300/25"
                          : "text-slate-200/90 hover:bg-white/8 hover:text-white"
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>

            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleAuthAction("Login")}
                className="h-10 rounded-xl border-white/15 bg-white/5 text-sm font-medium text-slate-100 hover:bg-white/10 hover:text-white"
              >
                Login
              </Button>
              <Button
                type="button"
                onClick={() => handleAuthAction("Register")}
                className="h-10 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 text-sm font-semibold text-slate-950 hover:from-cyan-300 hover:to-sky-400"
              >
                Register
              </Button>
            </div>
          </div>
        ) : null}
      </nav>

      {authNotice ? (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-auto mt-2.5 flex items-center gap-3 rounded-xl border border-cyan-300/25 bg-[#061329]/88 px-4 py-2 text-xs font-medium text-cyan-100 shadow-lg backdrop-blur-xl sm:text-sm"
        >
          <span className="size-2 shrink-0 rounded-full bg-cyan-400" aria-hidden="true" />
          <span>{authNotice}</span>
          <button
            type="button"
            onClick={() => setAuthNotice("")}
            aria-label="Dismiss notification"
            className="rounded-md p-0.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ) : null}
    </header>
  )
}
