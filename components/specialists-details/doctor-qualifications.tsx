
import { Award, BriefcaseMedical, GraduationCap } from "lucide-react";

import type { Specialist } from "@/lib/specialists";

interface DoctorQualificationsProps {
  specialist: Specialist;
}

export function DoctorQualifications({
  specialist,
}: DoctorQualificationsProps) {
  return (
    <section className="space-y-6 rounded-2xl border bg-card p-5 sm:p-6">
      {/* About Doctor */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <BriefcaseMedical className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">About Doctor</h2>
        </div>

        <p className="text-sm leading-7 text-muted-foreground">
          {specialist.professionalDescription ||
            "No professional description available."}
        </p>
      </div>

      {/* Qualifications */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <GraduationCap className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Qualifications</h2>
        </div>

        {specialist.qualifications?.length ? (
          <ul className="space-y-3">
            {specialist.qualifications.map((qualification, index) => (
              <li key={`${qualification}-${index}`} className="flex gap-3">
                <Award className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span className="text-sm text-muted-foreground">
                  {qualification}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            No qualifications available.
          </p>
        )}
      </div>

      {/* Experience */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <BriefcaseMedical className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Professional Experience</h2>
        </div>

        <p className="text-sm text-muted-foreground">
          {specialist.yearsOfExperience} years of medical experience.
        </p>
      </div>
    </section>
  );
}
