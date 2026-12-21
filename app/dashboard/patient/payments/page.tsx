
"use client";



import { useState } from "react";
import Link from "next/link";
import {
  Search,
  ExternalLink,
  Receipt,
  FileDown,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ArrowLeftRight,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";

export default function PatientPaymentsPage() {
  const { data: session } = useSession();
  const [search, setSearch] = useState("");

  const patientName = session?.user?.name || "Patient";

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
            onChange={(event) => setSearch(event.target.value)}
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
            Total: <strong className="text-gray-900">0</strong>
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
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-4 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <span>Items per page:</span>
            <span className="font-semibold text-gray-900">10</span>
            <span className="mx-1 text-gray-300">|</span>
            <span>Total:</span>
            <span className="font-semibold text-gray-900">0</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            <span className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-primary px-3 text-sm font-semibold text-primary-foreground">
              1
            </span>

            <button
              type="button"
              disabled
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
