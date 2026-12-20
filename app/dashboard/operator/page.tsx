import { redirect } from "next/navigation"

// The doctor role is stored as "operator" in Better Auth; this keeps the
// historical /dashboard/operator URL working while the Doctor dashboard lives
// at /dashboard/doctor.
export default function OperatorDashboardPage() {
  redirect("/dashboard/doctor")
}
