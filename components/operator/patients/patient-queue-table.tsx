"use client";

import {
  ClipboardList,
  Clock,
  Hospital,
  Mail,
  Paperclip,
  Phone,
  UserRound,
  Video,
} from "lucide-react";

export type AppointmentStatus =
  | "pending"
  | "in-progress"
  | "completed"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid" | "refunded";

export type QueuePatient = {
  name: string | null;
  email: string | null;
  profileImage: string | null;
};

export type MedicalDocumentReference = {
  url: string;
  fileName?: string;
  mimeType?: string;
};

export type OperatorAppointment = {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: "online" | "in-person";
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  patientPhoneNumber?: string | null;
  reasonForVisit?: string | null;
  medicalHistory?: MedicalDocumentReference[];
  notes?: string;
  attendanceMarked?: boolean;
  diagnosis?: string;
  consultationNotes?: string;
  meetingUrl?: string | null;
  consultationFeeBDT: number;
  patient?: QueuePatient;
};

type PatientQueueTableProps = {
  appointments: OperatorAppointment[];
  onConsult: (appointment: OperatorAppointment) => void;
};

const appointmentStatusStyles: Record<AppointmentStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  "in-progress": "bg-purple-50 text-purple-700",
  completed: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-700",
};

const paymentStatusStyles: Record<PaymentStatus, string> = {
  paid: "bg-green-50 text-green-700",
  unpaid: "bg-amber-50 text-amber-700",
  refunded: "bg-slate-100 text-slate-600",
};

export const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export const formatTime = (time: string) => {
  const [hours, minutes] = time.split(":");
  const date = new Date();
  date.setHours(Number(hours), Number(minutes));

  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const getInitials = (name: string | null) =>
  name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "?";

export function PatientQueueTable({
  appointments,
  onConsult,
}: PatientQueueTableProps) {
  if (appointments.length === 0) {
    return (
      <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-gray-200 bg-white px-4 py-12 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
          <UserRound className="h-6 w-6 text-gray-400" />
        </div>

        <h3 className="text-sm font-semibold text-gray-800">
          No patients in your queue
        </h3>

        <p className="mt-1 max-w-sm text-sm text-gray-500">
          Appointments booked by patients will appear here automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[1060px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Patient
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Symptoms
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Schedule & Mode
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Payment
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Status
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {appointments.map((appointment) => (
              <tr
                key={appointment._id}
                className="transition-colors hover:bg-gray-50/70"
              >
                <td className="px-5 py-4 align-middle">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">
                      {getInitials(appointment.patient?.name ?? null)}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-medium text-gray-800">
                        {appointment.patient?.name ?? "Unknown patient"}
                      </p>

                      <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-gray-500">
                        <Mail className="h-3 w-3 shrink-0" />
                        {appointment.patient?.email ?? "No email on file"}
                      </p>

                      {appointment.patientPhoneNumber && (
                        <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-gray-500">
                          <Phone className="h-3 w-3 shrink-0" />
                          {appointment.patientPhoneNumber}
                        </p>
                      )}
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 align-middle">
                  <p className="line-clamp-2 max-w-[220px] text-sm text-gray-600">
                    {appointment.reasonForVisit?.trim() ||
                      appointment.notes?.trim() ||
                      "No reason provided"}
                  </p>

                  {appointment.medicalHistory &&
                    appointment.medicalHistory.length > 0 && (
                      <div className="mt-1.5 flex max-w-[220px] flex-wrap gap-1.5">
                        {appointment.medicalHistory.map((document) => (
                          <a
                            key={document.url}
                            href={document.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            title={document.fileName ?? "Medical document"}
                            className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-1.5 py-0.5 text-[11px] font-medium text-blue-700 hover:bg-blue-100"
                          >
                            <Paperclip className="h-3 w-3" />
                            Document
                          </a>
                        ))}
                      </div>
                    )}
                </td>

                <td className="whitespace-nowrap px-5 py-4 align-middle">
                  <p className="font-medium text-gray-800">
                    {formatDate(appointment.date)}
                  </p>

                  <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
                    <Clock className="h-3 w-3 shrink-0" />
                    {formatTime(appointment.startTime)} -{" "}
                    {formatTime(appointment.endTime)}
                  </p>

                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                    {appointment.mode === "online" ? (
                      <Video className="h-3.5 w-3.5" />
                    ) : (
                      <Hospital className="h-3.5 w-3.5" />
                    )}
                    {appointment.mode === "online" ? "Online" : "In-person"}
                  </span>
                </td>

                <td className="whitespace-nowrap px-5 py-4 align-middle">
                  <span
                    className={`inline-flex min-h-7 items-center justify-center rounded-full px-3 text-xs font-medium capitalize ${
                      paymentStatusStyles[appointment.paymentStatus]
                    }`}
                  >
                    {appointment.paymentStatus}
                  </span>
                </td>

                <td className="whitespace-nowrap px-5 py-4 align-middle">
                  <span
                    className={`inline-flex min-h-7 items-center justify-center rounded-full px-3 text-xs font-medium capitalize ${
                      appointmentStatusStyles[appointment.status]
                    }`}
                  >
                    {appointment.status.replace("-", " ")}
                  </span>
                </td>

                <td className="whitespace-nowrap px-5 py-4 align-middle">
                  <div className="flex items-center gap-2">
                    {appointment.meetingUrl &&
                      appointment.mode === "online" && (
                        <a
                          href={appointment.meetingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Join Meeting"
                          aria-label="Join Meeting"
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-green-600 px-3 text-xs font-semibold text-white transition hover:bg-green-700"
                        >
                          <Video className="h-3.5 w-3.5" />
                          Join
                        </a>
                      )}

                    <button
                      type="button"
                      onClick={() => onConsult(appointment)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0c4372] px-3 text-xs font-semibold text-white transition hover:bg-[#10364B]"
                    >
                      <ClipboardList className="h-3.5 w-3.5" />
                      Consult & Rx
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
