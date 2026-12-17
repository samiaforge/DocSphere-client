import { Building2 } from "lucide-react"
import { PagePlaceholder } from "@/components/PagePlaceholder"

export const metadata = {
  title: "Clinics & Departments | DocSphere",
  description:
    "Informational overview of medical departments and partner clinics available through DocSphere.",
}

const DEPARTMENTS = [
  {
    title: "Cardiology",
    detail: "Preventive heart care, cardiac diagnostics, and specialist cardiology consultations.",
  },
  {
    title: "Neurology",
    detail: "Brain, spine, and nervous system evaluation by verified neurological specialists.",
  },
  {
    title: "Pediatrics",
    detail: "Comprehensive infant, child, and adolescent clinical care and routine checkups.",
  },
  {
    title: "Dermatology",
    detail: "Clinical dermatology, skin health evaluations, and follow-up treatment plans.",
  },
  {
    title: "Orthopedics",
    detail: "Musculoskeletal, joint, and sports injury specialist consultations and care.",
  },
  {
    title: "General Medicine",
    detail: "Primary clinical assessments, preventive care, and specialist triage referrals.",
  },
]

export default function ClinicsDepartmentsPage() {
  return (
    <PagePlaceholder
      badge="Informational Directory"
      title="Clinics & Departments"
      description="Explore the clinical specialties and partner clinic affiliations available across DocSphere. This section is informational only — verified medical specialists (Doctors) operate consultation schedules on the platform."
      icon={Building2}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DEPARTMENTS.map((dept) => (
          <article
            key={dept.title}
            className="rounded-2xl border border-border bg-muted/45 p-5 transition-colors hover:border-sky-400/40 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-cyan-300/30"
          >
            <h2 className="text-base font-semibold text-[#285b85] dark:text-cyan-200">
              {dept.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{dept.detail}</p>
          </article>
        ))}
      </div>
    </PagePlaceholder>
  )
}
