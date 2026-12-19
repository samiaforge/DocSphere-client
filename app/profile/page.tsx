"use client";

import Link from "next/link";
import { ArrowLeft, Mail, Shield, UserRound } from "lucide-react";

import { useSession } from "@/lib/auth-client";

function getInitials(name?: string | null, email?: string | null) {
  const source = (name || email || "U").trim();
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function roleLabel(role: unknown) {
  if (role === "admin") return "Admin";
  if (role === "operator") return "Doctor / Operator";
  return "Patient (User)";
}

export default function ProfilePage() {
  const { data: session, isPending } = useSession();
  const user = session?.user as
    | { name?: string | null; email?: string | null; image?: string | null; role?: unknown }
    | undefined;

  return (
    <main className="min-h-screen bg-[#F2F6FA] px-4 pb-12 pt-28 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#52718C] transition hover:text-[#173B5B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <section className="mt-4 overflow-hidden rounded-2xl border border-[#DCE5ED] bg-white shadow-[0_18px_50px_-28px_rgba(23,59,91,0.28)]">
          <div className="relative overflow-hidden bg-gradient-to-r from-[#0f2f49] via-[#173B5B] to-[#1a5a7a] px-6 py-8 sm:px-8">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(34,211,238,0.28),transparent_55%)]"
            />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
              {isPending ? (
                <div className="h-20 w-20 animate-pulse rounded-full bg-white/20" />
              ) : user?.image ? (
                // eslint-disable-next-line @next/next/no-img-element -- external avatar URLs may not be configured in next/image.
                <img
                  src={user.image}
                  alt={user.name || "User profile"}
                  className="h-20 w-20 rounded-full object-cover ring-4 ring-cyan-300/30 ring-offset-2 ring-offset-[#173B5B]"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/15 text-xl font-bold text-white ring-4 ring-cyan-300/25 ring-offset-2 ring-offset-[#173B5B]">
                  {getInitials(user?.name, user?.email)}
                </div>
              )}

              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-100/75">
                  My Profile
                </p>
                <h1 className="mt-2 truncate text-2xl font-bold text-white sm:text-3xl">
                  {isPending ? "Loading profile..." : user?.name || "DocSphere User"}
                </h1>
                <p className="mt-2 text-sm text-cyan-50/80">
                  Manage your DocSphere account information.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {!isPending && !user ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                <p className="font-semibold">You are not signed in.</p>
                <p className="mt-1">Please sign in to view your profile.</p>
                <Link
                  href="/login?next=%2Fprofile"
                  className="mt-3 inline-flex rounded-lg bg-[#173B5B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#102F49]"
                >
                  Go to Login
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#DCE5ED] bg-[#F8FAFC] p-4">
                  <div className="flex items-center gap-2 text-[#173B5B]">
                    <UserRound className="h-4 w-4" />
                    <p className="text-sm font-semibold">Full Name</p>
                  </div>
                  <p className="mt-2 text-sm text-[#52718C]">
                    {isPending ? "Loading..." : user?.name || "Not available"}
                  </p>
                </div>

                <div className="rounded-xl border border-[#DCE5ED] bg-[#F8FAFC] p-4">
                  <div className="flex items-center gap-2 text-[#173B5B]">
                    <Mail className="h-4 w-4" />
                    <p className="text-sm font-semibold">Email Address</p>
                  </div>
                  <p className="mt-2 break-all text-sm text-[#52718C]">
                    {isPending ? "Loading..." : user?.email || "Not available"}
                  </p>
                </div>

                <div className="rounded-xl border border-[#DCE5ED] bg-[#F8FAFC] p-4 sm:col-span-2">
                  <div className="flex items-center gap-2 text-[#173B5B]">
                    <Shield className="h-4 w-4" />
                    <p className="text-sm font-semibold">Account Role</p>
                  </div>
                  <p className="mt-2 text-sm text-[#52718C]">
                    {isPending ? "Loading..." : roleLabel(user?.role)}
                  </p>
                  <p className="mt-2 text-xs leading-5 text-[#6B8298]">
                    Role-based access is managed by the system. Doctor access requires application review and Admin approval.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
