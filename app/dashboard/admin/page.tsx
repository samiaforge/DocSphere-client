import { redirect } from "next/navigation"

/**
 * The admin workspace now opens on the Analytics page. Keeping this redirect
 * means existing links to `/dashboard/admin` (navbar, auth flow) still work
 * without rendering a separate Overview page.
 */
export default function AdminDashboardPage() {
  redirect("/dashboard/admin/analytics")
}
