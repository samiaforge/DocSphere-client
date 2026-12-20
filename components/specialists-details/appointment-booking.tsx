
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  Video,
  Hospital,
  Phone,
  FileText,
  RefreshCw,
} from "lucide-react";
import { normalizeRole } from "@/lib/auth-role";
import { authClient, useSession } from "@/lib/auth-client";

interface AppointmentBookingProps {
  doctorName: string;
  doctorId: string;
}

interface AvailableSlot {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  consultationFeeBDT: number;
  mode: "online" | "in-person";
  status: "available";
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getTodayDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function AppointmentBooking({
  doctorName,
  doctorId,
}: AppointmentBookingProps) {
  const [consultationType, setConsultationType] = useState<
    "online" | "in-person"
  >("online");

  const [appointmentDate, setAppointmentDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [reason, setReason] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { data: session, isPending: isSessionPending } = useSession();
  const role = normalizeRole(session?.user?.role);
  const isPatient = role === "user";
  const isRestrictedRole = role === "operator" || role === "admin";

  const fetchAvailableSlots = useCallback(async () => {
    if (!appointmentDate || !API_URL) {
      setSlots([]);
      return;
    }

    setLoadingSlots(true);
    setError("");
    setSelectedSlot("");

    try {
      const params = new URLSearchParams({
        doctorId,
        date: appointmentDate,
        mode: consultationType,
      });

      const response = await fetch(
        `${API_URL}/slots/available?${params.toString()}`
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load available slots.");
      }

      const slotData = Array.isArray(result.data)
        ? result.data
        : result.data?.data ?? [];

      setSlots(slotData);
    } catch (err) {
      setSlots([]);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading slots."
      );
    } finally {
      setLoadingSlots(false);
    }
  }, [doctorId, appointmentDate, consultationType]);

  useEffect(() => {
  const timer = window.setTimeout(() => {
    void fetchAvailableSlots();
  }, 0);

  return () => window.clearTimeout(timer);
}, [fetchAvailableSlots]);

  const handleBooking = async () => {
    if (!selectedSlot || !isPatient) return;

    setBookingLoading(true);
    setError("");
    setSuccess("");

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please log in to book an appointment.");
      }

      const response = await fetch(`${API_URL}/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          slotId: selectedSlot,
          notes: reason.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Appointment booking failed.");
      }

      setSuccess("Appointment booked successfully.");
      setSelectedSlot("");
      setReason("");
      setPhoneNumber("");
      await fetchAvailableSlots();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Appointment booking failed."
      );
    } finally {
      setBookingLoading(false);
    }
  };

  const isBookingDisabled =
    isSessionPending ||
    !isPatient ||
    !selectedSlot ||
    bookingLoading;

  const bookingButtonLabel = isSessionPending
    ? "Checking your account..."
    : isRestrictedRole
      ? "Only patients can book appointments"
      : !isPatient
        ? "Log in as a patient to book"
        : bookingLoading
          ? "Booking..."
          : "Book Appointment";

  return (
    <section className="space-y-6 rounded-2xl border bg-card p-5 sm:p-7">
      <div>
        <h2 className="text-xl font-bold">Book an Appointment</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Schedule a consultation with {doctorName}.
        </p>
      </div>

      <div>
        <h3 className="mb-3 font-semibold">1. Consultation Type</h3>

        <div className="grid gap-3 sm:grid-cols-2">
          {(["online", "in-person"] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setConsultationType(type)}
              className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                consultationType === type
                  ? "border-primary bg-primary/5"
                  : "hover:border-primary/50"
              }`}
            >
              {type === "online" ? (
                <Video className="h-5 w-5 text-primary" />
              ) : (
                <Hospital className="h-5 w-5 text-primary" />
              )}

              <div>
                <p className="font-medium">
                  {type === "online"
                    ? "Online Consultation"
                    : "In-person Visit"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {type === "online"
                    ? "Consult through video call"
                    : "Visit the clinic"}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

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
            setSelectedSlot("");
          }}
          min={getTodayDate()}
          className="w-full rounded-xl border bg-background p-3 text-sm outline-none focus:border-primary"
        />
      </div>

      <div>
        <h3 className="mb-3 flex items-center gap-2 font-semibold">
          <Clock className="h-5 w-5 text-primary" />
          3. Select Appointment Time
        </h3>

        {!appointmentDate ? (
          <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
            Please select an appointment date first.
          </p>
        ) : loadingSlots ? (
          <div className="flex items-center justify-center gap-2 rounded-xl border p-5 text-sm text-muted-foreground">
            <RefreshCw className="h-4 w-4 animate-spin" />
            Loading available slots...
          </div>
        ) : error && slots.length === 0 ? (
          <p className="rounded-xl border border-dashed p-4 text-sm text-red-600">
            {error}
          </p>
        ) : slots.length === 0 ? (
          <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
            No available slots for this date and consultation type.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {slots.map((slot) => (
              <button
                key={slot._id}
                type="button"
                onClick={() => setSelectedSlot(slot._id)}
                className={`rounded-xl border p-3 text-sm transition ${
                  selectedSlot === slot._id
                    ? "border-primary bg-primary/10 text-primary"
                    : "hover:border-primary/50"
                }`}
              >
                <span className="block font-semibold">
                  {formatTime(slot.startTime)}
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {formatTime(slot.endTime)}
                </span>
                <span className="mt-2 block font-medium">
                  ৳{slot.consultationFeeBDT}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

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

      {success && (
        <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {success}
        </p>
      )}

      {error && slots.length > 0 && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="button"
        disabled={isBookingDisabled}
        onClick={handleBooking}
        title={
          isRestrictedRole
            ? "Doctors and admins cannot book consultation slots."
            : undefined
        }
        className="w-full rounded-xl bg-primary px-5 py-3.5 font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {bookingButtonLabel}
      </button>
    </section>
  );
}
