
"use client";

import { useState } from "react";
import {
  CalendarDays,
  Clock,
  Video,
  Hospital,
  Phone,
  FileText,
} from "lucide-react";

import { normalizeRole } from "@/lib/auth-role";
import { useSession } from "@/lib/auth-client";

interface AppointmentBookingProps {
  doctorName: string;
}

export function AppointmentBooking({
  doctorName,
}: AppointmentBookingProps) {
  const [consultationType, setConsultationType] = useState<
    "online" | "in-person"
  >("online");

  const [appointmentDate, setAppointmentDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [reason, setReason] = useState("");

  const { data: session, isPending: isSessionPending } = useSession();
  const role = normalizeRole(session?.user?.role);
  const isRestrictedRole = role === "operator" || role === "admin";

  // Booking is only available to authenticated patients (`user` role).
  const bookingButtonLabel = isSessionPending
    ? "Checking your account…"
    : isRestrictedRole
      ? "Only patients can book appointments"
      : !session?.user
        ? "Log in as a patient to book"
        : "Booking will be available soon";

  return (
    <section className="space-y-6 rounded-2xl border bg-card p-5 sm:p-7">
      <div>
        <h2 className="text-xl font-bold">Book an Appointment</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Schedule a consultation with {doctorName}.
        </p>
      </div>

      {/* Consultation Type */}
      <div>
        <h3 className="mb-3 font-semibold">1. Consultation Type</h3>

        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setConsultationType("online")}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
              consultationType === "online"
                ? "border-primary bg-primary/5"
                : "hover:border-primary/50"
            }`}
          >
            <Video className="h-5 w-5 text-primary" />
            <div>
              <p className="font-medium">Online Consultation</p>
              <p className="text-xs text-muted-foreground">
                Consult through video call
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setConsultationType("in-person")}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
              consultationType === "in-person"
                ? "border-primary bg-primary/5"
                : "hover:border-primary/50"
            }`}
          >
            <Hospital className="h-5 w-5 text-primary" />
            <div>
              <p className="font-medium">In-person Visit</p>
              <p className="text-xs text-muted-foreground">
                Visit the clinic
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Appointment Date */}
      <div>
        <label
          htmlFor="appointment-date"
          className="mb-3 flex items-center gap-2 font-semibold"
        >
          <CalendarDays className="h-5 w-5 text-primary" />
          2. Select Appointment Date
        </label>

        <input
          id="appointment-date"
          type="date"
          value={appointmentDate}
          onChange={(event) => {
            setAppointmentDate(event.target.value);
            setSelectedTime("");
          }}
          min={new Date().toISOString().split("T")[0]}
          className="w-full rounded-xl border bg-background p-3 text-sm outline-none focus:border-primary"
        />
      </div>

      {/* Available Time */}
      <div>
        <h3 className="mb-3 flex items-center gap-2 font-semibold">
          <Clock className="h-5 w-5 text-primary" />
          3. Select Appointment Time
        </h3>

        <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
          {appointmentDate
            ? "Available time slots will appear here once doctor availability is connected."
            : "Please select an appointment date first."}
        </p>
      </div>

      {/* Patient Information */}
      <div className="space-y-4">
        <h3 className="font-semibold">4. Patient Information</h3>

        <div>
          <label
            htmlFor="patient-phone"
            className="mb-2 flex items-center gap-2 text-sm font-medium"
          >
            <Phone className="h-4 w-4 text-primary" />
            Contact Number
          </label>

          <input
            id="patient-phone"
            type="tel"
            value={phoneNumber}
            onChange={(event) => setPhoneNumber(event.target.value)}
            placeholder="Enter your contact number"
            className="w-full rounded-xl border bg-background p-3 text-sm outline-none focus:border-primary"
          />
        </div>

        <div>
          <label
            htmlFor="visit-reason"
            className="mb-2 flex items-center gap-2 text-sm font-medium"
          >
            <FileText className="h-4 w-4 text-primary" />
            Reason for Visit
          </label>

          <textarea
            id="visit-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Briefly describe your health concern"
            rows={4}
            className="w-full resize-none rounded-xl border bg-background p-3 text-sm outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* Booking Button */}
      <button
        type="button"
        disabled
        aria-disabled="true"
        title={
          isRestrictedRole
            ? "Doctors and admins cannot book consultation slots."
            : undefined
        }
        className="w-full cursor-not-allowed rounded-xl bg-primary px-5 py-3.5 font-semibold text-primary-foreground opacity-60"
      >
        {bookingButtonLabel}
      </button>
    </section>
  );
}
