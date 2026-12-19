
import { DepartmentCards } from "@/components/department-cards";
import { getDepartments } from "@/lib/departments";
import type { Department } from "@/lib/departments";

export default async function ClinicsDepartmentsPage() {
  let departments: Department[] = [];

  try {
    departments = await getDepartments();
  } catch (error) {
    console.error("Failed to load departments:", error);
  }

  return (
    <main className="min-h-screen bg-white">
      <section className="px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-left">
  <span className="mb-3 inline-block text-sm font-semibold uppercase tracking-wider text-[#52718C]">
    Healthcare Specialties
  </span>

  <h1 className="text-3xl font-bold tracking-tight text-[#173B5B] md:text-4xl">
    Clinics & Departments
  </h1>

  <p className="mt-4 max-w-2xl text-sm leading-7 text-[#52718C] md:text-base">
    Explore medical specialties and discover the healthcare
    services and specialist information available through
    DocSphere.
  </p>
</div>

          <DepartmentCards
            departments={departments}
            variant="detailed"
          />
        </div>
      </section>
    </main>
  );
}
