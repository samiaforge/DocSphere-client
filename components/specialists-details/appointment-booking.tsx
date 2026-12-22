"use client";

import { type ChangeEvent, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Clock,
  Video,
  Hospital,
  Phone,
  FileText,
  RefreshCw,
  Paperclip,
  Upload,
  X,
} from "lucide-react";
import { normalizeRole } from "@/lib/auth-role";
import { authClient, useSession } from "@/lib/auth-client";
import { uploadImageToBackend, validateImageFile } from "@/lib/image-upload";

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

interface UploadedMedicalDocument {
  url: string;
  fileName: string;
  mimeType: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const MAX_MEDICAL_DOCUMENTS = 5;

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

function isValidPhoneNumber(value: string) {
  const digits = value.replace(/\D/g, "");
  return (
    value.length <= 20 &&
    /^\+?[0-9][0-9\s()-]*$/.test(value) &&
    digits.length >= 7 &&
    digits.length <= 15
  );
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
  const [medicalDocuments, setMedicalDocuments] = useState<
    UploadedMedicalDocument[]
  >([]);
  const [phoneError, setPhoneError] = useState("");
  const [reasonError, setReasonError] = useState("");
  const [documentError, setDocumentError] = useState("");
  const [uploadingDocument, setUploadingDocument] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();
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

  const handleDocumentUpload = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    // Allow selecting the same file again after removing it.
    event.target.value = "";
    if (!file) return;

    setDocumentError("");

    if (medicalDocuments.length >= MAX_MEDICAL_DOCUMENTS) {
      setDocumentError(
        `You can upload up to ${MAX_MEDICAL_DOCUMENTS} medical documents.`
      );
      return;
    }

    const validationError = validateImageFile(file);
    if (validationError) {
      setDocumentError(validationError);
      return;
    }

    setUploadingDocument(true);
    try {
      const url = await uploadImageToBackend(file);
      setMedicalDocuments((current) =>
        current.some((document) => document.url === url)
          ? current
          : [
              ...current,
              { url, fileName: file.name, mimeType: file.type },
            ]
      );
    } catch (err) {
      setDocumentError(
        err instanceof Error
          ? err.message
          : "Could not upload the medical document."
      );
    } finally {
      setUploadingDocument(false);
    }
  };

  const removeMedicalDocument = (url: string) => {
    setMedicalDocuments((current) =>
      current.filter((document) => document.url !== url)
    );
  };

  const handleBooking = async () => {
    if (!selectedSlot || !isPatient) return;

    const trimmedPhone = phoneNumber.trim();
    const trimmedReason = reason.trim();
    let hasFieldError = false;

    if (!trimmedPhone) {
      setPhoneError("Patient phone number is required.");
      hasFieldError = true;
    } else if (!isValidPhoneNumber(trimmedPhone)) {
      setPhoneError("Enter a valid phone number (7 to 15 digits).");
      hasFieldError = true;
    }

    if (!trimmedReason) {
      setReasonError("Reason for visit is required.");
      hasFieldError = true;
    }

    if (hasFieldError) return;

    setBookingLoading(true);
    setError("");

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
          patientPhoneNumber: trimmedPhone,
          reasonForVisit: trimmedReason,
          ...(medicalDocuments.length > 0
            ? {
                medicalHistory: medicalDocuments.map((document) => ({
                  url: document.url,
                  fileName: document.fileName,
                  mimeType: document.mimeType,
                })),
              }
            : {}),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        const details = Array.isArray(result.errors)
          ? result.errors.join(" ")
          : "";
        throw new Error(
          details || result.message || "Appointment booking failed."
        );
      }

      const appointmentId = result.data?._id;
      if (typeof appointmentId !== "string" || !appointmentId) {
        throw new Error(
          "Appointment was booked, but the appointment ID was missing."
        );
      }

      setSelectedSlot("");
      setReason("");
      setPhoneNumber("");
      setMedicalDocuments([]);
      setPhoneError("");
      setReasonError("");
      setDocumentError("");
      router.push(`/payment/${appointmentId}`);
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
    bookingLoading ||
    uploadingDocument;

  const bookingButtonLabel = isSessionPending
    ? "Checking your account..."
    : isRestrictedRole
      ? "Only patients can book appointments"
      : !isPatient
        ? "Log in as a patient to book"
        : uploadingDocument
          ? "Uploading document..."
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
            Patient Phone Number
            <span className="text-red-600" aria-hidden="true">
              *
            </span>
          </label>

          <input
            id="patient-phone"
            type="tel"
            inputMode="tel"
            value={phoneNumber}
            onChange={(event) => {
              setPhoneNumber(event.target.value);
              if (phoneError) setPhoneError("");
            }}
            placeholder="Enter your contact number"
            aria-required="true"
            aria-invalid={phoneError ? true : undefined}
            aria-describedby={phoneError ? "patient-phone-error" : undefined}
            className={`w-full rounded-xl border bg-background p-3 text-sm outline-none focus:border-primary ${
              phoneError ? "border-red-500" : ""
            }`}
          />

          {phoneError && (
            <p id="patient-phone-error" className="mt-1 text-xs text-red-600">
              {phoneError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="visit-reason"
            className="mb-2 flex items-center gap-2 text-sm font-medium"
          >
            <FileText className="h-4 w-4 text-primary" />
            Reason for Visit
            <span className="text-red-600" aria-hidden="true">
              *
            </span>
          </label>

          <textarea
            id="visit-reason"
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              if (reasonError) setReasonError("");
            }}
            placeholder="Briefly describe your health concern"
            rows={4}
            aria-required="true"
            aria-invalid={reasonError ? true : undefined}
            aria-describedby={reasonError ? "visit-reason-error" : undefined}
            className={`w-full resize-none rounded-xl border bg-background p-3 text-sm outline-none focus:border-primary ${
              reasonError ? "border-red-500" : ""
            }`}
          />

          {reasonError && (
            <p id="visit-reason-error" className="mt-1 text-xs text-red-600">
              {reasonError}
            </p>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-dashed p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium">
              <Paperclip className="h-4 w-4 text-primary" />
              Relevant Medical History
              <span className="text-xs font-normal text-muted-foreground">
                (optional)
              </span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Upload previous prescriptions or medical documents. PNG, JPEG,
              WebP or GIF, up to 5MB each.
            </p>
          </div>

          <label
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition hover:bg-muted ${
              uploadingDocument ||
              medicalDocuments.length >= MAX_MEDICAL_DOCUMENTS
                ? "cursor-not-allowed opacity-50"
                : ""
            }`}
          >
            <Upload className="h-4 w-4" />
            {uploadingDocument ? "Uploading..." : "Upload"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="sr-only"
              onChange={(event) => void handleDocumentUpload(event)}
              disabled={
                uploadingDocument ||
                medicalDocuments.length >= MAX_MEDICAL_DOCUMENTS
              }
            />
          </label>
        </div>

        {documentError && (
          <p className="mt-3 text-xs text-red-600">{documentError}</p>
        )}

        {medicalDocuments.length > 0 && (
          <ul className="mt-3 space-y-2">
            {medicalDocuments.map((document) => (
              <li
                key={document.url}
                className="flex items-center justify-between gap-3 rounded-lg bg-muted/60 px-3 py-2 text-sm"
              >
                <a
                  href={document.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 truncate font-medium text-primary hover:underline"
                  title={document.fileName}
                >
                  {document.fileName}
                </a>

                <button
                  type="button"
                  onClick={() => removeMedicalDocument(document.url)}
                  aria-label={`Remove ${document.fileName}`}
                  className="shrink-0 rounded-md p-1 text-muted-foreground transition hover:bg-background hover:text-red-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && slots.length > 0 && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <button
        type="button"
        disabled={isBookingDisabled}
        onClick={() => void handleBooking()}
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
