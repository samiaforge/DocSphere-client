
"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type NavItem = {
  label: string;
  href: string;
  type: "route" | "anchor";
  targetId?: string;
};

const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/", type: "route" },
  { label: "Find Specialists", href: "/find-specialists", type: "route" },
  {
    label: "Clinics & Departments",
    href: "/clinics-departments",
    type: "route",
  },
  {
    label: "How It Works",
    href: "/#how-it-works",
    type: "anchor",
    targetId: "how-it-works",
  },
  {
    label: "AI Health Assistant",
    href: "/ai-health-assistant",
    type: "route",
  },
];

export function Navbar() {
  const pathname = usePathname();
  const isHomePage = pathname === "/";

  const [openForPath, setOpenForPath] = React.useState<string | null>(null);
  const [scrolled, setScrolled] = React.useState(false);

  const mobileMenuOpen = openForPath === pathname;

  const closeMobileMenu = React.useCallback(() => {
    setOpenForPath(null);
  }, []);

  React.useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 24);
    }

    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  React.useEffect(() => {
    if (!mobileMenuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMobileMenu();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen, closeMobileMenu]);

  function handleNavClick(
    event: React.MouseEvent<HTMLAnchorElement>,
    item: NavItem
  ) {
    closeMobileMenu();

    if (item.type === "anchor" && pathname === "/" && item.targetId) {
      const target = document.getElementById(item.targetId);

      if (target) {
        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });

        window.history.replaceState(null, "", item.href);
      }
    }
  }

  function isItemActive(item: NavItem) {
    if (item.type === "anchor") return false;

    if (item.href === "/") {
      return pathname === "/";
    }

    return pathname.startsWith(item.href);
  }

  return (
    <header
  className={cn(
    "pointer-events-none inset-x-0 z-50 flex justify-center transition-all duration-300",
    isHomePage
      ? "fixed top-4 px-3 sm:top-5 sm:px-6"
      : "relative top-0 px-0"
  )}
>

      <nav
        aria-label="Primary navigation"
        className={cn(
  "pointer-events-auto border transition-all duration-300 backdrop-blur-xl",
  isHomePage
    ? cn(
        "w-full max-w-2xl rounded-2xl px-3 py-2 lg:w-fit lg:max-w-[calc(100vw-2rem)] lg:px-4",
        scrolled
          ? "border-white/60 bg-white/90 shadow-[0_10px_35px_-12px_rgba(23,59,91,0.22)]"
          : "border-white/60 bg-white/65 shadow-[0_8px_30px_-12px_rgba(23,59,91,0.15)]"
      )
    : "w-full max-w-none rounded-none border-x-0 border-t-0 border-b-[#DCE5ED] bg-white/95 px-3 py-3 shadow-sm sm:px-6 lg:px-8"
)}
      >
        <div
  className={cn(
    "mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8",
    isHomePage && "lg:w-auto lg:px-0"
  )}
>
          {/* Logo */}
          <Link
            href="/"
            onClick={closeMobileMenu}
            aria-label="DocSphere Home"
            className="shrink-0"
          >
            <Image
              src="/logo.png"
              alt="DocSphere"
              width={280}
              height={120}
              priority
              className="h-10 w-auto object-contain"
            />
          </Link>

          {/* Desktop Navigation */}
          <ul className="hidden items-center gap-0.5 lg:flex">
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(item);

              return (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    onClick={(event) => handleNavClick(event, item)}
                    className={cn(
                      "inline-flex items-center whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#52718C]",
                      active
                        ? "bg-[#EAF1F7] text-[#173B5B]"
                        : "text-[#354F66] hover:bg-[#F0F4F8] hover:text-[#173B5B]"
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Desktop Authentication */}
          <div className="hidden items-center gap-2 border-l border-[#DCE5ED] pl-3 lg:flex">
  <Link
    href="/login"
    className="inline-flex h-9 items-center justify-center rounded-xl px-3.5 text-sm font-semibold text-[#173B5B] transition-colors hover:bg-[#F0F4F8]"
  >
    Login
  </Link>

  <Link
    href="/register"
    className="inline-flex h-9 items-center justify-center rounded-xl bg-[#08B9D1] px-4 text-sm font-semibold text-[#10364B] shadow-sm transition-colors hover:bg-[#079CB3]"
  >
    Register
  </Link>
</div>

          {/* Mobile Menu Toggle */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={
              mobileMenuOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            onClick={() =>
              setOpenForPath((previous) =>
                previous === pathname ? null : pathname
              )
            }
            className="size-9 shrink-0 rounded-xl text-[#173B5B] hover:bg-[#F0F4F8] lg:hidden"
          >
            {mobileMenuOpen ? (
              <X className="size-5" />
            ) : (
              <Menu className="size-5" />
            )}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div
            id="mobile-nav-menu"
            className="mt-3 border-t border-[#DCE5ED] pt-3 lg:hidden"
          >
            <ul className="flex flex-col gap-1">
              {NAV_ITEMS.map((item) => {
                const active = isItemActive(item);

                return (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      onClick={(event) => handleNavClick(event, item)}
                      className={cn(
                        "flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-[#EAF1F7] text-[#173B5B]"
                          : "text-[#354F66] hover:bg-[#F0F4F8]"
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Mobile Authentication */}
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#DCE5ED] pt-3">
  <Link
    href="/login"
    onClick={closeMobileMenu}
    className="flex h-10 items-center justify-center rounded-xl border border-[#DCE5ED] bg-white text-sm font-semibold text-[#173B5B] transition-colors hover:bg-[#F0F4F8]"
  >
    Login
  </Link>

  <Link
    href="/register"
    onClick={closeMobileMenu}
    className="flex h-10 items-center justify-center rounded-xl bg-[#08B9D1] text-sm font-semibold text-[#10364B] transition-colors hover:bg-[#079CB3]"
  >
    Register
  </Link>
</div>
          </div>
        )}
      </nav>
    </header>
  );
}
