
import { BadgeCheck, MapPin, BriefcaseMedical, Banknote } from "lucide-react";

import { SaveSpecialistButton } from "@/components/specialists-details/save-specialist-button";
import type { Specialist } from "@/lib/specialists";

interface DoctorProfileHeaderProps {
  specialist: Specialist;
}


export function DoctorProfileHeader({
  specialist,
}: DoctorProfileHeaderProps) {
    
  const doctorName = specialist.name || "Doctor";

const initials = doctorName
  .split(" ")
  .map((part) => part[0])
  .slice(0, 2)
  .join("")
  .toUpperCase();

  return (
    <section className="rounded-2xl border bg-card p-5 sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        {/* Profile Image */}
        <div className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-muted">
          {specialist.profileImagePath ? (
            <img
              src={specialist.profileImagePath}
              alt={doctorName}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-3xl font-semibold text-muted-foreground">
              {initials}
            </div>
          )}
        </div>

        {/* Doctor Information */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">
                {doctorName}
              </h1>

              {specialist.isVerifiedBadge && (
                <BadgeCheck
                  className="h-6 w-6 shrink-0 text-blue-600"
                  aria-label="Verified doctor"
                />
              )}
            </div>

            <SaveSpecialistButton doctorId={specialist._id} />
          </div>

          <p className="mt-1 text-base font-medium text-primary">
            {specialist.specialtyTitle}
          </p>

          <div className="mt-4 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <BriefcaseMedical className="h-4 w-4 shrink-0" />
              <span>{specialist.department}</span>
            </div>

            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0" />
              <span>{specialist.city}</span>
            </div>

            <div className="flex items-center gap-2">
              <BriefcaseMedical className="h-4 w-4 shrink-0" />
              <span>
                {specialist.yearsOfExperience} years of experience
              </span>
            </div>

            <div className="flex items-center gap-2">
  <Banknote className="h-4 w-4 shrink-0" />
  <span>
    Consultation Fee: ৳
    {specialist.consultationFeeBDT.toLocaleString("en-BD")}
  </span>
</div>
          </div>
        </div>
      </div>
    </section>
  );
}
