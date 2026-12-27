"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Paperclip } from "lucide-react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  formatDate,
  formatTime,
  type AppointmentStatus,
  type OperatorAppointment,
} from "./patient-queue-table";

export type ConsultationProgressStatus =
  | "pending"
  | "in-progress"
  | "completed";

export type ConsultationFormValues = {
  appointmentStatus: ConsultationProgressStatus;
  attendanceMarked: boolean;
  diagnosis: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  advice?: string;
};

type ConsultationModalProps = {
  appointment: OperatorAppointment | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (
    appointmentId: string,
    values: ConsultationFormValues,
  ) => Promise<void>;
};

const PROGRESS_LABELS: Record<AppointmentStatus, string> = {
  pending: "Pending",
  "in-progress": "In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

/**
 * Forward-only progress options that mirror the server status rules:
 * pending -> in-progress -> completed, with cancelled being terminal.
 */
const PROGRESS_OPTIONS: Record<
  AppointmentStatus,
  ConsultationProgressStatus[]
> = {
  pending: ["pending", "in-progress"],
  "in-progress": ["in-progress", "completed"],
  completed: ["completed"],
  cancelled: [],
};

type ConsultationFormState = {
  appointmentStatus: AppointmentStatus;
  attendanceMarked: boolean;
  diagnosis: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  advice: string;
};

const buildInitialState = (
  appointment: OperatorAppointment,
): ConsultationFormState => ({
  appointmentStatus: appointment.status,
  attendanceMarked: Boolean(appointment.attendanceMarked),
  diagnosis: appointment.diagnosis ?? "",
  medicineName: "",
  dosage: "",
  frequency: "",
  duration: "",
  advice: appointment.consultationNotes ?? "",
});

export function ConsultationModal({
  appointment,
  open,
  onOpenChange,
  onSubmit,
}: ConsultationModalProps) {
  const [form, setForm] = useState<ConsultationFormState>(() =>
    appointment ? buildInitialState(appointment) : buildInitialState({
      _id: "",
      date: "",
      startTime: "",
      endTime: "",
      mode: "online",
      status: "pending",
      paymentStatus: "unpaid",
      consultationFeeBDT: 0,
    }),
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!appointment) return null;

  const isCancelled = appointment.status === "cancelled";
  const patientName = appointment.patient?.name?.trim() || "Unknown patient";
  const symptoms =
    appointment.reasonForVisit?.trim() ||
    appointment.notes?.trim() ||
    "No symptoms recorded";
  const medicalHistory = appointment.medicalHistory ?? [];

  const handleChange = <K extends keyof ConsultationFormState>(
    field: K,
    value: ConsultationFormState[K],
  ) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (isCancelled) {
      setError("Cancelled appointments cannot be consulted.");
      return;
    }

    const requiredFields: Array<[keyof ConsultationFormState, string]> = [
      ["diagnosis", "Clinical diagnosis"],
      ["medicineName", "Medicine"],
      ["dosage", "Dosage"],
      ["frequency", "Frequency"],
      ["duration", "Duration"],
    ];

    const missing = requiredFields.find(([field]) => {
      const value = form[field];
      return typeof value === "string" && value.trim().length === 0;
    });
    if (missing) {
      setError(`${missing[1]} is required.`);
      return;
    }

    setSubmitting(true);

    try {
      await onSubmit(appointment._id, {
        appointmentStatus: form.appointmentStatus as ConsultationProgressStatus,
        attendanceMarked: form.attendanceMarked,
        diagnosis: form.diagnosis.trim(),
        medicineName: form.medicineName.trim(),
        dosage: form.dosage.trim(),
        frequency: form.frequency.trim(),
        duration: form.duration.trim(),
        advice: form.advice.trim() || undefined,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Failed to save consultation. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-5 overflow-y-auto bg-white p-6 sm:max-w-[680px]">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-xl font-semibold text-[#173B5B]">
            Consultation Console — {patientName}
          </DialogTitle>

          <DialogDescription>
            {formatDate(appointment.date)} •{" "}
            {formatTime(appointment.startTime)} -{" "}
            {formatTime(appointment.endTime)} •{" "}
            {appointment.mode === "online" ? "Online" : "In-person"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Patient Info */}
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#173B5B]">
                Patient Info
              </p>

              <p className="text-xs text-gray-500">
                {appointment.patient?.email || "No email on file"}
                {appointment.patientPhoneNumber
                  ? ` • ${appointment.patientPhoneNumber}`
                  : ""}
              </p>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-600">Symptoms</p>
                <p className="mt-1 whitespace-pre-line break-words text-sm text-gray-800">
                  {symptoms}
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-xs font-semibold text-gray-600">
                  Medical History
                </p>

                {medicalHistory.length > 0 ? (
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {medicalHistory.map((document) => (
                      <a
                        key={document.url}
                        href={document.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={document.fileName ?? "Medical document"}
                        className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-blue-200 transition hover:bg-blue-50"
                      >
                        <Paperclip className="h-3 w-3" />
                        {document.fileName?.trim() || "Medical Document"}
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-gray-500">
                    No medical documents uploaded
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Consultation Progress */}
          <div className="space-y-2">
            <Label htmlFor="consultation-progress">
              Consultation Progress
            </Label>

            <select
              id="consultation-progress"
              value={form.appointmentStatus}
              onChange={(event) =>
                handleChange(
                  "appointmentStatus",
                  event.target.value as AppointmentStatus,
                )
              }
              disabled={submitting || isCancelled}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isCancelled ? (
                <option value="cancelled">Cancelled</option>
              ) : (
                PROGRESS_OPTIONS[appointment.status].map((status) => (
                  <option key={status} value={status}>
                    {PROGRESS_LABELS[status]}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Attendance */}
          <label
            htmlFor="attendance-present"
            className="flex items-center gap-2.5 text-sm font-medium text-gray-800"
          >
            <input
              id="attendance-present"
              type="checkbox"
              checked={form.attendanceMarked}
              onChange={(event) =>
                handleChange("attendanceMarked", event.target.checked)
              }
              disabled={submitting || isCancelled}
              className="h-4 w-4 rounded border-gray-300 accent-[#173B5B]"
            />
            Mark Patient Attendance Present
          </label>

          {/* Diagnosis */}
          <div className="space-y-2">
            <Label htmlFor="clinical-diagnosis">Clinical Diagnosis</Label>

            <Input
              id="clinical-diagnosis"
              value={form.diagnosis}
              onChange={(event) => handleChange("diagnosis", event.target.value)}
              placeholder="Enter clinical diagnosis"
              maxLength={500}
              required
              disabled={submitting || isCancelled}
            />
          </div>

          {/* Medicine & Dosage */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="medicine-name">Medicine</Label>

              <Input
                id="medicine-name"
                value={form.medicineName}
                onChange={(event) =>
                  handleChange("medicineName", event.target.value)
                }
                placeholder="e.g. Paracetamol"
                maxLength={200}
                required
                disabled={submitting || isCancelled}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dosage">Dosage</Label>

              <Input
                id="dosage"
                value={form.dosage}
                onChange={(event) => handleChange("dosage", event.target.value)}
                placeholder="e.g. 500 mg"
                maxLength={200}
                required
                disabled={submitting || isCancelled}
              />
            </div>
          </div>

          {/* Frequency & Duration */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="frequency">Frequency</Label>

              <Input
                id="frequency"
                value={form.frequency}
                onChange={(event) =>
                  handleChange("frequency", event.target.value)
                }
                placeholder="e.g. 3 times daily"
                maxLength={200}
                required
                disabled={submitting || isCancelled}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration</Label>

              <Input
                id="duration"
                value={form.duration}
                onChange={(event) => handleChange("duration", event.target.value)}
                placeholder="e.g. 5 days"
                maxLength={200}
                required
                disabled={submitting || isCancelled}
              />
            </div>
          </div>

          {/* Notes & Advice */}
          <div className="space-y-2">
            <Label htmlFor="consultation-notes">
              Consultation Notes & Advice
            </Label>

            <textarea
              id="consultation-notes"
              value={form.advice}
              onChange={(event) => handleChange("advice", event.target.value)}
              placeholder="Add advice, follow-up instructions or notes..."
              maxLength={2000}
              rows={3}
              disabled={submitting || isCancelled}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          {isCancelled && (
            <p
              role="alert"
              className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600"
            >
              Cancelled appointments cannot be consulted.
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600"
            >
              {error}
            </p>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={submitting || isCancelled}>
              {submitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {submitting ? "Saving..." : "Save Progress & Issue Rx"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
