import { Stethoscope } from "lucide-react"
import { PagePlaceholder } from "@/components/PagePlaceholder"

export const metadata = {
  title: "Find Specialists | DocSphere",
  description: "Explore verified medical specialists across departments and cities on DocSphere.",
}

export default async function FindSpecialistsPage({ searchParams }) {
  const resolvedParams = await searchParams
  const specialty = typeof resolvedParams?.specialty === "string" ? resolvedParams.specialty.trim() : ""
  const city = typeof resolvedParams?.city === "string" ? resolvedParams.city.trim() : ""
  const hasFilters = Boolean(specialty || city)

  return (
    <PagePlaceholder
      badge="Specialist Directory"
      title="Find Specialists"
      description="This page will display verified medical specialists with compound filtering by department, city, and consultation fee once backend APIs are connected."
      icon={Stethoscope}
      highlights={[
        {
          title: "Department Filtering",
          detail: "Filter specialists across Cardiology, Neurology, Pediatrics, Dermatology, Orthopedics, and General Medicine.",
        },
        {
          title: "Transparent Pricing",
          detail: "Compare consultation fees across in-person clinic visits and online video appointments.",
        },
        {
          title: "Real-Time Slot Availability",
          detail: "Inspect open consultation windows with double-booking prevention before confirming.",
        },
      ]}
    >
      <div className="rounded-2xl border border-border bg-muted/50 p-5 dark:border-cyan-300/20 dark:bg-[#040c1d]/80">
        <p className="text-xs font-semibold tracking-wider text-[#285b85] uppercase dark:text-cyan-300">
          Current Search Parameters
        </p>
        {hasFilters ? (
          <div className="mt-3 flex flex-wrap gap-3 text-sm">
            {specialty ? (
              <span className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-1.5 text-slate-700 dark:border-cyan-300/25 dark:bg-cyan-400/10 dark:text-cyan-100">
                Specialty:{" "}
                <strong className="font-semibold text-foreground dark:text-white">{specialty}</strong>
              </span>
            ) : null}
            {city ? (
              <span className="rounded-xl border border-sky-200 bg-sky-50 px-3.5 py-1.5 text-slate-700 dark:border-cyan-300/25 dark:bg-cyan-400/10 dark:text-cyan-100">
                City:{" "}
                <strong className="font-semibold text-foreground dark:text-white">{city}</strong>
              </span>
            ) : null}
          </div>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">
            No search filters applied yet. Use the Hero search bar on Home or wait for the live
            specialist catalog integration.
          </p>
        )}
      </div>
    </PagePlaceholder>
  )
}
