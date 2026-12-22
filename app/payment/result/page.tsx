"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, XCircle, AlertTriangle, ArrowRight } from "lucide-react";

type ResultStatus = "success" | "fail" | "cancel";

const CONTENT: Record<ResultStatus, { title: string; message: string; tone: "ok" | "warn" | "bad" }> = {
  success: {
    title: "Payment successful",
    message: "Your payment was verified and your appointment is marked as paid.",
    tone: "ok",
  },
  fail: {
    title: "Payment failed",
    message: "The payment could not be completed. No paid appointment was overwritten.",
    tone: "bad",
  },
  cancel: {
    title: "Payment cancelled",
    message: "You cancelled the payment. Your appointment remains unpaid.",
    tone: "warn",
  },
};

function asStatus(value: string | null): ResultStatus {
  if (value === "success" || value === "fail" || value === "cancel") return value;
  return "fail";
}

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const status = asStatus(searchParams.get("status"));
  const appointmentId = searchParams.get("appointmentId");
  const reason = searchParams.get("reason");
  const content = CONTENT[status];

  const Icon = content.tone === "ok" ? CheckCircle2 : content.tone === "warn" ? AlertTriangle : XCircle;
  const iconClass =
    content.tone === "ok" ? "text-green-600 bg-green-50" : content.tone === "warn" ? "text-amber-600 bg-amber-50" : "text-red-600 bg-red-50";

  return (
    <main className="min-h-[70vh] bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <div className={`inline-flex h-12 w-12 items-center justify-center rounded-full ${iconClass}`}>
          <Icon className="h-6 w-6" />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-gray-900">{content.title}</h1>
        <p className="mt-2 text-sm leading-6 text-gray-600">{content.message}</p>

        {appointmentId ? (
          <p className="mt-4 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
            Appointment reference: <span className="font-mono font-medium text-gray-800">{appointmentId}</span>
          </p>
        ) : null}

        {reason && status !== "success" ? (
          <p className="mt-3 text-xs text-gray-500">Details: {reason.replace(/_/g, " ")}</p>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/dashboard/patient/appointments"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Go to my appointments
            <ArrowRight className="h-4 w-4" />
          </Link>
          {appointmentId ? (
            <Link
              href={`/payment/${appointmentId}`}
              className="inline-flex items-center rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Back to payment page
            </Link>
          ) : null}
        </div>

        <p className="mt-6 text-xs text-gray-500">
          Payment status is confirmed from the server-side gateway validation, not from this page alone.
        </p>
      </div>
    </main>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense fallback={<main className="min-h-[70vh] bg-slate-50 px-4 py-12" />}>
      <PaymentResultContent />
    </Suspense>
  );
}
