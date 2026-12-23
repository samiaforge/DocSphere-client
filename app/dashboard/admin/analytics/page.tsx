
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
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

const bookingColors: Record<string, string> = {
  pending: "var(--chart-1)",
  "in-progress": "var(--chart-2)",
  completed: "var(--chart-3)",
  cancelled: "var(--chart-4)",
};

const paymentColors: Record<string, string> = {
  paid: "var(--chart-1)",
  unpaid: "var(--chart-2)",
  failed: "var(--chart-3)",
  cancelled: "var(--chart-4)",
  refunded: "var(--chart-5)",
};

const bookingConfig: ChartConfig = {
  pending: { label: "Pending", color: "var(--chart-1)" },
  "in-progress": { label: "In Progress", color: "var(--chart-2)" },
  completed: { label: "Completed", color: "var(--chart-3)" },
  cancelled: { label: "Cancelled", color: "var(--chart-4)" },
};

const paymentConfig: ChartConfig = {
  paid: { label: "Paid", color: "var(--chart-1)" },
  unpaid: { label: "Unpaid", color: "var(--chart-2)" },
  failed: { label: "Failed", color: "var(--chart-3)" },
  cancelled: { label: "Cancelled", color: "var(--chart-4)" },
  refunded: { label: "Refunded", color: "var(--chart-5)" },
};

const monthlyRevenueConfig: ChartConfig = {
  revenueBDT: {
    label: "Revenue",
    color: "var(--chart-1)",
  },
};

const monthlyBookingConfig: ChartConfig = {
  bookings: {
    label: "Bookings",
    color: "var(--chart-2)",
  },
};

const specialtyConfig: ChartConfig = {
  consultations: {
    label: "Consultations",
    color: "var(--chart-3)",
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

function formatStatus(value: string) {
  return value
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <Card className="border-slate-200 shadow-sm">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">
              {title}
            </p>
            <h3 className="mt-2 text-2xl font-bold text-slate-900">
              {value}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {description}
            </p>
          </div>

          <div className="rounded-xl bg-slate-100 p-3">
            <Icon className="h-5 w-5 text-slate-700" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-[260px] items-center justify-center text-sm text-slate-400">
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
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <RefreshCw className="h-4 w-4 animate-spin" />
          Loading analytics...
        </div>
      </div>
    );
  }

  if (error && !analytics) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-4 text-center">
        <p className="text-sm text-red-600">{error}</p>
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-50"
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
    fill: bookingColors[item.status] ?? "var(--chart-5)",
  }));

  const paymentChartData = analytics.paymentStatus.map((item) => ({
    ...item,
    fill: paymentColors[item.status] ?? "var(--chart-5)",
  }));

  return (
    <div className="space-y-7 pb-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Analytics Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor DocSphere's overall performance and activity.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={formatCurrency(summary.totalRevenueBDT)}
          description="Revenue from all specialists"
          icon={CircleDollarSign}
        />

        <StatCard
          title="Total Bookings"
          value={summary.totalBookings.toLocaleString()}
          description="All appointments"
          icon={CalendarCheck}
        />

        <StatCard
          title="Active Users"
          value={summary.activeUsers.toLocaleString()}
          description="Active user accounts"
          icon={Users}
        />

        <StatCard
          title="Verified Specialists"
          value={summary.verifiedSpecialists.toLocaleString()}
          description="Approved and badge verified"
          icon={ShieldCheck}
        />
      </div>

      {/* Booking and payment status */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">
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
                  >
                    {bookingChartData.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={entry.fill}
                      />
                    ))}
                  </Pie>
                  <ChartLegend
                    content={<ChartLegendContent />}
                  />
                </PieChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">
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
                  >
                    {paymentChartData.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={entry.fill}
                      />
                    ))}
                  </Pie>
                  <ChartLegend
                    content={<ChartLegendContent />}
                  />
                </PieChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Monthly revenue */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">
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
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="month"
                    tickFormatter={formatMonth}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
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
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>

        {/* Monthly bookings */}
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">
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
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="month"
                    tickFormatter={formatMonth}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                  />
                  <ChartTooltip
                    content={<ChartTooltipContent />}
                  />
                  <Bar
                    dataKey="bookings"
                    fill="var(--color-bookings)"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Consultations by specialty */}
      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">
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
                <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="specialty"
                  width={125}
                  tickLine={false}
                  axisLine={false}
                />
                <ChartTooltip
                  content={<ChartTooltipContent />}
                />
                <Bar
                  dataKey="consultations"
                  fill="var(--color-consultations)"
                  radius={[0, 5, 5, 0]}
                />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
