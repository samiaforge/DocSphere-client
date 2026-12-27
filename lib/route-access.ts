import type { DashboardRole } from "@/types/dashboard";
import type { UserRole } from "@/types/user";

/**
 * Maps a Better Auth user role to the dashboard workspace that owns it.
 * Patients use the `patient` dashboard even though their account role is
 * `user`.
 */
export const DASHBOARD_ROLE_BY_USER_ROLE: Record<UserRole, DashboardRole> = {
  user: "patient",
  operator: "operator",
  admin: "admin",
};

/** Canonical dashboard entry URL for each user role. */
export const DASHBOARD_HOME_BY_USER_ROLE: Record<UserRole, string> = {
  user: "/dashboard/patient",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin/analytics",
};

/**
 * Auth-flow pages that must stay reachable without a session (otherwise an
 * unauthenticated visitor could never sign in).
 */
export const AUTH_PAGES = ["/login", "/register", "/forgot-password"] as const;

export function isAuthPage(pathname: string): boolean {
  return AUTH_PAGES.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

/**
 * Paths an unauthenticated visitor may access. Everything else is redirected
 * to `/login` by the proxy.
 */
export function isPublicPath(pathname: string): boolean {
  if (pathname === "/") return true;
  if (isAuthPage(pathname)) return true;

  // Public informational pages (and their subpaths).
  return ["/about", "/contact"].some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}
