
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  ExternalLink,
  Receipt,
  FileDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Loader2,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { getApiAccessToken } from "@/lib/auth-token";
import type { ApiEnvelope, ListMeta } from "@/types/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const PAGE_SIZE = 10;

type PaymentStatus =
  | "unpaid"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded";

interface PaymentRecord {
  _id: string;
  transactionId: string;
  bookingId: string;
  patientUserId: string;
  provider: string;
  status: PaymentStatus;
  amountBDT: number;
  createdAt?: string;
  receivedAt?: string | null;
}

const INITIAL_META: ListMeta = {
  page: 1,
  limit: PAGE_SIZE,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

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

function formatCurrency(amount: number) {
  return `৳${amount.toLocaleString("en-BD")}`;
}

function StatusBadge({ status }: { status: PaymentStatus }) {
  const styles: Record<PaymentStatus, string> = {
    paid: "bg-green-50 text-green-700 ring-green-600/20",
    unpaid: "bg-amber-50 text-amber-700 ring-amber-600/20",
    failed: "bg-red-50 text-red-700 ring-red-600/20",
    cancelled: "bg-gray-100 text-gray-600 ring-gray-500/20",
    refunded: "bg-gray-100 text-gray-600 ring-gray-500/20",
  };

  const labels: Record<PaymentStatus, string> = {
    paid: "Paid",
    unpaid: "Unpaid",
    failed: "Failed",
    cancelled: "Cancelled",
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

export default function PatientPaymentsPage() {
  const { data: session } = useSession();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [meta, setMeta] = useState<ListMeta>(INITIAL_META);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const patientName = session?.user?.name || "Patient";

  const fetchPayments = useCallback(async () => {
    if (!API_URL) {
      setError("API URL is not configured.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = await getApiAccessToken();

      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      });

      if (search.trim()) {
        params.set("transactionId", search.trim());
      }

      const response = await fetch(
        `${API_URL}/payments?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const result: ApiEnvelope<PaymentRecord[]> = await response
        .json()
        .catch(() => ({ success: false }));

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to fetch payment history."
        );
      }

      setPayments(Array.isArray(result.data) ? result.data : []);
      setMeta(result.meta ?? INITIAL_META);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
      setPayments([]);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchPayments();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [fetchPayments]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    setPage(nextPage);
  };

  return (
    <div className="w-full min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div>
            <p className="text-sm font-semibold text-gray-900">
              {patientName}
            </p>
            <span className="mt-1 inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
              Patient
            </span>
          </div>
        </div>

        <Link
          href="/"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          <ExternalLink className="h-4 w-4" />
          View Public Site
        </Link>
      </div>

      {/* Page Title and Search */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#173B5B]">
            Payment History
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Review your transactions and download payment receipts.
          </p>
        </div>

        <div className="relative w-full xl:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => handleSearch(event.target.value)}
            placeholder="Search transaction ID..."
            className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
          />
        </div>
      </div>

      {/* Transactions Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-2 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">
              Transaction History
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Your payment records and transaction details.
            </p>
          </div>

          <span className="text-sm text-gray-500">
            Total: <strong className="text-gray-900">{meta.total}</strong>
          </span>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-gray-50">
              <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-5 py-4">Transaction ID</th>
                <th className="px-5 py-4">Gateway</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Receipt</th>
              </tr>
            </thead>

            <tbody>
              {error ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16">
                    <div className="flex flex-col items-center justify-center gap-3 text-center">
                      <p className="text-sm text-red-600">{error}</p>
                      <button
                        type="button"
                        onClick={() => void fetchPayments()}
                        className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                      >
                        Try Again
                      </button>
                    </div>
                  </td>
                </tr>
              ) : loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16">
                    <div className="flex items-center justify-center gap-3 text-sm text-gray-500">
                      <Loader2 className="h-5 w-5 animate-spin text-primary" />
                      Loading payment history...
                    </div>
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-16">
                    <div className="flex flex-col items-center justify-center text-center">
                      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-50">
                        <Receipt className="h-7 w-7 text-blue-500" />
                      </div>

                      <h3 className="font-semibold text-gray-900">
                        No transactions yet
                      </h3>

                      <p className="mt-2 max-w-sm text-sm text-gray-500">
                        Your payment transactions will appear here once
                        you make a consultation payment.
                      </p>

                      <Link
                        href="/find-specialists"
                        className="mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
                      >
                        <CreditCard className="h-4 w-4" />
                        Book a Consultation
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr
                    key={payment._id}
                    className="border-t border-gray-100 transition hover:bg-gray-50/70"
                  >
                    <td className="px-5 py-4 text-sm font-medium text-gray-900">
                      {payment.transactionId}
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {payment.provider}
                    </td>
                    <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                      {formatCurrency(payment.amountBDT)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={payment.status} />
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-500">
                      {formatDate(payment.receivedAt ?? payment.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <Link
                        href={`/payment/review/${payment._id}`}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
                      >
                        <FileDown className="h-4 w-4" />
                        Receipt
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-4 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <span>Items per page:</span>
            <span className="font-semibold text-gray-900">{PAGE_SIZE}</span>
            <span className="mx-1 text-gray-300">|</span>
            <span>Total:</span>
            <span className="font-semibold text-gray-900">{meta.total}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handlePageChange(page - 1)}
              disabled={!meta.hasPrevPage || loading}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            <span className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground">
              {meta.page}
            </span>

            <button
              type="button"
              onClick={() => handlePageChange(page + 1)}
              disabled={!meta.hasNextPage || loading}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
