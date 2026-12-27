"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, LayoutDashboard, LogOut, Menu, UserRound, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { authClient, useSession } from "@/lib/auth-client";
import { normalizeRole, type UserRole } from "@/lib/auth-role";
import { useDoctorProfileImage } from "@/lib/doctor-profile-image";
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

const PROFILE_ROUTE = "/profile";

function getDashboardRoute(role: UserRole | null) {
  if (role === "admin") return "/dashboard/admin/analytics";
  if (role === "operator") return "/dashboard/operator";
  return "/dashboard/patient";
}

function getRoleLabel(role: UserRole | null) {
  if (role === "admin") return "Admin";
  if (role === "operator") return "Doctor";
  if (role === "user") return "Patient";
  return null;
}

function getFirstName(name: string | null | undefined) {
  const trimmed = name?.trim();
  if (!trimmed) return "Account";
  return trimmed.split(/\s+/)[0] || "Account";
}

function getInitials(name: string | null | undefined, email: string | null | undefined) {
  const source = name?.trim() || email?.trim() || "U";
  const parts = source
    .split(/[\s@._-]+/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function UserAvatar({
  name,
  email,
  image,
  sizeClassName,
  textClassName,
}: {
  name: string | null | undefined;
  email: string | null | undefined;
  image: string | null | undefined;
  sizeClassName: string;
  textClassName: string;
}) {
  const [failedImageSrc, setFailedImageSrc] = React.useState<string | null>(null);
  const showImage = !!image && failedImageSrc !== image;

  if (showImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- avatar URLs may be external (e.g. Google) and remotePatterns are not configured.
      <img
        src={image}
        alt={name?.trim() || "User profile"}
        width={36}
        height={36}
        className={cn("rounded-full object-cover ring-1 ring-[#DCE5ED]", sizeClassName)}
        onError={() => setFailedImageSrc(image)}
        referrerPolicy="no-referrer"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-[#EAF1F7] font-semibold text-[#173B5B] ring-1 ring-[#DCE5ED]",
        sizeClassName,
        textClassName,
      )}
    >
      {getInitials(name, email)}
    </span>
  );
}

function AuthAreaSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="hidden items-center gap-2 border-l border-[#DCE5ED] pl-3 lg:flex"
    >
      <div className="h-9 w-9 animate-pulse rounded-full bg-[#EAF1F7]" />
      <div className="h-4 w-16 animate-pulse rounded bg-[#EAF1F7]" />
    </div>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const isHomePage = pathname === "/";
  const { data: session, isPending } = useSession();

  const [openForPath, setOpenForPath] = React.useState<string | null>(null);
  const [scrolled, setScrolled] = React.useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = React.useState(false);
  const [signingOut, setSigningOut] = React.useState(false);

  const profileMenuRef = React.useRef<HTMLDivElement | null>(null);
  const mobileMenuOpen = openForPath === pathname;
  const user = session?.user;
  const isAuthenticated = !!user;
  const role = normalizeRole(user?.role);
  const doctorImage = useDoctorProfileImage(role === "operator", user?.id);
  const dashboardRoute = getDashboardRoute(role);
  const roleLabel = getRoleLabel(role);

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
    if (!mobileMenuOpen && !profileMenuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setProfileMenuOpen(false);
        closeMobileMenu();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen, profileMenuOpen, closeMobileMenu]);

  React.useEffect(() => {
    if (!profileMenuOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (!profileMenuRef.current?.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, [profileMenuOpen]);


  function handleNavClick(
    event: React.MouseEvent<HTMLAnchorElement>,
    item: NavItem,
  ) {
    closeMobileMenu();
    setProfileMenuOpen(false);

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

  async function handleSignOut() {
    setSigningOut(true);
    setProfileMenuOpen(false);
    closeMobileMenu();

    try {
      await authClient.signOut();
      toast.success("Logged out successfully.");
    } finally {
      setSigningOut(false);
      router.push("/login");
      router.refresh();
    }
  }

  function handleProfileNavigation() {
    setProfileMenuOpen(false);
    closeMobileMenu();
    router.push(PROFILE_ROUTE);
  }

  return (
    <header
      className={cn(
        "pointer-events-none inset-x-0 z-50 flex justify-center transition-all duration-300",
        isHomePage
          ? "fixed top-4 px-3 sm:top-5 sm:px-6"
          : "relative top-0 px-0",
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
                  : "border-white/60 bg-white/65 shadow-[0_8px_30px_-12px_rgba(23,59,91,0.15)]",
              )
            : "w-full max-w-none rounded-none border-x-0 border-t-0 border-b-[#DCE5ED] bg-white/95 px-3 py-3 shadow-sm sm:px-6 lg:px-8",
        )}
      >
        <div
          className={cn(
            "mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8",
            isHomePage && "lg:w-auto lg:px-0",
          )}
        >
          {/* Logo */}
          <Link
            href="/"
            onClick={() => {
              closeMobileMenu();
              setProfileMenuOpen(false);
            }}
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
                        : "text-[#354F66] hover:bg-[#F0F4F8] hover:text-[#173B5B]",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Desktop Authentication / Profile */}
          {isPending ? (
            <AuthAreaSkeleton />
          ) : isAuthenticated && user ? (
            <div className="relative hidden border-l border-[#DCE5ED] pl-3 lg:block" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((value) => !value)}
                aria-haspopup="menu"
                aria-expanded={profileMenuOpen}
                aria-label="Open account menu"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#1e4f72]/20 bg-gradient-to-r from-[#0f2f49] to-[#1a4f73] px-2.5 py-1.5 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_rgba(15,47,73,0.9)] transition-all hover:from-[#133b5c] hover:to-[#216187] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
              >
                <span className="rounded-full ring-2 ring-cyan-300/50 ring-offset-1 ring-offset-[#133b5c]">
                  <UserAvatar
                    name={user.name}
                    email={user.email}
                    image={role === "operator" ? doctorImage : user.image}
                    sizeClassName="h-8 w-8"
                    textClassName="text-[11px]"
                  />
                </span>
                <span className="max-w-[120px] truncate">{getFirstName(user.name)}</span>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 text-cyan-100/90 transition-transform",
                    profileMenuOpen && "rotate-180",
                  )}
                />
              </button>

              {profileMenuOpen && (
                <div
                  role="menu"
                  aria-label="Account menu"
                  className="absolute right-0 top-[calc(100%+10px)] z-50 w-56 rounded-xl border border-[#DCE5ED] bg-white p-1.5 shadow-[0_12px_30px_-12px_rgba(23,59,91,0.28)]"
                >
                  <div className="border-b border-[#E7EDF3] px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-[#173B5B]">
                        {user.name || "DocSphere User"}
                      </p>
                      {roleLabel && (
                        <span className="inline-flex shrink-0 items-center rounded-full bg-[#EAF1F7] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#173B5B]">
                          {roleLabel}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[#52718C]">{user.email}</p>
                  </div>

                  <Link
                    href={dashboardRoute}
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      closeMobileMenu();
                    }}
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#354F66] transition-colors hover:bg-[#F0F4F8] hover:text-[#173B5B]"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleProfileNavigation}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#354F66] transition-colors hover:bg-[#F0F4F8] hover:text-[#173B5B]"
                  >
                    <UserRound className="h-4 w-4" />
                    My Profile
                  </button>

                  <div className="my-1 h-px bg-[#E7EDF3]" />

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-[#B42318] transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <LogOut className="h-4 w-4" />
                    {signingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 border-l border-[#DCE5ED] pl-3 lg:flex">
              <Link
                href="/login"
                className="inline-flex h-9 items-center justify-center rounded-xl px-3.5 text-sm font-semibold text-[#173B5B] transition-colors hover:bg-[#F0F4F8]"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="inline-flex h-9 items-center justify-center rounded-xl bg-[#084e8b] px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#106ec0]"
              >
                Register
              </Link>
            </div>
          )}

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
                previous === pathname ? null : pathname,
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
                          : "text-[#354F66] hover:bg-[#F0F4F8]",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Mobile Authentication / Profile */}
            <div className="mt-3 border-t border-[#DCE5ED] pt-3">
              {isPending ? (
                <div className="flex items-center gap-3 px-1 py-2" aria-hidden="true">
                  <div className="h-10 w-10 animate-pulse rounded-full bg-[#EAF1F7]" />
                  <div className="space-y-2">
                    <div className="h-3 w-24 animate-pulse rounded bg-[#EAF1F7]" />
                    <div className="h-3 w-36 animate-pulse rounded bg-[#F0F4F8]" />
                  </div>
                </div>
              ) : isAuthenticated && user ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 rounded-xl border border-[#1e4f72]/20 bg-gradient-to-r from-[#0f2f49] to-[#1a4f73] px-3 py-3 shadow-[0_10px_24px_-14px_rgba(15,47,73,0.95)]">
                    <span className="rounded-full ring-2 ring-cyan-300/50 ring-offset-1 ring-offset-[#133b5c]">
                      <UserAvatar
                        name={user.name}
                        email={user.email}
                        image={role === "operator" ? doctorImage : user.image}
                        sizeClassName="h-10 w-10"
                        textClassName="text-xs"
                      />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-white">
                          {getFirstName(user.name)}
                        </p>
                        {roleLabel && (
                          <span className="inline-flex shrink-0 items-center rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-cyan-50 ring-1 ring-white/15">
                            {roleLabel}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-cyan-100/75">{user.email}</p>
                    </div>
                  </div>

                  <Link
                    href={dashboardRoute}
                    onClick={closeMobileMenu}
                    className="flex h-10 items-center gap-2 rounded-xl border border-[#DCE5ED] bg-white px-3 text-sm font-semibold text-[#173B5B] transition-colors hover:bg-[#F0F4F8]"
                  >
                    <LayoutDashboard className="h-4 w-4" />
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={handleProfileNavigation}
                    className="flex h-10 w-full items-center gap-2 rounded-xl border border-[#DCE5ED] bg-white px-3 text-left text-sm font-semibold text-[#173B5B] transition-colors hover:bg-[#F0F4F8]"
                  >
                    <UserRound className="h-4 w-4" />
                    My Profile
                  </button>

                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="flex h-10 w-full items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 text-left text-sm font-semibold text-[#B42318] transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <LogOut className="h-4 w-4" />
                    {signingOut ? "Logging out..." : "Logout"}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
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
              )}
            </div>
          </div>
        )}

      </nav>
    </header>
  );
}






