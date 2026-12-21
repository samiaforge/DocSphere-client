
"use client"

import { useState } from "react"
import { Search } from "lucide-react"

const ITEMS_PER_PAGE = 10

export default function TransactionAuditPage() {
  const [search, setSearch] = useState("")

  // No real payment integration yet.
  // Transaction records will be fetched from the backend later.
  const transactions: never[] = []

  const totalTransactions = transactions.length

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

        {/* Search */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

          <input
            type="text"
            placeholder="Search transaction ID or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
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
              {totalTransactions === 0 ? (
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
                transactions.map((transaction: any) => (
                  <tr
                    key={transaction._id}
                    className="border-b border-gray-100 transition hover:bg-gray-50/70"
                  >
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-800">
                      {transaction.transactionId}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      {transaction.gateway}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm font-semibold text-emerald-600">
                      ৳{transaction.amount.toLocaleString("en-BD")}
                    </td>

                    <td className="whitespace-nowrap px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          transaction.status === "Paid"
                            ? "bg-green-50 text-green-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {transaction.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                      {transaction.timestamp}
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
              {totalTransactions}
            </span>
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 opacity-40"
            >
              Previous
            </button>

            <span className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white">
              1
            </span>

            <button
              disabled
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
