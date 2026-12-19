
import Link from "next/link";
import {
  HeartPulse,
  Brain,
  Baby,
  Scan,
  Bone,
  Stethoscope,
} from "lucide-react";

import type { Department } from "@/lib/departments";

const departmentIcons = {
  "heart-pulse": HeartPulse,
  brain: Brain,
  baby: Baby,
  scan: Scan,
  bone: Bone,
  stethoscope: Stethoscope,
};

interface DepartmentCardsProps {
  departments: Department[];
  variant: "compact" | "detailed";
}

export function DepartmentCards({
  departments,
  variant,
}: DepartmentCardsProps) {
  if (departments.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-[#52718C]">
        No departments are currently available.
      </p>
    );
  }

  return (
    <div
      className={
        variant === "compact"
          ? "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
          : "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
      }
    >
      {departments.map((department) => {
        const Icon =
          departmentIcons[
            department.icon as keyof typeof departmentIcons
          ] ?? Stethoscope;

        return (
          <article
            key={department._id}
            className="group rounded-2xl border border-[#DCE5ED] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#52718C]/40 hover:shadow-lg"
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F2F6FA] text-[#173B5B]">
                  <Icon size={24} strokeWidth={1.8} />
                </div>

                <h3 className="font-semibold text-[#173B5B]">
                  {department.name}
                </h3>
              </div>

              {variant === "compact" ? (
                <span className="shrink-0 rounded-full bg-[#F2F6FA] px-3 py-1 text-xs font-semibold text-[#52718C]">
                  {department.verifiedDoctorCount}
                </span>
              ) : (
                <span className="shrink-0 rounded-full bg-[#F2F6FA] px-3 py-1.5 text-xs font-medium text-[#52718C]">
                  {department.verifiedDoctorCount} Verified Doctors
                </span>
              )}
            </div>

            <p className="mb-5 text-sm leading-6 text-[#52718C]">
              {department.description}
            </p>

            {variant === "detailed" && (
              <Link
                href={`/find-specialists?department=${encodeURIComponent(
                  department.name
                )}`}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#173B5B] transition-colors hover:text-[#08B9D1]"
              >
                Explore {department.name.toLowerCase()} specialists
                <span aria-hidden="true">→</span>
              </Link>
            )}
          </article>
        );
      })}
    </div>
  );
}
