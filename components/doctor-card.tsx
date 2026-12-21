
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, BriefcaseMedical, MapPin } from "lucide-react";

import type { Specialist } from "@/lib/specialists";

interface DoctorCardProps {
  specialist: Specialist;
}

export default function DoctorCard({ specialist }: DoctorCardProps) {
  return (
    <article className="group mx-auto w-full max-w-[350px] overflow-hidden rounded-[35px] border border-white bg-white/85 p-2.5 shadow-[0_12px_40px_rgba(23,59,91,0.10)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(23,59,91,0.15)]">
      {/* Image */}
      <div className="relative h-[340px] overflow-hidden rounded-[27px] bg-[#EAF3F8]">
        {specialist.profileImagePath ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={specialist.profileImagePath}
            alt={specialist.name || "Medical specialist"}
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl font-bold text-[#52718C]">
            {specialist.name?.charAt(0).toUpperCase() || "D"}
          </div>
        )}

        {/* White gradient fade */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent via-[55%] to-white" />

        {/* Name and specialty */}
        <div className="absolute inset-x-4 bottom-3">
          <h3 className="text-xl font-bold text-[#173B5B]">
            {specialist.name?.trim() || "Specialist"}
          </h3>

          <p className="mt-1 text-sm font-semibold text-[#52718C]">
            {specialist.specialtyTitle}
          </p>
        </div>
      </div>

      {/* Doctor information */}
      <div className="px-3 pb-2 pt-3">
        <div className="space-y-2 text-xs text-[#52718C]">
          <div className="flex items-center gap-2">
            <BriefcaseMedical className="h-4 w-4 shrink-0" />
            <span className="min-w-0 flex-1 truncate">
              {specialist.department}
            </span>

            {specialist.isVerifiedBadge && (
              <span
                className="ml-auto inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold text-emerald-600"
                aria-label="Verified specialist"
              >
                <BadgeCheck className="h-4 w-4" />
                Verified
              </span>
              
            )}
          </div>

          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 shrink-0" />
            <span>{specialist.city}</span>
          </div>
        </div>

        {/* Experience, fee and button */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
          <div className="flex items-center gap-3">
            <div>
              <p className="text-sm font-bold text-[#173B5B]">
                {specialist.yearsOfExperience}+
              </p>
              <p className="text-[10px] text-gray-400">Years Exp.</p>
            </div>

            <div className="h-7 w-px bg-gray-200" />

            <div>
              <p className="text-sm font-bold text-[#173B5B]">
                ৳{specialist.consultationFeeBDT.toLocaleString("en-US")}
              </p>
              <p className="text-[10px] text-gray-400">Consultation</p>
            </div>
          </div>

          <Link
            href={`/find-specialists/${specialist._id}`}
            className="shrink-0 rounded-full bg-[#173B5B] px-4 py-2.5 text-xs font-bold text-white shadow-[0_3px_12px_rgba(23,59,91,0.12)] transition hover:bg-white hover:text-[#173B5B]"
          >
            View & Book →
          </Link>
        </div>
      </div>
    </article>
  );
}
