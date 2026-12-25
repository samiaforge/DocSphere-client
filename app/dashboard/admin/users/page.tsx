
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Eye,
  Pencil,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  Loader2,
  Users,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const PAGE_SIZE = 10;
const CONTACT_NOT_PROVIDED = "Contact not provided";

type UserRole = "user" | "operator" | "admin";
type UserStatus = "active" | "inactive";

type AdminUser = {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  status: UserStatus;
  phone?: string | null;
  bio?: string;
  createdAt: string;
};

type UserResponse = {
  data: AdminUser[];
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

const roleStyles: Record<UserRole, string> = {
  operator: "bg-purple-50 text-purple-700 ring-purple-200",
  user: "bg-blue-50 text-blue-700 ring-blue-200",
  admin: "bg-amber-50 text-amber-700 ring-amber-200",
};

function formatDate(date: string) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function getRoleLabel(role: UserRole) {
  if (role === "operator") return "OPERATOR";
  if (role === "admin") return "ADMIN";
  return "USER";
}

function getErrorMessage(data: unknown) {
  if (
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    typeof data.message === "string"
  ) {
    return data.message;
  }

  return "Something went wrong. Please try again.";
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);

  const [editRole, setEditRole] = useState<UserRole>("user");
  const [editStatus, setEditStatus] = useState<UserStatus>("active");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token not found.");
      }

      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      const response = await fetch(
        `${API_URL}/admin/users?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(getErrorMessage(result));
      }

      const responseData = result as UserResponse;

      setUsers(responseData.data ?? []);
      setTotal(responseData.meta?.total ?? 0);
      setTotalPages(responseData.meta?.totalPages ?? 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load users."
      );
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchUsers();
    }, 300);

    return () => window.clearTimeout(timer);
  }, [fetchUsers]);

  const openEditModal = (user: AdminUser) => {
    setEditingUser(user);
    setEditRole(user.role);
    setEditStatus(user.status);
    setSaveError("");
  };

  const handleUpdateUser = async () => {
    if (!editingUser) return;

    try {
      setSaving(true);
      setSaveError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token not found.");
      }

      const response = await fetch(
        `${API_URL}/admin/users/${editingUser._id}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            role: editRole,
            status: editStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(getErrorMessage(result));
      }

      setEditingUser(null);
      await fetchUsers();
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Failed to update user."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Page Title and Search */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#173B5B]">
            All Users
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage all registered patients, specialists and administrators.
          </p>
        </div>

        <div className="relative w-full lg:max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search name, email, role..."
            className="h-11 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="w-20 px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Avatar
                </th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Name
                </th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Role
                </th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Status
                </th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Contact
                </th>
                <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Joined
                </th>
                <th className="px-5 py-4 text-center text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin text-blue-600" />
                    <p className="mt-3 text-sm text-gray-500">
                      Loading users...
                    </p>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <p className="text-sm text-red-600">{error}</p>
                    <button
                      onClick={() => void fetchUsers()}
                      className="mt-3 text-sm font-semibold text-blue-600 hover:underline"
                    >
                      Try again
                    </button>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <Users className="mx-auto h-8 w-8 text-gray-300" />
                    <p className="mt-3 text-sm font-medium text-gray-700">
                      No users found
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      Try another search term.
                    </p>
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr
                    key={user._id}
                    className="transition-colors hover:bg-gray-50/70"
                  >
                    <td className="px-5 py-4">
                      {user.image ? (
                        <img
                          src={user.image}
                          alt={user.name}
                          className="h-10 w-10 rounded-full border border-gray-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">
                          {getInitials(user.name || "User")}
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900">
                        {user.name}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500">
                        {user.email}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ring-1 ring-inset ${roleStyles[user.role]}`}
                      >
                        {getRoleLabel(user.role)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-bold tracking-wide text-green-700 ring-1 ring-inset ring-green-200">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                        {user.status.toUpperCase()}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {user.phone || CONTACT_NOT_PROVIDED}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(user.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedUser(user)}
                          title="View user"
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(user)}
                          title="Edit user"
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-4 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Items per page: <span className="font-semibold text-gray-800">10</span>
            <span className="mx-2 text-gray-300">|</span>
            Total: <span className="font-semibold text-gray-800">{total}</span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            <span className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white">
              {page}
            </span>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="flex h-9 items-center gap-1 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* View User Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedUser(null);
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">
                User Details
              </h2>
              <button
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 flex flex-col items-center border-b border-gray-100 pb-6">
              {selectedUser.image ? (
                <img
                  src={selectedUser.image}
                  alt={selectedUser.name}
                  className="h-20 w-20 rounded-full border border-gray-200 object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-xl font-bold text-blue-700">
                  {getInitials(selectedUser.name || "User")}
                </div>
              )}

              <h3 className="mt-3 text-lg font-bold text-gray-900">
                {selectedUser.name}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                {selectedUser.email}
              </p>
            </div>

            <div className="mt-5 space-y-4">
              <DetailRow
                label="Role"
                value={getRoleLabel(selectedUser.role)}
              />
              <DetailRow
                label="Status"
                value={selectedUser.status.toUpperCase()}
              />
              <DetailRow
                label="Phone"
                value={selectedUser.phone || CONTACT_NOT_PROVIDED}
              />
              <DetailRow
                label="Bio"
                value={selectedUser.bio || "No bio set"}
              />
            </div>

            <button
              onClick={() => setSelectedUser(null)}
              className="mt-7 h-11 w-full rounded-lg bg-[#173B5B] text-sm font-semibold text-white transition hover:bg-[#071623]"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Update User Modal */}
      {editingUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setEditingUser(null);
            }
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Update User
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Update role and account status.
                </p>
              </div>

              <button
                onClick={() => setEditingUser(null)}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-40"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  User
                </label>
                <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                  <p className="text-sm font-semibold text-gray-900">
                    {editingUser.name}
                  </p>
                  <p className="mt-0.5 text-xs text-gray-500">
                    {editingUser.email}
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="user-role"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Role
                </label>
                <select
                  id="user-role"
                  value={editRole}
                  onChange={(event) =>
                    setEditRole(event.target.value as UserRole)
                  }
                  className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="user">USER (Patient)</option>
                  <option value="operator">OPERATOR (Specialist)</option>
                  <option value="admin">ADMIN</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="user-status"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Account Status
                </label>
                <select
                  id="user-status"
                  value={editStatus}
                  onChange={(event) =>
                    setEditStatus(event.target.value as UserStatus)
                  }
                  className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="active">ACTIVE</option>
                  <option value="inactive">INACTIVE</option>
                </select>
              </div>
            </div>

            {saveError && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {saveError}
              </p>
            )}

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                disabled={saving}
                onClick={() => setEditingUser(null)}
                className="h-10 rounded-lg border border-gray-200 px-4 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => void handleUpdateUser()}
                className="flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="shrink-0 text-sm text-gray-500">{label}</span>
      <span className="break-words text-right text-sm font-medium text-gray-900">
        {value}
      </span>
    </div>
  );
}
