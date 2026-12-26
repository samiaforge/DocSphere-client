
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Eye,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  Loader2,
  CalendarDays,
  ClipboardList,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const PAGE_SIZE = 10;

type AppointmentStatus =
  | "pending"
  | "in-progress"
  | "completed"
  | "cancelled";

type PaymentStatus = "paid" | "unpaid" | "failed" | "cancelled";

type Appointment = {
  _id: string;
  patient?: {
    name: string | null;
    email: string | null;
    profileImage: string | null;
  } | null;
  doctor?: {
    name: string | null;
    department: string | null;
    specialtyTitle?: string | null;
    clinicAffiliation?: string | null;
  } | null;
  date: string;
  startTime: string;
  endTime: string;
  mode: "online" | "in-person";
  consultationFeeBDT: number;
  paymentStatus: PaymentStatus;
  status: AppointmentStatus;
};

type AppointmentResponse = {
  data: Appointment[];
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage?: boolean;
    hasPrevPage?: boolean;
  };
};

function getErrorMessage(data: unknown) {
  if (
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    typeof data.message === "string"
  ) {
    return data.message;
  }

  return "Something went wrong. Please try again.";
}

function formatDate(date: string) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function formatFee(amount: number) {
  return `৳${Number(amount || 0).toLocaleString("en-BD")}`;
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

const paymentStyles: Record<string, string> = {
  paid: "bg-green-50 text-green-700 ring-green-200",
  unpaid: "bg-amber-50 text-amber-700 ring-amber-200",
  failed: "bg-red-50 text-red-700 ring-red-200",
  cancelled: "bg-gray-100 text-gray-600 ring-gray-200",
};

const statusStyles: Record<string, string> = {
  pending: "bg-gray-100 text-gray-700 ring-gray-200",
  "in-progress": "bg-blue-50 text-blue-700 ring-blue-200",
  completed: "bg-green-50 text-green-700 ring-green-200",
  cancelled: "bg-red-50 text-red-700 ring-red-200",
};

function getStatusLabel(status: AppointmentStatus) {
  if (status === "in-progress") return "IN PROGRESS";
  return status.toUpperCase();
}

export default function AdminBookingsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);

  const pollInFlight = useRef(false);

  const fetchAppointments = useCallback(async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
        setError("");
      }

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token not found.");
      }

      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      const response = await fetch(
        `${API_URL}/appointments/admin?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(getErrorMessage(result));
      }

      const responseData = result as AppointmentResponse;

      setAppointments(responseData.data ?? []);
      setTotal(responseData.meta?.total ?? 0);
      setTotalPages(responseData.meta?.totalPages ?? 1);
    } catch (err) {
      if (!silent) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load appointments."
        );
        setAppointments([]);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchAppointments();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [fetchAppointments]);

  // Refresh statuses automatically so clock-driven cancellations and
  // completions appear without a manual reload.
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState !== "visible" || pollInFlight.current) {
        return;
      }

      pollInFlight.current = true;
      void fetchAppointments(true).finally(() => {
        pollInFlight.current = false;
      });
    }, 30000);

    return () => window.clearInterval(interval);
  }, [fetchAppointments]);

  return (
    <div className="w-full min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Page Title and Search */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#173B5B]">
            All System Bookings
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor every patient appointment across all clinics and specialists.
          </p>
        </div>

        <div className="relative w-full lg:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search patient, doctor, dept..."
            className="h-11 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* Bookings Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Patient
                </th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Specialist
                </th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Schedule & Mode
                </th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Fee
                </th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Payment
                </th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Status
                </th>
                <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-blue-600" />
                    <p className="mt-3 text-sm text-gray-500">
                      Loading bookings...
                    </p>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <p className="text-sm text-red-600">{error}</p>
                    <button
                      onClick={() => void fetchAppointments()}
                      className="mt-3 text-sm font-semibold text-blue-600 hover:underline"
                    >
                      Try again
                    </button>
                  </td>
                </tr>
              ) : appointments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <ClipboardList className="mx-auto h-8 w-8 text-gray-300" />
                    <p className="mt-3 text-sm font-medium text-gray-700">
                      No bookings found
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Try another search term.
                    </p>
                  </td>
                </tr>
              ) : (
                appointments.map((appointment) => (
                  <tr
                    key={appointment._id}
                    className="transition-colors hover:bg-gray-50/70"
                  >
                    {/* Patient */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {appointment.patient?.profileImage ? (
                          <img
                            src={appointment.patient.profileImage}
                            alt={appointment.patient.name || "Patient"}
                            className="h-10 w-10 shrink-0 rounded-full border border-gray-200 object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">
                            {getInitials(
                              appointment.patient?.name || "Patient"
                            )}
                          </div>
                        )}

                        <div>
                          <p className="font-semibold text-[#173B5B]">
                            {appointment.patient?.name || "Unknown patient"}
                          </p>
                          <p className="mt-0.5 text-xs text-gray-500">
                            {appointment.patient?.email || "—"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Specialist */}
                    <td className="px-5 py-4">
                      <p className="font-semibold text-[#173B5B]">
                        {appointment.doctor?.name || "Unknown specialist"}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {appointment.doctor?.department || "—"}
                      </p>
                    </td>

                    {/* Schedule and Mode */}
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-gray-800">
                        {formatDate(appointment.date)}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {appointment.startTime} - {appointment.endTime}
                      </p>
                      <span className="mt-2 inline-flex rounded-md bg-blue-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-blue-700">
                        {appointment.mode === "online"
                          ? "Online"
                          : "In-Person"}
                      </span>
                    </td>

                    {/* Fee */}
                    <td className="px-5 py-4 text-sm font-semibold text-gray-800">
                      {formatFee(appointment.consultationFeeBDT)}
                    </td>

                    {/* Payment */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ring-1 ring-inset ${
                          paymentStyles[appointment.paymentStatus] ||
                          paymentStyles.unpaid
                        }`}
                      >
                        {appointment.paymentStatus || "unpaid"}
                      </span>
                    </td>

                    {/* Appointment Status */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ring-1 ring-inset ${
                          statusStyles[appointment.status] ||
                          statusStyles.pending
                        }`}
                      >
                        {getStatusLabel(appointment.status)}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedAppointment(appointment)
                          }
                          title="View booking"
                          aria-label="View booking details"
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-4 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Items per page:{" "}
            <span className="font-semibold text-gray-800">
              {PAGE_SIZE}
            </span>
            <span className="mx-2 text-gray-300">|</span>
            Total:{" "}
            <span className="font-semibold text-gray-800">{total}</span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            <span className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white">
              {page}
            </span>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Booking Details Modal */}
      {selectedAppointment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedAppointment(null);
            }
          }}
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Booking Details
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Appointment information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 rounded-xl bg-blue-50/70 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#173B5B]">
                <CalendarDays className="h-4 w-4" />
                Appointment Schedule
              </div>

              <p className="mt-3 text-sm font-semibold text-gray-900">
                {formatDate(selectedAppointment.date)}
              </p>
              <p className="mt-1 text-sm text-gray-600">
                {selectedAppointment.startTime} -{" "}
                {selectedAppointment.endTime}
              </p>
              <p className="mt-2 text-xs font-semibold uppercase text-blue-700">
                {selectedAppointment.mode === "online"
                  ? "Online Consultation"
                  : "In-Person Consultation"}
              </p>
            </div>

            <div className="mt-5 space-y-4">
              <DetailRow
                label="Patient"
                value={selectedAppointment.patient?.name || "Unknown patient"}
              />
              <DetailRow
                label="Patient Email"
                value={selectedAppointment.patient?.email || "—"}
              />
              <DetailRow
                label="Specialist"
                value={selectedAppointment.doctor?.name || "Unknown specialist"}
              />
              <DetailRow
                label="Department"
                value={selectedAppointment.doctor?.department || "—"}
              />
              <DetailRow
                label="Consultation Fee"
                value={formatFee(selectedAppointment.consultationFeeBDT)}
              />
              <DetailRow
                label="Payment Status"
                value={selectedAppointment.paymentStatus.toUpperCase()}
              />
              <DetailRow
                label="Appointment Status"
                value={getStatusLabel(selectedAppointment.status)}
              />
              <DetailRow
                label="Booking ID"
                value={selectedAppointment._id}
              />
            </div>

            <button
              type="button"
              onClick={() => setSelectedAppointment(null)}
              className="mt-7 h-11 w-full rounded-lg bg-[#173B5B] text-sm font-semibold text-white transition hover:bg-[#071623]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="shrink-0 text-sm text-gray-500">{label}</span>
      <span className="break-words text-right text-sm font-medium text-gray-900">
        {value}
      </span>
    </div>
  );
}
