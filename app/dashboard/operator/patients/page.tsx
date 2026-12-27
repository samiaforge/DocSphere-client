"use client";

import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import { RefreshCw, Search, Users } from "lucide-react";
import { toast } from "sonner";

import { getApiAccessToken } from "@/lib/auth-token";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  PatientQueueTable,
  type OperatorAppointment,
} from "@/components/operator/patients/patient-queue-table";
import {
  ConsultationModal,
  type ConsultationFormValues,
} from "@/components/operator/patients/consultation-modal";

type QueueMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const INITIAL_META: QueueMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

export default function OperatorPatientsPage() {
  const [appointments, setAppointments] = useState<OperatorAppointment[]>([]);
  const [meta, setMeta] = useState<QueueMeta>(INITIAL_META);
  const [selectedAppointment, setSelectedAppointment] =
    useState<OperatorAppointment | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const pollInFlight = useRef(false);

  const fetchQueue = useCallback(async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
        setError("");
      }

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const token = await getApiAccessToken();

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (search) params.set("search", search);
      if (statusFilter) params.set("status", statusFilter);
      if (dateFilter) params.set("date", dateFilter);

      const response = await fetch(
        `${API_URL}/appointments/doctor?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to fetch the patient queue.",
        );
      }

      setAppointments(Array.isArray(result.data) ? result.data : []);
      setMeta(result.meta ?? INITIAL_META);
    } catch (err) {
      if (!silent) {
        setError(
          err instanceof Error ? err.message : "Something went wrong.",
        );
        setAppointments([]);
        setMeta(INITIAL_META);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [page, search, statusFilter, dateFilter]);

  useEffect(() => {
    const loadQueue = async () => {
      await fetchQueue();
    };

    void loadQueue();
  }, [fetchQueue]);

  // Refresh statuses automatically so clock-driven cancellations and
  // completions appear without a manual reload.
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState !== "visible" || pollInFlight.current) {
        return;
      }

      pollInFlight.current = true;
      void fetchQueue(true).finally(() => {
        pollInFlight.current = false;
      });
    }, 30000);

    return () => window.clearInterval(interval);
  }, [fetchQueue]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleStatusChange = (value: string) => {
    setPage(1);
    setStatusFilter(value);
  };

  const handleDateChange = (value: string) => {
    setPage(1);
    setDateFilter(value);
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatusFilter("");
    setDateFilter("");
    setPage(1);
  };

  const handleSaveConsultation = async (
    appointmentId: string,
    values: ConsultationFormValues,
  ) => {
    let response: Response;

    try {
      response = await fetch(
        `/api/prescriptions/appointment/${appointmentId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(values),
          cache: "no-store",
        },
      );
    } catch {
      throw new Error(
        "Unable to reach the prescription service. Check your connection and try again.",
      );
    }

    const result = await response
      .json()
      .catch(() => ({} as { success?: boolean; message?: string; errors?: string[] }));

    if (!response.ok || !result.success) {
      throw new Error(
        result.errors?.join(" ") ||
          result.message ||
          "Failed to save consultation and issue prescription.",
      );
    }

    toast.success(
      result.message || "Consultation saved and prescription issued.",
    );
    setSelectedAppointment(null);
    await fetchQueue();
  };

  return (
    <div className="w-full min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />

            <h1 className="text-2xl font-bold tracking-tight text-[#173B5B]">
              Patient Queue
            </h1>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Review the patients who booked consultations with you.
          </p>
        </div>
      </div>

      {/* Summary */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <p className="text-sm text-gray-500">Total Appointments</p>

        <p className="mt-1 text-2xl font-bold text-gray-900">{meta.total}</p>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-semibold text-gray-900">Filter Patients</h2>

          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear Filters
          </Button>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div className="flex min-w-0 flex-col gap-1.5">
            <label
              htmlFor="patient-search"
              className="text-sm font-medium text-gray-600"
            >
              Search
            </label>

            <Input
              id="patient-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Patient name, email or symptoms"
              className="h-10 w-full"
            />
          </div>

          <div className="flex min-w-0 flex-col gap-1.5">
            <label
              htmlFor="patient-status"
              className="text-sm font-medium text-gray-600"
            >
              Appointment Status
            </label>

            <select
              id="patient-status"
              value={statusFilter}
              onChange={(event) => handleStatusChange(event.target.value)}
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="flex min-w-0 flex-col gap-1.5">
            <label
              htmlFor="patient-date"
              className="text-sm font-medium text-gray-600"
            >
              Date
            </label>

            <Input
              id="patient-date"
              type="date"
              value={dateFilter}
              onChange={(event) => handleDateChange(event.target.value)}
              className="h-10 w-full"
            />
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-2">
            <Button type="submit" className="h-10">
              <Search className="mr-2 h-4 w-4" />
              Search
            </Button>

            <Button
              type="button"
              variant="outline"
              className="h-10"
              onClick={() => void fetchQueue()}
              disabled={loading}
            >
              <RefreshCw
                className={`mr-2 h-4 w-4 ${
                  loading ? "animate-spin" : ""
                }`}
              />
              Refresh
            </Button>
          </div>
        </form>
      </div>

      {/* Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">My Patients</h2>

          <span className="text-sm text-gray-500">
            {meta.total} appointments found
          </span>
        </div>

        {loading ? (
          <div className="rounded-xl border border-gray-200 bg-white py-16 text-center text-sm text-gray-500">
            Loading patient queue...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => void fetchQueue()}
            >
              Try Again
            </Button>
          </div>
        ) : (
          <PatientQueueTable
            appointments={appointments}
            onConsult={setSelectedAppointment}
          />
        )}
      </div>

      {/* Pagination */}
      {!loading && !error && meta.totalPages > 1 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Page {meta.page} of {meta.totalPages}
          </p>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!meta.hasPrevPage}
              onClick={() => setPage((previous) => previous - 1)}
            >
              Previous
            </Button>

            <Button
              variant="outline"
              size="sm"
              disabled={!meta.hasNextPage}
              onClick={() => setPage((previous) => previous + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Consultation & Rx */}
      <ConsultationModal
        key={selectedAppointment?._id ?? "no-appointment"}
        appointment={selectedAppointment}
        open={selectedAppointment !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedAppointment(null);
        }}
        onSubmit={handleSaveConsultation}
      />
    </div>
  );
}
