import { DepartmentCards } from "@/components/department-cards"
import { getDepartments } from "@/lib/departments"
import type { Department } from "@/lib/departments"

export default async function ClinicsDepartmentsPage() {
  let departments: Department[] = []

  try {
    departments = await getDepartments()
  } catch (error) {
    console.error("Failed to load departments:", error)
  }

  return (
    <main className="min-h-screen bg-white">
      <section className="px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 max-w-2xl sm:mb-12">
            <span className="mb-3 inline-block text-xs font-semibold tracking-[0.18em] text-[#285b85] uppercase sm:text-sm">
              Healthcare Specialties
            </span>

            <h1 className="text-3xl font-bold tracking-tight text-[#173B5B] sm:text-4xl">
              Clinics & Departments
            </h1>

            <p className="mt-3 text-sm leading-7 text-[#52718C] sm:mt-4 sm:text-base">
              Explore medical specialties and discover the healthcare services
              and specialist information available through DocSphere.
            </p>
          </div>

          <DepartmentCards departments={departments} variant="detailed" />
        </div>
      </section>
    </main>
  )
}
