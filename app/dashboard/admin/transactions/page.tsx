"use client"

import { useCallback, useEffect, useState } from "react"
import { Loader2, Search } from "lucide-react"

import { getApiAccessToken } from "@/lib/auth-token"

const API_URL = process.env.NEXT_PUBLIC_API_URL
const ITEMS_PER_PAGE = 10

type PaymentStatus = "unpaid" | "paid" | "failed" | "cancelled" | "refunded"

interface AdminPayment {
  _id: string
  transactionId: string
  bookingId: string
  patientUserId: string
  provider: string
  providerTransactionId?: string | null
  providerValidationId?: string | null
  status: PaymentStatus
  amountBDT: number
  gatewayStatus?: string | null
  receivedAt: string | null
  timestamp: string
  createdAt: string
  updatedAt: string
}

interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPrevPage: boolean
}

const INITIAL_META: PaginationMeta = {
  page: 1,
  limit: ITEMS_PER_PAGE,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
}

const STATUS_LABELS: Record<PaymentStatus, string> = {
  unpaid: "Unpaid",
  paid: "Paid",
  failed: "Failed",
  cancelled: "Cancelled",
  refunded: "Refunded",
}

const STATUS_STYLES: Record<PaymentStatus, string> = {
  unpaid: "bg-amber-50 text-amber-700",
  paid: "bg-green-50 text-green-700",
  failed: "bg-red-50 text-red-700",
  cancelled: "bg-gray-100 text-gray-600",
  refunded: "bg-blue-50 text-blue-700",
}

function formatAmount(amount: number) {
  return `৳${amount.toLocaleString("en-BD")}`
}

function formatTimestamp(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return "—"

  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

function formatProvider(provider: string) {
  return provider === "SSLCOMMERZ" ? "SSLCommerz" : provider
}

export default function TransactionAuditPage() {
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [page, setPage] = useState(1)

  const [transactions, setTransactions] = useState<AdminPayment[]>([])
  const [meta, setMeta] = useState<PaginationMeta>(INITIAL_META)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const fetchTransactions = useCallback(async () => {
    if (!API_URL) {
      setError("API URL is not configured.")
      setLoading(false)
      return
    }

    setLoading(true)
    setError("")

    try {
      const token = await getApiAccessToken()

      const params = new URLSearchParams({
        page: String(page),
        limit: String(ITEMS_PER_PAGE),
      })

      const trimmedSearch = search.trim()

      if (trimmedSearch) {
        params.set("transactionId", trimmedSearch)
      }

      if (statusFilter) {
        params.set("status", statusFilter)
      }

      const response = await fetch(
        `${API_URL}/payments?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch transactions.")
      }

      setTransactions(Array.isArray(result.data) ? result.data : [])
      setMeta(result.meta ?? INITIAL_META)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      )
      setTransactions([])
    } finally {
      setLoading(false)
    }
  }, [page, search, statusFilter])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchTransactions()
    }, 300)

    return () => window.clearTimeout(timer)
  }, [fetchTransactions])

  const handleSearch = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  const handleStatusFilter = (value: string) => {
    setStatusFilter(value)
    setPage(1)
  }

  return (
    <div className="w-full space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#173B5B]">
            Transaction Audit
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Monitor all payment records and settlement timestamps.
          </p>
        </div>

        {/* Search and Status Filter */}
        <div className="flex w-full flex-col gap-3 sm:max-w-md sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

            <input
              type="text"
              placeholder="Search transaction ID..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => handleStatusFilter(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-40"
          >
            <option value="">All Statuses</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* Transaction Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-left">
            <thead className="border-b border-gray-100 bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Transaction ID
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Gateway
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Amount
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Status
                </th>

                <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Timestamp
                </th>
              </tr>
            </thead>

            <tbody>
              {error ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <p className="text-sm font-medium text-red-600">
                        {error}
                      </p>

                      <button
                        type="button"
                        onClick={() => void fetchTransactions()}
                        className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
                      >
                        Try Again
                      </button>
                    </div>
                  </td>
                </tr>
              ) : loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <div className="flex items-center justify-center gap-3 text-sm text-gray-500">
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Loading transactions...
                    </div>
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-16 text-center"
                  >
                    <div className="flex flex-col items-center gap-2">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                        <Search className="h-5 w-5 text-gray-400" />
                      </div>

                      <p className="text-sm font-medium text-gray-700">
                        No transactions found
                      </p>

                      <p className="text-sm text-gray-400">
                        Transaction records will appear here once payments are processed.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                transactions.map((transaction) => (
                  <tr
                    key={transaction._id}
                    className="border-b border-gray-100 transition hover:bg-gray-50/70"
                  >
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-800">
                      {transaction.transactionId}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      {formatProvider(transaction.provider)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-emerald-600">
                      {formatAmount(transaction.amountBDT)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          STATUS_STYLES[transaction.status] ??
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {STATUS_LABELS[transaction.status] ??
                          transaction.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {formatTimestamp(transaction.timestamp)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer / Pagination */}
        <div className="flex flex-col gap-4 border-t border-gray-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Items per page:{" "}
            <span className="font-medium text-gray-700">
              {ITEMS_PER_PAGE}
            </span>

            <span className="mx-2 text-gray-300">|</span>

            Total:{" "}
            <span className="font-medium text-gray-700">
              {meta.total}
            </span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!meta.hasPrevPage || loading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white">
              {meta.page}
            </span>

            <button
              type="button"
              disabled={!meta.hasNextPage || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
