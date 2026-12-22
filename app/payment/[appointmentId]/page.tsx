"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  LockKeyhole,
  Phone,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { authClient, useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/auth-role";
import { getApiAccessToken } from "@/lib/auth-token";
import { DASHBOARD_HOME_BY_USER_ROLE } from "@/lib/route-access";
import type { ApiEnvelope } from "@/types/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

type AppointmentStatus = "pending" | "in-progress" | "completed" | "cancelled";
type PaymentStatus = "unpaid" | "paid" | "refunded";

interface AppointmentDetail {
  _id: string;
  patientUserId: string;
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
  patientPhoneNumber: string | null;
  reasonForVisit: string | null;
  meetingUrl: string | null;
  patient?: {
    name: string | null;
    email: string | null;
    profileImage: string | null;
  } | null;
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

interface PaymentInitiationResult {
  gateway: {
    provider: string;
    initialized: boolean;
    sessionKey: string | null;
    gatewayPageUrl: string;
  };
}

type SummaryState =
  | { kind: "loading" }
  | {
      kind: "error";
      message: string;
      canRetry: boolean;
      signInRequired: boolean;
    }
  | { kind: "forbidden"; message: string }
  | { kind: "ready"; appointment: AppointmentDetail };

function formatDate(dateString: string) {
  const [year, month, day] = dateString.split("-").map(Number);
  if (!year || !month || !day) return dateString;

  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return time;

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
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
        <dd className="mt-1 break-words text-sm font-semibold text-[#173B5B]">
          {value}
        </dd>
      </div>
    </div>
  );
}

function StateCard({
  icon: Icon,
  title,
  message,
  children,
}: {
  icon: LucideIcon;
  title: string;
  message: string;
  children?: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-2xl flex-col items-center px-4 py-16 text-center sm:px-6">
        <div className="mb-4 rounded-full bg-destructive/10 p-4">
          <Icon className="h-8 w-8 text-destructive" />
        </div>
        <h1 className="text-2xl font-bold text-[#173B5B]">{title}</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">{message}</p>
        {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
      </div>
    </main>
  );
}

function LoadingState({ label }: { label: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        {label}
      </div>
    </main>
  );
}

export default function PaymentSummaryPage() {
  const router = useRouter();
  const params = useParams<{ appointmentId: string }>();
  const appointmentId =
    typeof params.appointmentId === "string" ? params.appointmentId : "";
  const isValidAppointmentId = OBJECT_ID_PATTERN.test(appointmentId);

  const { data: session, isPending: isSessionPending } = useSession();
  const isAuthenticated = Boolean(session?.user);
  const role = normalizeRole(session?.user?.role);
  const isPatient = role === "user";
  const sessionUserId = session?.user?.id;

  const [state, setState] = useState<SummaryState>({ kind: "loading" });
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (isSessionPending || isAuthenticated) return;
    router.replace(
      `/login?next=${encodeURIComponent(`/payment/${appointmentId}`)}`
    );
  }, [isSessionPending, isAuthenticated, appointmentId, router]);

  const loadAppointment = useCallback(async () => {
    if (!isValidAppointmentId) {
      setState({
        kind: "error",
        message: "Invalid appointment ID.",
        canRetry: false,
        signInRequired: false,
      });
      return;
    }

    if (!API_URL) {
      setState({
        kind: "error",
        message: "API URL is not configured.",
        canRetry: false,
        signInRequired: false,
      });
      return;
    }

    setState({ kind: "loading" });

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        setState({
          kind: "error",
          message: "Please log in to view your payment summary.",
          canRetry: false,
          signInRequired: true,
        });
        return;
      }

      const response = await fetch(
        `${API_URL}/appointments/${encodeURIComponent(appointmentId)}`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }
      );

      const result: ApiEnvelope<AppointmentDetail> = await response
        .json()
        .catch(() => ({}));

      if (response.status === 401) {
        setState({
          kind: "error",
          message: "Your session has expired. Please log in again.",
          canRetry: false,
          signInRequired: true,
        });
        return;
      }

      if (response.status === 403) {
        setState({
          kind: "forbidden",
          message: "You do not have permission to view this appointment.",
        });
        return;
      }

      if (!response.ok || !result.success || !result.data) {
        setState({
          kind: "error",
          message:
            response.status === 404
              ? "Appointment not found or you do not have access to it."
              : result.message || "Failed to load appointment details.",
          canRetry: response.status !== 400,
          signInRequired: false,
        });
        return;
      }

      const appointment = result.data;

      // Defense-in-depth ownership check against the live session; the backend
      // already scopes the lookup to the authenticated patient.
      if (
        sessionUserId &&
        appointment.patientUserId &&
        String(appointment.patientUserId).toLowerCase() !==
          String(sessionUserId).toLowerCase()
      ) {
        setState({
          kind: "forbidden",
          message: "You can only view your own appointment payment summary.",
        });
        return;
      }

      setState({ kind: "ready", appointment });
    } catch (err) {
      setState({
        kind: "error",
        message:
          err instanceof Error
            ? err.message
            : "Something went wrong while loading the payment summary.",
        canRetry: true,
        signInRequired: false,
      });
    }
  }, [appointmentId, isValidAppointmentId, sessionUserId]);

  useEffect(() => {
    if (isSessionPending || !isAuthenticated || !isPatient) return;

    const timer = window.setTimeout(() => {
      void loadAppointment();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isSessionPending, isAuthenticated, isPatient, loadAppointment]);

  const handlePayNow = async () => {
    if (state.kind !== "ready" || !state.appointment.actions.canPay || !API_URL) {
      return;
    }

    setPaying(true);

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

      const result: ApiEnvelope<PaymentInitiationResult> = await response
        .json()
        .catch(() => ({}));

      const gatewayPageUrl = result.data?.gateway?.gatewayPageUrl;
      if (!response.ok || !result.success || !gatewayPageUrl) {
        throw new Error(
          result.message || "Could not initialize the payment session."
        );
      }

      const gatewayUrl = new URL(gatewayPageUrl);
      if (gatewayUrl.protocol !== "https:" && gatewayUrl.protocol !== "http:") {
        throw new Error("The payment gateway returned an invalid URL.");
      }

      window.location.assign(gatewayUrl.toString());
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not initialize the payment session."
      );
      setPaying(false);
    }
  };

  if (isSessionPending || !isAuthenticated) {
    return <LoadingState label="Checking your account..." />;
  }

  if (!isPatient) {
    return (
      <StateCard
        icon={LockKeyhole}
        title="Access Restricted"
        message="Only the patient who booked this appointment can view its payment summary."
      >
        <Link
          href={
            role
              ? DASHBOARD_HOME_BY_USER_ROLE[role]
              : "/"
          }
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
        >
          <ArrowLeft className="h-4 w-4" />
          Go to Your Dashboard
        </Link>
      </StateCard>
    );
  }

  if (!isValidAppointmentId) {
    return (
      <StateCard
        icon={AlertCircle}
        title="Invalid Appointment ID"
        message="This payment link contains an invalid appointment ID. Please check the URL or open your appointments."
      >
        <Link
          href="/dashboard/patient/appointments"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
        >
          <ArrowLeft className="h-4 w-4" />
          My Appointments
        </Link>
      </StateCard>
    );
  }

  if (state.kind === "loading") {
    return <LoadingState label="Loading payment summary..." />;
  }

  if (state.kind === "forbidden") {
    return (
      <StateCard
        icon={LockKeyhole}
        title="Access Denied"
        message={state.message}
      >
        <Link
          href="/dashboard/patient/appointments"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
        >
          <ArrowLeft className="h-4 w-4" />
          My Appointments
        </Link>
      </StateCard>
    );
  }

  if (state.kind === "error") {
    return (
      <StateCard
        icon={AlertCircle}
        title="Unable to Load Payment Summary"
        message={state.message}
      >
        {state.signInRequired && (
          <Link
            href={`/login?next=${encodeURIComponent(`/payment/${appointmentId}`)}`}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Sign In
          </Link>
        )}
        {state.canRetry && (
          <button
            type="button"
            onClick={() => void loadAppointment()}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
        )}
        <Link
          href="/dashboard/patient/appointments"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" />
          My Appointments
        </Link>
      </StateCard>
    );
  }

  const { appointment } = state;
  const hasValidFee =
    Number.isFinite(appointment.consultationFeeBDT) &&
    appointment.consultationFeeBDT > 0;
  const feeLabel = hasValidFee
    ? formatCurrency(appointment.consultationFeeBDT)
    : "Not available";
  const canPay = appointment.actions.canPay && hasValidFee;
  const patientName =
    appointment.patient?.name ?? session?.user?.name ?? "Not available";
  const patientPhone = appointment.patientPhoneNumber ?? "Not available";
  const doctorName = appointment.doctor?.name ?? "Not available";
  const department = appointment.doctor?.department || "Not available";

  const nonPayableMessage = !hasValidFee
    ? "Payment is unavailable because the consultation fee could not be verified."
    : appointment.paymentStatus === "paid"
      ? "This appointment has already been paid."
      : appointment.paymentStatus === "refunded"
        ? "This appointment was refunded and cannot be paid again."
        : "This appointment is no longer payable.";

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-10">
        <Link
          href="/dashboard/patient/appointments"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Appointments
        </Link>

        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-primary">
              DocSphere Payment
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#173B5B] sm:text-3xl">
              Appointment Payment Summary
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Verify your consultation details before proceeding to payment.
            </p>
          </div>
          <PaymentBadge status={appointment.paymentStatus} />
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex items-center gap-2 border-b pb-4">
              <CalendarDays className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold text-[#173B5B]">
                Appointment Details
              </h2>
            </div>

            <dl className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
              <DetailRow
                icon={UserRound}
                label="Patient Name"
                value={patientName}
              />
              <DetailRow
                icon={Phone}
                label="Patient Phone"
                value={patientPhone}
              />
              <DetailRow
                icon={Stethoscope}
                label="Doctor Name"
                value={doctorName}
              />
              <DetailRow
                icon={Building2}
                label="Department"
                value={department}
              />
              <DetailRow
                icon={CalendarDays}
                label="Appointment Date"
                value={formatDate(appointment.date)}
              />
              <DetailRow
                icon={Clock}
                label="Start Time"
                value={formatTime(appointment.startTime)}
              />
              <DetailRow
                icon={Clock}
                label="End Time"
                value={formatTime(appointment.endTime)}
              />
            </dl>
          </section>

          <section className="rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex items-center gap-2 border-b pb-4">
              <CreditCard className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold text-[#173B5B]">
                Payment Summary
              </h2>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Consultation Fee</span>
                <span className="font-semibold text-[#173B5B]">
                  {feeLabel}
                </span>
              </div>
              <div className="flex items-center justify-between border-t pt-3 text-base font-bold text-[#173B5B]">
                <span>Total Payable</span>
                <span>{feeLabel}</span>
              </div>
            </div>

            {canPay ? (
              <button
                type="button"
                onClick={() => void handlePayNow()}
                disabled={paying || !API_URL}
                className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#08B9D1] text-sm font-bold text-[#10364B] transition hover:bg-[#079CB3] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {paying ? (
                  <Loader2 className="size-5 animate-spin" />
                ) : (
                  <CreditCard className="size-5" />
                )}
                {paying
                  ? "Redirecting to payment gateway..."
                  : "Pay Now"}
              </button>
            ) : (
              <div
                className={`mt-6 flex items-start gap-3 rounded-xl border p-4 ${
                  appointment.paymentStatus === "paid"
                    ? "border-green-200 bg-green-50/60"
                    : "border-amber-200 bg-amber-50/60"
                }`}
              >
                {appointment.paymentStatus === "paid" ? (
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-700" />
                ) : (
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
                )}
                <div>
                  <p className="text-sm font-semibold text-[#173B5B]">
                    {nonPayableMessage}
                  </p>
                  <Link
                    href="/dashboard/patient/appointments"
                    className="mt-1 inline-block text-xs font-semibold text-primary hover:underline"
                  >
                    View your appointments
                  </Link>
                </div>
              </div>
            )}

            {canPay && (
              <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" />
                You will be redirected to SSLCommerz to complete payment securely.
              </p>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
