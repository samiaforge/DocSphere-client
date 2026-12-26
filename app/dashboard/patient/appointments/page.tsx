
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  ExternalLink,
  CalendarDays,
  Clock,
  Video,
  MapPin,
  CreditCard,
  XCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Loader2,
  Stethoscope,
  FileText,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { getApiAccessToken } from "@/lib/auth-token";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const PAGE_SIZE = 10;

type AppointmentStatus =
  | "pending"
  | "in-progress"
  | "completed"
  | "cancelled";

type PaymentStatus = "unpaid" | "paid" | "refunded";

interface PatientAppointment {
  _id: string;
  doctorId: string;
  slotId: string;
  clinicAffiliation?: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: "online" | "in-person";
  consultationFeeBDT: number;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  patientPhoneNumber?: string | null;
  reasonForVisit?: string | null;
  medicalHistory?: {
    url: string;
    fileName?: string;
    mimeType?: string;
  }[];
  notes?: string;
  meetingUrl: string | null;
  doctor: {
    _id: string;
    name: string | null;
    specialtyTitle: string;
    department: string;
    profileImagePath: string | null;
    city: string;
    clinicAffiliation: string | null;
  } | null;
  actions: {
    canPay: boolean;
    canCancel: boolean;
    canJoin: boolean;
  };
}

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

const INITIAL_META: PaginationMeta = {
  page: 1,
  limit: PAGE_SIZE,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

function formatDate(dateString: string) {
  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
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

function formatCurrency(amount: number) {
  return `৳${amount.toLocaleString("en-BD")}`;
}

function StatusBadge({ status }: { status: AppointmentStatus }) {
  const styles: Record<AppointmentStatus, string> = {
    pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
    "in-progress": "bg-blue-50 text-blue-700 ring-blue-600/20",
    completed: "bg-green-50 text-green-700 ring-green-600/20",
    cancelled: "bg-red-50 text-red-700 ring-red-600/20",
  };

  const labels: Record<AppointmentStatus, string> = {
    pending: "Pending",
    "in-progress": "In Progress",
    completed: "Completed",
    cancelled: "Cancelled",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function PaymentBadge({ status }: { status: PaymentStatus }) {
  const styles: Record<PaymentStatus, string> = {
    paid: "bg-green-50 text-green-700 ring-green-600/20",
    unpaid: "bg-amber-50 text-amber-700 ring-amber-600/20",
    refunded: "bg-gray-100 text-gray-600 ring-gray-500/20",
  };

  const labels: Record<PaymentStatus, string> = {
    paid: "Paid",
    unpaid: "Unpaid",
    refunded: "Refunded",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<PatientAppointment[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [meta, setMeta] = useState<PaginationMeta>(INITIAL_META);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] =
    useState<PatientAppointment | null>(null);

  const pollInFlight = useRef(false);

  const fetchAppointments = useCallback(async (silent = false) => {
    if (!API_URL) {
      if (!silent) {
        setError("API URL is not configured.");
        setLoading(false);
      }
      return;
    }

    if (!silent) {
      setLoading(true);
      setError("");
    }

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please log in to view your appointments.");
      }

      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (statusFilter) {
        params.set("status", statusFilter);
      }

      const response = await fetch(
        `${API_URL}/appointments/me?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to fetch appointments."
        );
      }

      setAppointments(Array.isArray(result.data) ? result.data : []);
      setMeta(result.meta ?? INITIAL_META);
    } catch (err) {
      if (!silent) {
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong."
        );
        setAppointments([]);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [page, search, statusFilter]);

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

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value);
    setPage(1);
  };

  const handlePay = async (appointmentId: string) => {
    if (!API_URL) return;

    setActionLoading(appointmentId);

    try {
      const token = await getApiAccessToken();

      const response = await fetch(`${API_URL}/payments/init`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ appointmentId }),
      });

      const result = await response.json().catch(() => ({} as Record<string, unknown>));

      const gatewayPageUrl = (result as {
        data?: { gateway?: { gatewayPageUrl?: unknown } };
      })?.data?.gateway?.gatewayPageUrl;

      if (typeof gatewayPageUrl !== "string" || !gatewayPageUrl) {
        throw new Error(
          (result as { message?: string })?.message ||
            "Could not initialize the payment session."
        );
      }

      const gatewayUrl = new URL(gatewayPageUrl);
      if (gatewayUrl.protocol !== "https:" && gatewayUrl.protocol !== "http:") {
        throw new Error("The payment gateway returned an invalid URL.");
      }

      // Redirect to SSLCommerz hosted gateway; payment status is confirmed only via server callback validation.
      window.location.assign(gatewayUrl.toString());
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not initialize the payment session."
      );
      setActionLoading(null);
    }
  };

  const handleCancel = (appointment: PatientAppointment) => {
    setCancelTarget(appointment);
  };

  const keepAppointment = () => {
    setCancelTarget(null);
  };

  const confirmCancellation = async () => {
    const appointment = cancelTarget;

    setCancelTarget(null);

    if (!API_URL || !appointment) return;

    const appointmentId = appointment._id;

    setActionLoading(appointmentId);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please log in first.");
      }

      const response = await fetch(
        `${API_URL}/appointments/${appointmentId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Cancellation failed.");
      }

      toast.success("Appointment cancelled successfully.");
      await fetchAppointments();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Cancellation failed."
      );
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Top Actions */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Patient Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#173B5B]">
            My Appointments
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your upcoming and previous consultations.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <Link
            href="/find-specialists"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Book Consultation
          </Link>

          <Link
            href="/dashboard/patient/prescriptions"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            <FileText className="h-4 w-4" />
            My Prescriptions
          </Link>

          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            <ExternalLink className="h-4 w-4" />
            View Public Site
          </Link>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_220px_auto]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => handleSearch(event.target.value)}
              placeholder="Search doctor name or symptoms..."
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => handleStatusFilter(event.target.value)}
            className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-primary"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <button
            type="button"
            onClick={() => void fetchAppointments()}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Appointments Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-2 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">
              Appointment List
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Your consultation bookings and payment details.
            </p>
          </div>

          <span className="text-sm text-gray-500">
            Total: <strong className="text-gray-900">{meta.total}</strong>
          </span>
        </div>

        {error ? (
          <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => void fetchAppointments()}
              className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50"
            >
              Try Again
            </button>
          </div>
        ) : loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading appointments...
          </div>
        ) : appointments.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <CalendarDays className="mb-3 h-10 w-10 text-gray-300" />
            <h3 className="font-semibold text-gray-900">
              No appointments found
            </h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              You do not have any appointments matching your search.
            </p>
            <Link
              href="/find-specialists"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              <Plus className="h-4 w-4" />
              Book Consultation
            </Link>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
           <table className="w-full min-w-[1100px] text-left">
              <thead className="bg-gray-50">
                <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-5 py-4">Specialist</th>
<th className="px-5 py-4">Schedule & Mode</th>
<th className="px-5 py-4">Fee</th>
<th className="px-5 py-4">Payment</th>
<th className="px-5 py-4">Status</th>
<th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {appointments.map((appointment) => {
                  const doctorName =
                    appointment.doctor?.name || "Specialist";

                  const clinic =
                    appointment.doctor?.clinicAffiliation ||
                    appointment.clinicAffiliation ||
                    appointment.doctor?.city ||
                    "Clinic information unavailable";

                  const isBusy = actionLoading === appointment._id;

                  return (
                    <tr
                      key={appointment._id}
                      className="align-middle transition hover:bg-gray-50/70"
                    >
                      {/* Specialist */}
                      <td className="px-5 py-5">
                        <div className="flex items-center gap-3">
                          {appointment.doctor?.profileImagePath ? (
                            <img
                              src={appointment.doctor.profileImagePath}
                              alt={doctorName}
                              className="h-11 w-11 shrink-0 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                              <Stethoscope className="h-5 w-5" />
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900">
                              {doctorName}
                            </p>
                            <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                              <MapPin className="h-3 w-3 shrink-0" />
                              <span className="max-w-[190px] truncate">
                                {clinic}
                              </span>
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Schedule & Mode */}
                      <td className="px-5 py-5">
                        <p className="flex items-center gap-2 text-sm font-medium text-gray-800">
                          <CalendarDays className="h-4 w-4 text-gray-400" />
                          {formatDate(appointment.date)}
                        </p>

                        <p className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                          <Clock className="h-3.5 w-3.5" />
                          {formatTime(appointment.startTime)} -{" "}
                          {formatTime(appointment.endTime)}
                        </p>

                        <span
                          className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                            appointment.mode === "online"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-purple-50 text-purple-700"
                          }`}
                        >
                          {appointment.mode === "online" ? (
                            <Video className="h-3.5 w-3.5" />
                          ) : (
                            <MapPin className="h-3.5 w-3.5" />
                          )}
                          {appointment.mode === "online"
                            ? "Online"
                            : "In-Person"}
                        </span>
                      </td>

                      {/* Fee */}
                      <td className="px-5 py-5">
                        <p className="font-semibold text-gray-900">
                          {formatCurrency(appointment.consultationFeeBDT)}
                        </p>
                      </td>

                      {/* Payment */}
<td className="px-5 py-5">
  <PaymentBadge status={appointment.paymentStatus} />
</td>

{/* Status */}
<td className="px-5 py-5">
  <StatusBadge status={appointment.status} />
</td>

                      {/* Actions */}
                      <td className="px-5 py-5">
                        <div className="flex flex-wrap items-center gap-2">
                          {appointment.actions.canJoin &&
                            appointment.mode === "online" &&
                            appointment.meetingUrl && (
                              <a
                                href={appointment.meetingUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-green-600 px-3 text-xs font-semibold text-white transition hover:bg-green-700"
                              >
                                <Video className="h-3.5 w-3.5" />
                                Join
                              </a>
                            )}

                          {appointment.actions.canPay && (
                            <button
                              type="button"
                              onClick={() =>
                                void handlePay(appointment._id)
                              }
                              disabled={isBusy}
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
                            >
                              {isBusy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <CreditCard className="h-3.5 w-3.5" />
                              )}
                              Pay
                            </button>
                          )}

                          {appointment.actions.canCancel && (
                            <button
                              type="button"
                              onClick={() =>
                                handleCancel(appointment)
                              }
                              disabled={isBusy}
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                            >
                              {isBusy ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <XCircle className="h-3.5 w-3.5" />
                              )}
                              Cancel
                            </button>
                          )}

                          {!appointment.actions.canJoin &&
                            !appointment.actions.canPay &&
                            !appointment.actions.canCancel && (
                              <span className="text-xs text-gray-400">
                                No actions available
                              </span>
                            )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex flex-col gap-4 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <span>Items per page:</span>
            <span className="font-semibold text-gray-900">
              {PAGE_SIZE}
            </span>
            <span className="mx-1 text-gray-300">|</span>
            <span>Total:</span>
            <span className="font-semibold text-gray-900">
              {meta.total}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!meta.hasPrevPage || loading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            <span className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground">
              {meta.page}
            </span>

            <button
              type="button"
              disabled={!meta.hasNextPage || loading}
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <AlertDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => {
          if (!open) keepAppointment();
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-red-50 text-red-600">
              <XCircle />
            </AlertDialogMedia>
            <AlertDialogTitle>Cancel Appointment?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this appointment?
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel onClick={keepAppointment}>
              Keep Appointment
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => void confirmCancellation()}
            >
              Confirm Cancellation
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

