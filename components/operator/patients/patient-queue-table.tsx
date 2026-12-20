"use client";

import {
  Clock,
  Hospital,
  Mail,
  UserRound,
  Video,
} from "lucide-react";

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "in-progress"
  | "completed"
  | "cancelled";

export type PaymentStatus = "unpaid" | "paid" | "refunded";

export type QueuePatient = {
  name: string | null;
  email: string | null;
  profileImage: string | null;
};

export type OperatorAppointment = {
  _id: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: "online" | "in-person";
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  notes?: string;
  consultationFeeBDT: number;
  patient?: QueuePatient;
};

type PatientQueueTableProps = {
  appointments: OperatorAppointment[];
};

const appointmentStatusStyles: Record<AppointmentStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  "in-progress": "bg-purple-50 text-purple-700",
  completed: "bg-green-50 text-green-700",
  cancelled: "bg-red-50 text-red-700",
};

const paymentStatusStyles: Record<PaymentStatus, string> = {
  paid: "bg-green-50 text-green-700",
  unpaid: "bg-amber-50 text-amber-700",
  refunded: "bg-slate-100 text-slate-600",
};

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const formatTime = (time: string) => {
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
        <table className="w-full min-w-[980px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Patient
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Symptoms
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Schedule
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Mode
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Payment
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Status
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
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 align-middle">
                  <p className="line-clamp-2 max-w-[220px] text-sm text-gray-600">
                    {appointment.notes?.trim() || "No symptoms provided"}
                  </p>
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
                </td>

                <td className="whitespace-nowrap px-5 py-4 align-middle">
                  <span className="flex items-center gap-1.5 text-sm capitalize text-gray-600">
                    {appointment.mode === "online" ? (
                      <Video className="h-4 w-4 shrink-0 text-gray-400" />
                    ) : (
                      <Hospital className="h-4 w-4 shrink-0 text-gray-400" />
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
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
