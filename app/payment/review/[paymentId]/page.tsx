
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  LockKeyhole,
  Phone,
  Printer,
  Receipt,
  Stethoscope,
  UserRound,
  AlertCircle,
} from "lucide-react";

import { authClient, useSession } from "@/lib/auth-client";
import { normalizeRole } from "@/lib/auth-role";
import type { ApiEnvelope } from "@/types/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

type PaymentStatus =
  | "unpaid"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded";

interface PaymentDetail {
  _id: string;
  appointmentId: string;
  patientUserId: string;
  transactionId: string;
  provider: string;
  status: PaymentStatus;
  amountBDT: number;
  createdAt?: string;
  updatedAt?: string;
  paidAt?: string | null;
}

interface AppointmentDetail {
  _id: string;
  patientUserId: string;
  date: string;
  startTime: string;
  endTime: string;
  consultationFeeBDT: number;
  patientPhoneNumber: string | null;
  patient?: {
    name: string | null;
    email: string | null;
  } | null;
  doctor: {
    name: string | null;
    department: string;
  } | null;
}

interface ReviewData {
  payment: PaymentDetail;
  appointment: AppointmentDetail;
}

type PageState =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; data: ReviewData };

function formatDate(value?: string | null) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(value: string) {
  const [hours, minutes] = value.split(":").map(Number);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) return value;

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

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs font-medium text-muted-foreground">
        {label}
      </dt>
      <dd className="break-words text-sm font-semibold text-[#173B5B]">
        {value}
      </dd>
    </div>
  );
}

function LoadingState() {
  return (
    <main className="flex min-h-screen items-center justify-center">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        Loading payment receipt...
      </div>
    </main>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-destructive" />
        <h1 className="mt-4 text-xl font-bold text-[#173B5B]">
          Unable to Load Payment Receipt
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>
        <Link
          href="/dashboard/patient/appointments"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          My Appointments
        </Link>
      </div>
    </main>
  );
}

export default function PaymentReviewPage() {
  const params = useParams<{ paymentId: string }>();
  const paymentId =
    typeof params.paymentId === "string" ? params.paymentId : "";

  const { data: session, isPending: isSessionPending } = useSession();

  const isAuthenticated = Boolean(session?.user);
  const role = normalizeRole(session?.user?.role);
  const isPatient = role === "user";
  const sessionUserId = session?.user?.id;

  const [state, setState] = useState<PageState>({
    kind: "loading",
  });

  const loadReview = useCallback(async () => {
    if (!OBJECT_ID_PATTERN.test(paymentId)) {
      setState({
        kind: "error",
        message: "Invalid payment ID.",
      });
      return;
    }

    if (!API_URL) {
      setState({
        kind: "error",
        message: "API URL is not configured.",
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
          message: "Please log in to view your payment receipt.",
        });
        return;
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      // Fetch payment information
      const paymentResponse = await fetch(
        `${API_URL}/payments/${encodeURIComponent(paymentId)}`,
        {
          headers,
          cache: "no-store",
        }
      );

      const paymentResult: ApiEnvelope<PaymentDetail> =
        await paymentResponse.json().catch(() => ({}));

      if (!paymentResponse.ok || !paymentResult.success || !paymentResult.data) {
        throw new Error(
          paymentResult.message || "Unable to load payment details."
        );
      }

      const payment = paymentResult.data;

      // Verify payment ownership
      if (
        sessionUserId &&
        payment.patientUserId !== sessionUserId
      ) {
        throw new Error("You are not allowed to view this payment.");
      }

      // Fetch related appointment information
      const appointmentResponse = await fetch(
        `${API_URL}/appointments/${encodeURIComponent(payment.appointmentId)}`,
        {
          headers,
          cache: "no-store",
        }
      );

      const appointmentResult: ApiEnvelope<AppointmentDetail> =
        await appointmentResponse.json().catch(() => ({}));

      if (
        !appointmentResponse.ok ||
        !appointmentResult.success ||
        !appointmentResult.data
      ) {
        throw new Error("Unable to load related appointment details.");
      }

      const appointment = appointmentResult.data;

      if (
        sessionUserId &&
        appointment.patientUserId !== sessionUserId
      ) {
        throw new Error("You are not allowed to view this appointment.");
      }

      setState({
        kind: "ready",
        data: { payment, appointment },
      });
    } catch (error) {
      setState({
        kind: "error",
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong.",
      });
    }
  }, [paymentId, sessionUserId]);

  useEffect(() => {
  if (isSessionPending || !isAuthenticated || !isPatient) return;

  const timer = window.setTimeout(() => {
    void loadReview();
  }, 0);

  return () => window.clearTimeout(timer);
}, [
  isSessionPending,
  isAuthenticated,
  isPatient,
  loadReview,
]);

  useEffect(() => {
    if (!isSessionPending && !isAuthenticated) {
      window.location.replace(
        `/login?next=${encodeURIComponent(`/payment/review/${paymentId}`)}`
      );
    }
  }, [isSessionPending, isAuthenticated, paymentId]);

  if (isSessionPending || !isAuthenticated) {
    return <LoadingState />;
  }

  if (!isPatient) {
    return (
      <ErrorState message="Only patients can view their payment receipts." />
    );
  }

  if (state.kind === "loading") return <LoadingState />;

  if (state.kind === "error") {
    return <ErrorState message={state.message} />;
  }

  const { payment, appointment } = state.data;

  const isPaid = payment.status === "paid";

  const patientName =
    appointment.patient?.name ||
    session?.user?.name ||
    "Not available";

  const patientPhone =
    appointment.patientPhoneNumber || "Not available";

  const doctorName =
    appointment.doctor?.name || "Not available";

  const department =
    appointment.doctor?.department || "Not available";

  const amount = payment.amountBDT;

  return (
    <main className="min-h-screen bg-background px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-3xl">

        <Link
          href="/dashboard/patient/appointments"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Appointments
        </Link>

        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">

          {/* Receipt Header */}
          <div className="border-b bg-primary/5 px-6 py-8 text-center sm:px-8">
            <div
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${
                isPaid
                  ? "bg-green-100 text-green-600"
                  : "bg-amber-100 text-amber-600"
              }`}
            >
              {isPaid ? (
                <CheckCircle2 className="h-9 w-9" />
              ) : (
                <Receipt className="h-9 w-9" />
              )}
            </div>

            <h1 className="mt-4 text-2xl font-bold text-[#173B5B]">
              {isPaid ? "Payment Receipt" : "Payment Details"}
            </h1>

            <p className="mt-2 text-sm text-muted-foreground">
              {isPaid
                ? "Your payment has been verified successfully."
                : "This payment has not been confirmed as paid."}
            </p>

            <span
              className={`mt-4 inline-flex rounded-full px-4 py-1.5 text-xs font-bold ${
                isPaid
                  ? "bg-green-100 text-green-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {payment.status.toUpperCase()}
            </span>
          </div>

          <div className="space-y-8 p-6 sm:p-8">

            {/* Patient Information */}
            <section>
              <div className="mb-5 flex items-center gap-2 border-b pb-3">
                <UserRound className="h-5 w-5 text-primary" />
                <h2 className="font-bold text-[#173B5B]">
                  Patient Information
                </h2>
              </div>

              <dl className="grid gap-5 sm:grid-cols-2">
                <DetailRow label="Patient Name" value={patientName} />
                <DetailRow label="Phone Number" value={patientPhone} />
              </dl>
            </section>

            {/* Appointment Information */}
            <section>
              <div className="mb-5 flex items-center gap-2 border-b pb-3">
                <Stethoscope className="h-5 w-5 text-primary" />
                <h2 className="font-bold text-[#173B5B]">
                  Appointment Information
                </h2>
              </div>

              <dl className="grid gap-5 sm:grid-cols-2">
                <DetailRow label="Doctor Name" value={doctorName} />
                <DetailRow label="Department" value={department} />
                <DetailRow
                  label="Appointment Date"
                  value={formatDate(appointment.date)}
                />
                <DetailRow
                  label="Start Time"
                  value={formatTime(appointment.startTime)}
                />
                <DetailRow
                  label="End Time"
                  value={formatTime(appointment.endTime)}
                />
              </dl>
            </section>

            {/* Transaction Information */}
            <section>
              <div className="mb-5 flex items-center gap-2 border-b pb-3">
                <CreditCard className="h-5 w-5 text-primary" />
                <h2 className="font-bold text-[#173B5B]">
                  Transaction Information
                </h2>
              </div>

              <dl className="grid gap-5 sm:grid-cols-2">
                <DetailRow
                  label="Transaction ID"
                  value={payment.transactionId}
                />
                <DetailRow
                  label="Payment Method"
                  value={payment.provider}
                />
                <DetailRow
                  label="Payment Date"
                  value={formatDate(payment.paidAt || payment.updatedAt)}
                />
                <DetailRow
                  label="Payment Created"
                  value={formatDate(payment.createdAt)}
                />
              </dl>
            </section>

            {/* Fee Summary */}
            <section className="rounded-xl border bg-muted/30 p-5">
              <h2 className="mb-4 font-bold text-[#173B5B]">
                Fee Summary
              </h2>

              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  Consultation Fee
                </span>
                <span className="font-semibold text-[#173B5B]">
                  {formatCurrency(appointment.consultationFeeBDT)}
                </span>
              </div>

              <div className="mt-4 flex justify-between border-t pt-4 text-base font-bold text-[#173B5B]">
                <span>Total Amount</span>
                <span>{formatCurrency(amount)}</span>
              </div>
            </section>

            <div className="flex flex-wrap gap-3 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                <Printer className="h-4 w-4" />
                Print Receipt
              </button>

              <Link
                href="/dashboard/patient/appointments"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border px-5 py-3 text-sm font-semibold text-[#173B5B] hover:bg-muted"
              >
                <CalendarDays className="h-4 w-4" />
                My Appointments
              </Link>
            </div>

            <p className="text-center text-xs text-muted-foreground">
              <LockKeyhole className="mr-1 inline h-3.5 w-3.5" />
              Payment information is retrieved from DocSphere's server.
            </p>

          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body {
            background: white !important;
          }

          main {
            min-height: auto !important;
            padding: 0 !important;
          }

          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </main>
  );
}
