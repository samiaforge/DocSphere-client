
import Link from "next/link";
import { ArrowLeft, AlertCircle, RefreshCw } from "lucide-react";

import { DoctorProfileHeader } from "@/components/specialists-details/doctor-profile-header";
import { DoctorQualifications } from "@/components/specialists-details/doctor-qualifications";
import { PatientReviews } from "@/components/specialists-details/patient-reviews";
import { AppointmentBooking } from "@/components/specialists-details/appointment-booking";
import type { Specialist } from "@/lib/specialists";

interface DoctorDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

interface DoctorDetailsResponse {
  success: boolean;
  message: string;
  data?: Specialist;
}

async function getDoctorDetails(id: string): Promise<Specialist> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (!apiUrl) {
    throw new Error("API URL is not configured.");
  }

  const response = await fetch(
    `${apiUrl}/specialists/${encodeURIComponent(id)}`,
    {
      cache: "no-store",
    }
  );

  const result: DoctorDetailsResponse = await response.json();

  if (!response.ok || !result.success || !result.data) {
    throw new Error(result.message || "Unable to load doctor details.");
  }

  return result.data;
}

export default async function DoctorDetailsPage({
  params,
}: DoctorDetailsPageProps) {
  const { id } = await params;

  let specialist: Specialist;

  try {
    specialist = await getDoctorDetails(id);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong while loading doctor details.";

    return (
      <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-4 py-16 text-center">
        <div className="mb-4 rounded-full bg-destructive/10 p-4">
          <AlertCircle className="h-8 w-8 text-destructive" />
        </div>

        <h1 className="text-2xl font-bold">Doctor Not Found</h1>

        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {message}
        </p>

        <Link
          href="/find-specialists"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Specialists
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href="/find-specialists"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Specialists
        </Link>

        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          {/* Left Column */}
          <div className="space-y-6">
            <DoctorProfileHeader specialist={specialist} />

            <DoctorQualifications specialist={specialist} />
          </div>

          {/* Right Column */}
          <aside>
            <PatientReviews />
          </aside>
        </div>

        {/* Full Width Appointment Booking */}
        <div className="mt-8">
          <AppointmentBooking
  doctorName={specialist.name || "Doctor"}
  doctorId={specialist._id.toString()}
/>
        </div>
      </div>
    </main>
  );
}
