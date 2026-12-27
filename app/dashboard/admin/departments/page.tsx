"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  X,
  Loader2,
  Building2,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const PAGE_SIZE = 10;

type DepartmentStatus = "active" | "inactive";

type Department = {
  _id: string;
  name: string;
  description: string;
  iconName: string;
  status?: DepartmentStatus;
  isActive?: boolean;
  specialistCount: number;
};

type DepartmentFormValues = {
  name: string;
  description: string;
  iconName: string;
  status: DepartmentStatus;
};

const INITIAL_FORM: DepartmentFormValues = {
  name: "",
  description: "",
  iconName: "stethoscope",
  status: "active",
};

export default function AdminDepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);

  const [form, setForm] =
    useState<DepartmentFormValues>(INITIAL_FORM);

  const [departmentToDelete, setDepartmentToDelete] =
    useState<Department | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const fetchDepartments = useCallback(async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/departments`,
        { cache: "no-store" },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load departments.",
        );
      }

      const departmentList: Department[] = Array.isArray(result.data)
        ? result.data
        : [];

      const filtered = departmentList.filter((department) =>
        `${department.name} ${department.description}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      );

      setTotal(filtered.length);

      const start = (page - 1) * PAGE_SIZE;

      setDepartments(filtered.slice(start, start + PAGE_SIZE));
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not load departments.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchDepartments();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchDepartments]);

  function openCreateDialog() {
    setSelectedDepartment(null);
    setForm(INITIAL_FORM);
    setDialogOpen(true);
  }

  function openEditDialog(department: Department) {
    setSelectedDepartment(department);

    setForm({
      name: department.name,
      description: department.description || "",
      iconName: department.iconName || "stethoscope",
      status:
        department.status ||
        (department.isActive === false ? "inactive" : "active"),
    });

    setDialogOpen(true);
  }

  async function getToken() {
    const { data } = await authClient.token();

    if (!data?.token) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    return data.token;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.name.trim()) {
      toast.error("Department name is required.");
      return;
    }

    try {
      setSubmitting(true);

      const token = await getToken();

      const isEditing = Boolean(selectedDepartment);

      const url = isEditing
        ? `${API_URL}/admin/departments/${selectedDepartment?._id}`
        : `${API_URL}/admin/departments`;

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.name.trim(),
          description: form.description.trim(),
          iconName: form.iconName.trim() || "stethoscope",
          status: form.status,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to save department.",
        );
      }

      toast.success(
        isEditing
          ? "Department updated successfully."
          : "Department created successfully.",
      );

      setDialogOpen(false);
      setForm(INITIAL_FORM);
      setSelectedDepartment(null);

      await fetchDepartments();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function handleDelete(department: Department) {
    setDepartmentToDelete(department);
  }

  async function handleConfirmDelete() {
    if (!departmentToDelete) return;

    try {
      setDeleteLoading(true);
      const token = await getToken();

      const response = await fetch(
        `${API_URL}/admin/departments/${departmentToDelete._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to delete department.",
        );
      }

      toast.success("Department deleted successfully.");
      setDepartmentToDelete(null);

      if (departments.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await fetchDepartments();
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not delete department.",
      );
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div className="w-full min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#173B5B]">
            Medical Departments
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage clinical specialties and platform categories.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateDialog}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#173B5B] px-4 text-sm font-medium text-white transition hover:bg-[#13304a]"
        >
          <Plus size={18} />
          Add Department
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
        <Search size={18} className="shrink-0 text-gray-400" />

        <input
          type="text"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Filter departments..."
          className="w-full bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
        />
      </div>

      {/* Department Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                <th className="px-6 py-4">Department Name</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Specialists</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <Loader2 className="mx-auto animate-spin text-blue-600" />
                    <p className="mt-2 text-sm text-gray-500">
                      Loading departments...
                    </p>
                  </td>
                </tr>
              ) : departments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-16 text-center">
                    <Building2
                      size={30}
                      className="mx-auto text-gray-300"
                    />
                    <p className="mt-3 text-sm font-medium text-gray-700">
                      No departments found
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Add a department or try another search.
                    </p>
                  </td>
                </tr>
              ) : (
                departments.map((department) => {
                  const isActive =
                    department.status
                      ? department.status === "active"
                      : department.isActive !== false;

                  return (
                    <tr
                      key={department._id}
                      className="transition hover:bg-gray-50/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#135c9c]">
                            <Building2 size={19} />
                          </div>

                          <span className="text-sm font-semibold text-gray-800">
                            {department.name}
                          </span>
                        </div>
                      </td>

                      <td className="max-w-xs px-6 py-4">
                        <p className="truncate text-sm text-gray-500">
                          {department.description || "No description"}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex min-w-9 items-center justify-center rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-[#135c9c]">
                          {department.specialistCount ?? 0}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                            isActive
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isActive ? "bg-green-500" : "bg-gray-400"
                            }`}
                          />
                          {isActive ? "ACTIVE" : "INACTIVE"}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditDialog(department)}
                            title="Edit department"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleDelete(department)}
                            title="Delete department"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-medium text-gray-700">
              {total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1}
            </span>
            {" - "}
            <span className="font-medium text-gray-700">
              {Math.min(page * PAGE_SIZE, total)}
            </span>
            {" of "}
            <span className="font-medium text-gray-700">{total}</span>
            {" departments"}
          </p>

          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <span className="text-sm text-gray-500">
              {PAGE_SIZE} per page
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((current) => current - 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
              </button>

              <span className="min-w-8 text-center text-sm font-medium text-gray-700">
                {page}
              </span>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((current) => current + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Create / Edit Dialog */}
      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {selectedDepartment
                    ? "Edit Department"
                    : "Add Department"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Enter the department information below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setDialogOpen(false)}
                disabled={submitting}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Department Name
                </label>

                <input
                  required
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="e.g. Endocrinology"
                  className="h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Icon Name (Lucide)
                </label>

                <input
                  value={form.iconName}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      iconName: event.target.value,
                    }))
                  }
                  placeholder="e.g. heart-pulse"
                  className="h-11 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                <p className="mt-1.5 text-xs text-gray-400">
                  Use a kebab-case Lucide icon name, e.g. heart-pulse.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Scope of care and clinical conditions..."
                  className="w-full resize-none rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Status
                </label>

                <select
                  value={form.status}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      status: event.target.value as DepartmentStatus,
                    }))
                  }
                  className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
                <button
                  type="button"
                  onClick={() => setDialogOpen(false)}
                  disabled={submitting}
                  className="h-10 rounded-lg border border-gray-200 px-4 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting && (
                    <Loader2 size={16} className="animate-spin" />
                  )}
                  {selectedDepartment
                    ? "Save Changes"
                    : "Create Department"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(departmentToDelete)}
        onOpenChange={(open) => {
          if (!open) setDepartmentToDelete(null);
        }}
        title="Delete department?"
        description={
          departmentToDelete
            ? `Are you sure you want to delete ${departmentToDelete.name}? This action cannot be undone.`
            : "This action cannot be undone."
        }
        confirmLabel="Delete Department"
        tone="destructive"
        confirming={deleteLoading}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}