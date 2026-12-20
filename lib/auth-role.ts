import type { UserRole } from "@/types/user";

export type { UserRole };

const USER_ROLES = ["user", "operator", "admin"] as const;

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && USER_ROLES.some((role) => role === value);
}

export function normalizeRole(value: unknown): UserRole | null {
  if (typeof value === "string") {
    const role = value.trim().toLowerCase();
    return isUserRole(role) ? role : null;
  }

  // Better Auth returns a single string. The array branch is defensive only,
  // for unexpected session data from external adapters.
  if (Array.isArray(value)) {
    for (const candidate of value) {
      const role = normalizeRole(candidate);
      if (role === "admin" || role === "operator" || role === "user") {
        return role;
      }
    }
  }

  return null;
}
