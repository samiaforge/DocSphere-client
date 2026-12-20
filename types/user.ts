export type UserRole = "user" | "operator" | "admin"

/**
 * Roles a visitor can choose during self-registration. Admin accounts are
 * provisioned by the platform, never through the public form.
 */
export type RegistrationRole = Exclude<UserRole, "admin">

/**
 * Display-only shape of the authenticated user used by dashboard chrome.
 * The real session user comes from Better Auth and is structurally compatible.
 */
export type DashboardUser = {
  name?: string | null
  email?: string | null
  image?: string | null
}
