
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarCheck,
  CircleDollarSign,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
  Line,
  LineChart,
} from "recharts";

import { authClient } from "@/lib/auth-client";
import { getApiBaseUrl } from "@/lib/api-base";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type StatusMetric = {
  status: string;
  count: number;
};

type MonthlyMetric = {
  month: string;
  revenueBDT: number;
  bookings: number;
};

type SpecialtyMetric = {
  specialty: string;
  consultations: number;
};

type AdminAnalytics = {
  summary: {
    totalRevenueBDT: number;
    totalBookings: number;
    activeUsers: number;
    verifiedSpecialists: number;
  };
  bookingStatus: StatusMetric[];
  paymentStatus: StatusMetric[];
  monthlyTrends: MonthlyMetric[];
  consultationsBySpecialty: SpecialtyMetric[];
};

/**
 * Shared chart palette. Every chart on the page draws from these five colors
 * so the dashboard reads as one consistent, healthcare-friendly system.
 */
const palette = {
  blue: "#3B82F6",
  teal: "#14B8A6",
  emerald: "#10B981",
  violet: "#8B5CF6",
  amber: "#F59E0B",
} as const;

const bookingColors: Record<string, string> = {
  pending: palette.amber,
  "in-progress": palette.blue,
  completed: palette.emerald,
  cancelled: palette.violet,
};

const paymentColors: Record<string, string> = {
  paid: palette.emerald,
  unpaid: palette.amber,
  failed: palette.blue,
  cancelled: palette.violet,
  refunded: palette.teal,
};

const bookingConfig: ChartConfig = {
  pending: { label: "Pending", color: palette.amber },
  "in-progress": { label: "In Progress", color: palette.blue },
  completed: { label: "Completed", color: palette.emerald },
  cancelled: { label: "Cancelled", color: palette.violet },
};

const paymentConfig: ChartConfig = {
  paid: { label: "Paid", color: palette.emerald },
  unpaid: { label: "Unpaid", color: palette.amber },
  failed: { label: "Failed", color: palette.blue },
  cancelled: { label: "Cancelled", color: palette.violet },
  refunded: { label: "Refunded", color: palette.teal },
};

const monthlyRevenueConfig: ChartConfig = {
  revenueBDT: {
    label: "Revenue",
    color: palette.emerald,
  },
};

const monthlyBookingConfig: ChartConfig = {
  bookings: {
    label: "Bookings",
    color: palette.blue,
  },
};

const specialtyConfig: ChartConfig = {
  consultations: {
    label: "Consultations",
    color: palette.violet,
  },
};

async function fetchAdminAnalytics(): Promise<AdminAnalytics> {
  const tokenResponse = await authClient.token();
  const token = tokenResponse.data?.token;

  if (!token) {
    throw new Error("Authentication token not found. Please login again.");
  }

  const response = await fetch(
    `${getApiBaseUrl()}/analytics/admin`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    }
  );

  // The API can answer with an HTML error page (for example a proxy 404),
  // which must not be parsed as JSON.
  const contentType = response.headers.get("content-type") ?? "";
  let result: {
    success?: boolean;
    message?: string;
    data?: AdminAnalytics;
  } | null = null;

  if (contentType.includes("application/json")) {
    try {
      result = await response.json();
    } catch {
      result = null;
    }
  }

  if (!response.ok || !result?.success || !result.data) {
    throw new Error(
      result?.message ||
        `Failed to load admin analytics (${response.status}). Please try again later.`
    );
  }

  return result.data;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatMonth(value: string) {
  const [year, month] = value.split("-");
  const date = new Date(Number(year), Number(month) - 1);

  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
  });
}

type StatAccent = "blue" | "teal" | "emerald" | "violet";

/** Subtle tinted surfaces so each summary figure is instantly recognizable. */
const statAccents: Record<StatAccent, { card: string; icon: string }> = {
  blue: {
    card: "ring-blue-100 bg-gradient-to-br from-blue-50/90 via-white to-white",
    icon: "bg-blue-100 text-blue-600 ring-blue-200/70",
  },
  teal: {
    card: "ring-teal-100 bg-gradient-to-br from-teal-50/90 via-white to-white",
    icon: "bg-teal-100 text-teal-600 ring-teal-200/70",
  },
  emerald: {
    card: "ring-emerald-100 bg-gradient-to-br from-emerald-50/90 via-white to-white",
    icon: "bg-emerald-100 text-emerald-600 ring-emerald-200/70",
  },
  violet: {
    card: "ring-violet-100 bg-gradient-to-br from-violet-50/90 via-white to-white",
    icon: "bg-violet-100 text-violet-600 ring-violet-200/70",
  },
};

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  accent,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
  accent: StatAccent;
}) {
  const styles = statAccents[accent];

  return (
    <Card
      className={`rounded-2xl shadow-sm ring-1 transition-shadow duration-200 hover:shadow-md ${styles.card}`}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-slate-600">
              {title}
            </p>
            <h3 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.7rem]">
              {value}
            </h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {description}
            </p>
          </div>

          <div className={`shrink-0 rounded-xl p-3 ring-1 ${styles.icon}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-[260px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 text-sm text-slate-500">
      No analytics data available yet.
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    try {
      setError("");
      const result = await fetchAdminAnalytics();
      setAnalytics(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const result = await fetchAdminAnalytics();

        if (active) {
          setAnalytics(result);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, []);

  async function handleRefresh() {
    setRefreshing(true);
    await loadAnalytics();
    setRefreshing(false);
  }

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4 py-10">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-medium text-slate-600 shadow-sm">
          <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />
          Loading analytics...
        </div>
      </div>
    );
  }

  if (error && !analytics) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 py-10 text-center">
        <p className="max-w-md rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!analytics) return null;

  const { summary } = analytics;

  const bookingChartData = analytics.bookingStatus.map((item) => ({
    ...item,
    fill: bookingColors[item.status] ?? palette.teal,
  }));

  const paymentChartData = analytics.paymentStatus.map((item) => ({
    ...item,
    fill: paymentColors[item.status] ?? palette.teal,
  }));

  return (
    <div className="mx-auto w-full max-w-[1400px] space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:space-y-8 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Analytics Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500 sm:text-base">
            Monitor DocSphere&apos;s overall performance and activity.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {error && (
        <p className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(summary.totalRevenueBDT)}
          description="Revenue from all specialists"
          icon={CircleDollarSign}
          accent="emerald"
        />

        <StatCard
          title="Total Bookings"
          value={summary.totalBookings.toLocaleString()}
          description="All appointments"
          icon={CalendarCheck}
          accent="blue"
        />

        <StatCard
          title="Active Users"
          value={summary.activeUsers.toLocaleString()}
          description="Active user accounts"
          icon={Users}
          accent="violet"
        />

        <StatCard
          title="Verified Specialists"
          value={summary.verifiedSpecialists.toLocaleString()}
          description="Approved and badge verified"
          icon={ShieldCheck}
          accent="teal"
        />
      </div>

      {/* Booking and payment status */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="min-w-0 rounded-2xl shadow-sm ring-slate-200/80">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-900">
              Booking Status
            </CardTitle>
            <p className="text-sm text-slate-500">
              Overall appointment status distribution
            </p>
          </CardHeader>

          <CardContent>
            {bookingChartData.length === 0 ? (
              <EmptyChart />
            ) : (
              <ChartContainer
                config={bookingConfig}
                className="mx-auto h-[280px] w-full"
              >
                <PieChart>
                  <ChartTooltip
                    content={<ChartTooltipContent />}
                  />
                  <Pie
                    data={bookingChartData}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={65}
                    outerRadius={105}
                    paddingAngle={3}
                    cornerRadius={4}
                  >
                    {bookingChartData.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={entry.fill}
                      />
                    ))}
                  </Pie>
                  <ChartLegend
                    content={
                      <ChartLegendContent className="flex-wrap text-slate-600" />
                    }
                  />
                </PieChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card className="min-w-0 rounded-2xl shadow-sm ring-slate-200/80">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-900">
              Payment Status
            </CardTitle>
            <p className="text-sm text-slate-500">
              Distribution of payment transactions
            </p>
          </CardHeader>

          <CardContent>
            {paymentChartData.length === 0 ? (
              <EmptyChart />
            ) : (
              <ChartContainer
                config={paymentConfig}
                className="mx-auto h-[280px] w-full"
              >
                <PieChart>
                  <ChartTooltip
                    content={<ChartTooltipContent />}
                  />
                  <Pie
                    data={paymentChartData}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={65}
                    outerRadius={105}
                    paddingAngle={3}
                    cornerRadius={4}
                  >
                    {paymentChartData.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={entry.fill}
                      />
                    ))}
                  </Pie>
                  <ChartLegend
                    content={
                      <ChartLegendContent className="flex-wrap text-slate-600" />
                    }
                  />
                </PieChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Monthly revenue */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="min-w-0 rounded-2xl shadow-sm ring-slate-200/80">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-900">
              Monthly Revenue
            </CardTitle>
            <p className="text-sm text-slate-500">
              Paid revenue by month
            </p>
          </CardHeader>

          <CardContent>
            {analytics.monthlyTrends.length === 0 ? (
              <EmptyChart />
            ) : (
              <ChartContainer
                config={monthlyRevenueConfig}
                className="h-[280px] w-full"
              >
                <LineChart
                  data={analytics.monthlyTrends}
                  margin={{ left: 8, right: 12, top: 10 }}
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                  />
                  <XAxis
                    dataKey="month"
                    tickFormatter={formatMonth}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tickMargin={4}
                    tickFormatter={(value: number) =>
                      `${value / 1000}k`
                    }
                  />
                  <ChartTooltip
                    content={
                      <ChartTooltipContent
                        formatter={(value) => formatCurrency(Number(value))}
                        labelFormatter={(label) => formatMonth(String(label))}
                      />
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="revenueBDT"
                    stroke="var(--color-revenueBDT)"
                    strokeWidth={3}
                    strokeLinecap="round"
                    dot={{ r: 4, strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        {/* Monthly bookings */}
        <Card className="min-w-0 rounded-2xl shadow-sm ring-slate-200/80">
          <CardHeader>
            <CardTitle className="text-base font-semibold text-slate-900">
              Monthly Bookings
            </CardTitle>
            <p className="text-sm text-slate-500">
              Appointment volume by month
            </p>
          </CardHeader>

          <CardContent>
            {analytics.monthlyTrends.length === 0 ? (
              <EmptyChart />
            ) : (
              <ChartContainer
                config={monthlyBookingConfig}
                className="h-[280px] w-full"
              >
                <BarChart
                  data={analytics.monthlyTrends}
                  margin={{ left: 8, right: 12, top: 10 }}
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                  />
                  <XAxis
                    dataKey="month"
                    tickFormatter={formatMonth}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tickMargin={4}
                  />
                  <ChartTooltip
                    content={<ChartTooltipContent />}
                  />
                  <Bar
                    dataKey="bookings"
                    fill="var(--color-bookings)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={44}
                  />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Consultations by specialty */}
      <Card className="min-w-0 rounded-2xl shadow-sm ring-slate-200/80">
        <CardHeader>
          <CardTitle className="text-base font-semibold text-slate-900">
            Consultations by Specialty
          </CardTitle>
          <p className="text-sm text-slate-500">
            Appointment distribution across departments
          </p>
        </CardHeader>

        <CardContent>
          {analytics.consultationsBySpecialty.length === 0 ? (
            <EmptyChart />
          ) : (
            <ChartContainer
              config={specialtyConfig}
              className="h-[350px] w-full"
            >
              <BarChart
                data={analytics.consultationsBySpecialty}
                layout="vertical"
                margin={{ left: 20, right: 20, top: 5, bottom: 5 }}
              >
                <CartesianGrid
                  horizontal={false}
                  stroke="#E2E8F0"
                  strokeDasharray="3 3"
                />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={6}
                />
                <YAxis
                  type="category"
                  dataKey="specialty"
                  width={125}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={6}
                />
                <ChartTooltip
                  content={<ChartTooltipContent />}
                />
                <Bar
                  dataKey="consultations"
                  fill="var(--color-consultations)"
                  radius={[0, 6, 6, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
