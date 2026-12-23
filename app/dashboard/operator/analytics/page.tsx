
"use client";

import { useEffect, useState } from "react";
import {
  Wallet,
  CalendarCheck,
  Stethoscope,
  Star,
  TrendingUp,
  Users,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  ChartNoAxesCombined,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { getApiBaseUrl } from "@/lib/api-base";

type MonthlyAppointment = {
  month: string;
  appointments: number;
};

type MonthlyRevenue = {
  month: string;
  revenueBDT: number;
};

type AnalyticsData = {
  summary: {
    doctorId: string;
    totalRevenueBDT: number;
    totalAppointments: number;
    completedConsultations: number;
    consultationProgress: {
      pending: number;
      inProgress: number;
      completed: number;
      cancelled: number;
    };
    averageRating: number | null;
    ratingCount: number;
  };
  monthlyAppointmentVolume: MonthlyAppointment[];
  monthlyRevenue: MonthlyRevenue[];
};

async function fetchOperatorAnalytics(): Promise<AnalyticsData> {
  const tokenResponse = await authClient.token();
  const token = tokenResponse.data?.token;

  if (!token) {
    throw new Error("Authentication token not found. Please log in again.");
  }

  const response = await fetch(
    `${getApiBaseUrl()}/analytics/operator`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    }
  );

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Failed to load analytics.");
  }

  return result.data as AnalyticsData;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);

const formatMonth = (month: string) => {
  const [year, monthNumber] = month.split("-").map(Number);

  return new Date(year, monthNumber - 1).toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
  });
};

export default function OperatorAnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Initial API request
  useEffect(() => {
    let active = true;

    const loadAnalytics = async () => {
      try {
        const data = await fetchOperatorAnalytics();

        if (active) {
          setAnalytics(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading analytics."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadAnalytics();

    return () => {
      active = false;
    };
  }, []);

  // Manual refresh
  const handleRefresh = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await fetchOperatorAnalytics();
      setAnalytics(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading analytics."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading && !analytics) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm text-slate-500">
            Loading analytics...
          </p>
        </div>
      </div>
    );
  }

  if (error && !analytics) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <div className="rounded-full bg-red-50 p-4">
          <ChartNoAxesCombined className="h-8 w-8 text-red-500" />
        </div>

        <div>
          <h2 className="font-semibold text-slate-900">
            Unable to load analytics
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            {error}
          </p>
        </div>

        <button
          onClick={handleRefresh}
          className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          <RefreshCw size={15} />
          Try Again
        </button>
      </div>
    );
  }

  if (!analytics) return null;

  const { summary, monthlyAppointmentVolume, monthlyRevenue } = analytics;

  const progress = [
    {
      label: "Pending",
      value: summary.consultationProgress.pending,
      color: "bg-amber-400",
      icon: Clock,
      textColor: "text-amber-600",
    },
    {
      label: "In Progress",
      value: summary.consultationProgress.inProgress,
      color: "bg-blue-500",
      icon: Stethoscope,
      textColor: "text-blue-600",
    },
    {
      label: "Completed",
      value: summary.consultationProgress.completed,
      color: "bg-emerald-500",
      icon: CheckCircle2,
      textColor: "text-emerald-600",
    },
    {
      label: "Cancelled",
      value: summary.consultationProgress.cancelled,
      color: "bg-red-400",
      icon: XCircle,
      textColor: "text-red-500",
    },
  ];

  const totalProgress = progress.reduce(
    (total, item) => total + item.value,
    0
  );

  const appointmentMax = Math.max(
    ...monthlyAppointmentVolume.map((item) => item.appointments),
    1
  );

  const revenueMax = Math.max(
    ...monthlyRevenue.map((item) => item.revenueBDT),
    1
  );

  const cards = [
    {
      title: "Total Revenue",
      value: formatCurrency(summary.totalRevenueBDT),
      description: "From successful payments",
      icon: Wallet,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
    },
    {
      title: "Total Appointments",
      value: summary.totalAppointments.toLocaleString(),
      description: "All booked appointments",
      icon: CalendarCheck,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
    },
    {
      title: "Completed Consultations",
      value: summary.completedConsultations.toLocaleString(),
      description: "Successfully completed",
      icon: Stethoscope,
      iconBg: "bg-violet-50",
      iconColor: "text-violet-600",
    },
    {
      title: "Average Patient Rating",
      value:
        summary.averageRating !== null
          ? `${summary.averageRating.toFixed(1)} / 5`
          : "N/A",
      description:
        summary.ratingCount > 0
          ? `Based on ${summary.ratingCount} reviews`
          : "No patient reviews available",
      icon: Star,
      iconBg: "bg-amber-50",
      iconColor: "text-amber-500",
    },
  ];

  return (
    <div className="min-h-screen space-y-6 bg-slate-50/70 p-4 sm:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 flex items-center gap-2 text-sm font-medium text-blue-600">
            <ChartNoAxesCombined size={17} />
            Performance Overview
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Analytics & Earnings
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Track your consultations, revenue and performance.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center justify-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Refresh Error */}
      {error && analytics && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button onClick={handleRefresh} className="font-semibold">
            Retry
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-lg p-2.5 ${card.iconBg}`}>
                  <Icon className={`h-5 w-5 ${card.iconColor}`} />
                </div>

                <span className="text-xs font-medium text-slate-400">
                  Overview
                </span>
              </div>

              <p className="mt-5 text-sm font-medium text-slate-500">
                {card.title}
              </p>

              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                {card.value}
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">

        {/* Monthly Appointment Volume */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-3">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <CalendarCheck size={18} className="text-blue-600" />
                <h2 className="font-semibold text-slate-900">
                  Monthly Appointment Volume
                </h2>
              </div>

              <p className="mt-1 text-xs text-slate-500">
                Your monthly appointment activity
              </p>
            </div>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600">
              Last 12 months
            </span>
          </div>

          {monthlyAppointmentVolume.length === 0 ? (
            <EmptyChart message="No appointment data available yet." />
          ) : (
            <div className="overflow-x-auto">
              <div className="flex h-64 min-w-[540px] items-end gap-3 border-b border-slate-100 px-2">
                {monthlyAppointmentVolume.map((item) => (
                  <div
                    key={item.month}
                    className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                  >
                    <span className="text-xs font-semibold text-slate-600">
                      {item.appointments}
                    </span>

                    <div
                      className="group relative flex w-full items-end justify-center"
                      style={{ height: "72%" }}
                    >
                      <div
                        className="w-full max-w-9 rounded-t-md bg-blue-500 transition-all duration-300 hover:bg-blue-700"
                        style={{
                          height: `${
                            (item.appointments / appointmentMax) * 100
                          }%`,
                          minHeight: item.appointments > 0 ? "5px" : "0px",
                        }}
                        title={`${item.appointments} appointments`}
                      />
                    </div>

                    <span className="whitespace-nowrap text-[10px] text-slate-400">
                      {formatMonth(item.month)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Consultation Progress */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <div className="mb-6">
            <div className="flex items-center gap-2">
              <TrendingUp size={18} className="text-violet-600" />
              <h2 className="font-semibold text-slate-900">
                Consultation Progress
              </h2>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Appointment status distribution
            </p>
          </div>

          <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-100">
            {totalProgress > 0 &&
              progress.map((item) => (
                <div
                  key={item.label}
                  className={`${item.color} transition-all`}
                  style={{
                    width: `${(item.value / totalProgress) * 100}%`,
                  }}
                  title={`${item.label}: ${item.value}`}
                />
              ))}
          </div>

          <div className="mt-7 space-y-5">
            {progress.map((item) => {
              const Icon = item.icon;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Icon size={16} className={item.textColor} />
                      <span className="text-sm text-slate-600">
                        {item.label}
                      </span>
                    </div>

                    <span className="text-sm font-semibold text-slate-900">
                      {item.value}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{
                        width:
                          totalProgress > 0
                            ? `${(item.value / totalProgress) * 100}%`
                            : "0%",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-7 rounded-lg bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-slate-500">
              <Users size={16} />
              <span className="text-xs font-medium">
                Total Appointments
              </span>
            </div>

            <p className="mt-1 text-2xl font-bold text-slate-900">
              {totalProgress.toLocaleString()}
            </p>
          </div>
        </section>
      </div>

      {/* Monthly Revenue */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Wallet size={18} className="text-emerald-600" />
              <h2 className="font-semibold text-slate-900">
                Monthly Revenue
              </h2>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Revenue from successfully paid consultations
            </p>
          </div>

          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            Last 12 months
          </span>
        </div>

        {monthlyRevenue.length === 0 ? (
          <EmptyChart message="No revenue data available yet." />
        ) : (
          <div className="overflow-x-auto">
            <div className="flex h-64 min-w-[540px] items-end gap-3 border-b border-slate-100 px-2">
              {monthlyRevenue.map((item) => (
                <div
                  key={item.month}
                  className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="text-[10px] font-semibold text-slate-600">
                    {item.revenueBDT > 0
                      ? `৳${item.revenueBDT.toLocaleString("en-BD")}`
                      : "—"}
                  </span>

                  <div
                    className="flex w-full items-end justify-center"
                    style={{ height: "72%" }}
                  >
                    <div
                      className="w-full max-w-9 rounded-t-md bg-emerald-500 transition-all duration-300 hover:bg-emerald-700"
                      style={{
                        height: `${
                          (item.revenueBDT / revenueMax) * 100
                        }%`,
                        minHeight: item.revenueBDT > 0 ? "5px" : "0px",
                      }}
                      title={formatCurrency(item.revenueBDT)}
                    />
                  </div>

                  <span className="whitespace-nowrap text-[10px] text-slate-400">
                    {formatMonth(item.month)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Footer Note */}
      <p className="pb-2 text-center text-xs text-slate-400">
        Analytics are calculated from your actual appointment and payment records.
      </p>
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-64 flex-col items-center justify-center gap-3 text-center">
      <div className="rounded-full bg-slate-50 p-4">
        <ChartNoAxesCombined className="h-7 w-7 text-slate-300" />
      </div>

      <p className="text-sm text-slate-400">{message}</p>
    </div>
  );
}
