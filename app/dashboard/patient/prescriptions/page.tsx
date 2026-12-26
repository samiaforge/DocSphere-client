"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  FileText,
  Loader2,
  RefreshCw,
  Search,
} from "lucide-react";

import type { ApiEnvelope } from "@/types/api";

type Prescription = {
  _id: string;
  appointmentId: string;
  diagnosis: string;
  medicineName: string;
  dosage: string;
  frequency: string;
  duration: string;
  advice?: string;
  issuedAt: string;
  doctor?: {
    name: string | null;
    specialtyTitle: string;
    department: string;
    clinicAffiliation: string | null;
  } | null;
  appointment?: {
    date: string;
    startTime: string;
    endTime: string;
    mode: "online" | "in-person";
  } | null;
};

const formatDate = (dateString: string) => {
  const [year, month, day] = dateString.split("-").map(Number);

  if (!year || !month || !day) return dateString;

  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (time: string) => {
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatIssuedAt = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const requestPrescriptions = async (): Promise<Prescription[]> => {
  const response = await fetch("/api/prescriptions/me", {
    cache: "no-store",
  });

  const result: ApiEnvelope<Prescription[]> = await response
    .json()
    .catch(() => ({ success: false, message: "Failed to load prescriptions." }));

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to load prescriptions.");
  }

  return Array.isArray(result.data) ? result.data : [];
};

export default function PatientPrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPrescriptions = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      setPrescriptions(await requestPrescriptions());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setPrescriptions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    requestPrescriptions()
      .then((data) => {
        if (active) setPrescriptions(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Something went wrong.");
          setPrescriptions([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const normalizedSearch = search.trim().toLowerCase();
  const visiblePrescriptions = normalizedSearch
    ? prescriptions.filter((item) =>
        [
          item.doctor?.name ?? "",
          item.doctor?.specialtyTitle ?? "",
          item.diagnosis,
          item.medicineName,
          item.advice ?? "",
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedSearch),
      )
    : prescriptions;

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearch(searchInput.trim());
  };

  return (
    <div className="w-full min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div>
        <p className="text-sm text-muted-foreground">Patient Dashboard</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#173B5B]">
          My Prescriptions
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View digital prescriptions issued by your doctors after each
          consultation.
        </p>
      </div>

      {/* Search */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
        <form
          onSubmit={handleSearch}
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search doctor, diagnosis or medicine..."
              className="h-10 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
            />
          </div>

          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            <Search className="h-4 w-4" />
            Search
          </button>

          <button
            type="button"
            onClick={() => void fetchPrescriptions()}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </form>
      </div>

      {/* Prescription List */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col gap-2 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">
              Issued Prescriptions
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Diagnosis, medication and consultation advice from your doctors.
            </p>
          </div>

          <span className="text-sm text-gray-500">
            Total: <strong className="text-gray-900">{prescriptions.length}</strong>
          </span>
        </div>

        {error ? (
          <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => void fetchPrescriptions()}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium hover:bg-gray-50"
            >
              Try Again
            </button>
          </div>
        ) : loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin" />
            Loading prescriptions...
          </div>
        ) : visiblePrescriptions.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <FileText className="mb-3 h-10 w-10 text-gray-300" />
            <h3 className="font-semibold text-gray-900">
              {prescriptions.length === 0
                ? "No prescriptions yet"
                : "No matching prescriptions"}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              {prescriptions.length === 0
                ? "Prescriptions issued during your consultations will appear here."
                : "Try a different doctor, diagnosis or medicine name."}
            </p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left">
              <thead className="bg-gray-50">
                <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  <th className="px-5 py-4">Issued</th>
                  <th className="px-5 py-4">Doctor</th>
                  <th className="px-5 py-4">Consultation</th>
                  <th className="px-5 py-4">Diagnosis</th>
                  <th className="px-5 py-4">Medicine & Dosage</th>
                  <th className="px-5 py-4">Frequency & Duration</th>
                  <th className="px-5 py-4">Notes & Advice</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {visiblePrescriptions.map((prescription) => (
                  <tr
                    key={prescription._id}
                    className="align-top transition hover:bg-gray-50/70"
                  >
                    <td className="whitespace-nowrap px-5 py-4 text-sm font-medium text-gray-900">
                      {formatIssuedAt(prescription.issuedAt)}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-gray-900">
                        {prescription.doctor?.name || "Specialist"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {prescription.doctor?.specialtyTitle ||
                          prescription.doctor?.department ||
                          "Doctor"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      {prescription.appointment ? (
                        <>
                          <p className="flex items-center gap-1.5 text-sm text-gray-800">
                            <CalendarDays className="h-3.5 w-3.5 text-gray-400" />
                            {formatDate(prescription.appointment.date)}
                          </p>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                            <Clock className="h-3.5 w-3.5" />
                            {formatTime(prescription.appointment.startTime)} -{" "}
                            {formatTime(prescription.appointment.endTime)}
                          </p>
                          <span className="mt-2 inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium capitalize text-blue-700">
                            {prescription.appointment.mode}
                          </span>
                        </>
                      ) : (
                        <span className="text-xs text-gray-500">
                          Appointment details unavailable
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-800">
                      {prescription.diagnosis}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-gray-900">
                        {prescription.medicineName}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {prescription.dosage}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-800">
                        {prescription.frequency}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {prescription.duration}
                      </p>
                    </td>

                    <td className="max-w-xs px-5 py-4 text-sm text-gray-600">
                      {prescription.advice?.trim() || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
