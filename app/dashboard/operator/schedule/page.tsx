
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  Plus,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  SlotTable,
  type ConsultationSlot,
} from "@/components/operator/schedule/slot-table";

import {
  SlotFormDialog,
  type SlotFormValues,
} from "@/components/operator/schedule/slot-form-dialog";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

type SlotMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const INITIAL_META: SlotMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false,
};

export default function SchedulePage() {
  const [slots, setSlots] = useState<ConsultationSlot[]>([]);
  const [meta, setMeta] = useState<SlotMeta>(INITIAL_META);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [dateFilter, setDateFilter] = useState("");
  const [modeFilter, setModeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] =
    useState<ConsultationSlot | null>(null);
  const [dialogKey, setDialogKey] = useState(0);
  const [slotToDelete, setSlotToDelete] =
    useState<ConsultationSlot | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const getToken = async () => {
    const result = await authClient.token();
    const token = result.data?.token;

    if (!token) {
      throw new Error("Authentication required. Please sign in again.");
    }

    return token;
  };

  const fetchSlots = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const token = await getToken();

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (dateFilter) params.set("date", dateFilter);
      if (modeFilter) params.set("mode", modeFilter);
      if (statusFilter) params.set("status", statusFilter);

      const response = await fetch(
        `${API_URL}/slots?${params.toString()}`,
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
          result.message || "Failed to fetch consultation slots.",
        );
      }

      const responseData = result.data;

      const slotList = Array.isArray(responseData)
        ? responseData
        : responseData?.data;

      setSlots(Array.isArray(slotList) ? slotList : []);

      setMeta(
        result.meta ??
          responseData?.meta ??
          INITIAL_META,
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong.";

      setError(message);
      setSlots([]);
    } finally {
      setLoading(false);
    }
  }, [page, dateFilter, modeFilter, statusFilter]);

  useEffect(() => {
  const loadSlots = async () => {
    await fetchSlots();
  };

  void loadSlots();
}, [fetchSlots]);

  const openAddDialog = () => {
    setSelectedSlot(null);
    setDialogKey((previous) => previous + 1);
    setDialogOpen(true);
  };

  const handleEdit = (slot: ConsultationSlot) => {
    setSelectedSlot(slot);
    setDialogKey((previous) => previous + 1);
    setDialogOpen(true);
  };

  const handleDialogOpenChange = (open: boolean) => {
    setDialogOpen(open);

    if (!open) {
      setSelectedSlot(null);
    }
  };

  const handleSaveSlot = async (values: SlotFormValues) => {
    try {
      const token = await getToken();

      const isEditing = Boolean(selectedSlot);

      const url = isEditing
        ? `${API_URL}/slots/${selectedSlot?._id}`
        : `${API_URL}/slots`;

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message ||
            `Failed to ${isEditing ? "update" : "create"} slot.`,
        );
      }

      toast.success(
        isEditing
          ? "Consultation slot updated successfully."
          : "Consultation slot created successfully.",
      );

      await fetchSlots();
    } catch (err) {
      throw err instanceof Error
        ? err
        : new Error("Failed to save consultation slot.");
    }
  };

  const handleDelete = (slot: ConsultationSlot) => {
    setSlotToDelete(slot);
  };

  const handleConfirmDelete = async () => {
    if (!slotToDelete) return;

    try {
      setDeleteLoading(true);
      const token = await getToken();

      const response = await fetch(
        `${API_URL}/slots/${slotToDelete._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to delete consultation slot.",
        );
      }

      toast.success("Consultation slot deleted successfully.");
      setSlotToDelete(null);

      await fetchSlots();
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to delete consultation slot.",
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleFilterChange = (
    field: "date" | "mode" | "status",
    value: string,
  ) => {
    setPage(1);

    if (field === "date") setDateFilter(value);
    if (field === "mode") setModeFilter(value);
    if (field === "status") setStatusFilter(value);
  };

  const clearFilters = () => {
    setDateFilter("");
    setModeFilter("");
    setStatusFilter("");
    setPage(1);
  };

  return (
    <div className="w-full min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-primary" />

            <h1 className="text-2xl font-bold tracking-tight text-[#173B5B]">
              Schedule & Slots
            </h1>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Manage your consultation schedule and availability.
          </p>
        </div>

        <Button onClick={openAddDialog}>
          <Plus className="mr-2 h-4 w-4" />
          Add Slot
        </Button>
      </div>

      {/* Summary */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <p className="text-sm text-gray-500">
          Total Consultation Slots
        </p>

        <p className="mt-1 text-2xl font-bold text-gray-900">
          {meta.total}
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
  <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
    <h2 className="font-semibold text-gray-900">
      Filter Slots
    </h2>

    <Button
      variant="ghost"
      size="sm"
      onClick={clearFilters}
    >
      Clear Filters
    </Button>
  </div>

  <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
    <div className="flex min-w-0 flex-col gap-1.5">
      <label
        htmlFor="filter-date"
        className="text-sm font-medium text-gray-600"
      >
        Date
      </label>

      <Input
        id="filter-date"
        type="date"
        value={dateFilter}
        onChange={(event) =>
          handleFilterChange("date", event.target.value)
        }
        className="h-10 w-full"
      />
    </div>

    <div className="flex min-w-0 flex-col gap-1.5">
      <label
        htmlFor="filter-mode"
        className="text-sm font-medium text-gray-600"
      >
        Consultation Mode
      </label>

      <select
        id="filter-mode"
        value={modeFilter}
        onChange={(event) =>
          handleFilterChange("mode", event.target.value)
        }
        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <option value="">All Modes</option>
        <option value="online">Online</option>
        <option value="in-person">In-person</option>
      </select>
    </div>

    <div className="flex min-w-0 flex-col gap-1.5">
      <label
        htmlFor="filter-status"
        className="text-sm font-medium text-gray-600"
      >
        Status
      </label>

      <select
        id="filter-status"
        value={statusFilter}
        onChange={(event) =>
          handleFilterChange("status", event.target.value)
        }
        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <option value="">All Statuses</option>
        <option value="available">Available</option>
        <option value="booked">Booked</option>
        <option value="cancelled">Cancelled</option>
      </select>
    </div>

    <div className="min-w-0">
      <Button
        variant="outline"
        className="h-10 w-full"
        onClick={() => void fetchSlots()}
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
  </div>
</div>

      {/* Slot Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">
            Consultation Slots
          </h2>

          <span className="text-sm text-gray-500">
            {meta.total} slots found
          </span>
        </div>

        {loading ? (
          <div className="rounded-xl border border-gray-200 bg-white py-16 text-center text-sm text-gray-500">
            Loading consultation slots...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-sm text-red-600">{error}</p>

            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => void fetchSlots()}
            >
              Try Again
            </Button>
          </div>
        ) : (
          <SlotTable
            slots={slots}
            onEdit={handleEdit}
            onDelete={handleDelete}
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

      {/* Add / Edit Dialog */}
      <SlotFormDialog
        key={`${selectedSlot?._id ?? "new-slot"}-${dialogKey}`}
        open={dialogOpen}
        onOpenChange={handleDialogOpenChange}
        initialSlot={selectedSlot}
        onSubmit={handleSaveSlot}
      />

      <ConfirmDialog
        open={Boolean(slotToDelete)}
        onOpenChange={(open) => {
          if (!open) setSlotToDelete(null);
        }}
        title="Delete consultation slot?"
        description="This will permanently remove the selected consultation slot. This action cannot be undone."
        confirmLabel="Delete Slot"
        tone="destructive"
        confirming={deleteLoading}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
