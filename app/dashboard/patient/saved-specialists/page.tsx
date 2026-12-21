"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Loader2,
  RefreshCw,
  Stethoscope,
  Trash2,
} from "lucide-react";

import {
  fetchSavedSpecialists,
  unsaveSpecialist,
  type SavedSpecialist,
} from "@/lib/saved-specialists";

function initialsOf(name: string | null) {
  const source = name?.trim();
  if (!source) return null;

  return source
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function SpecialistAvatar({ specialist }: { specialist: SavedSpecialist }) {
  const initials = initialsOf(specialist.name);

  if (specialist.profileImagePath) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- profile images may be hosted on ImgBB and remotePatterns are not configured.
      <img
        src={specialist.profileImagePath}
        alt={specialist.name || "Specialist"}
        className="h-14 w-14 shrink-0 rounded-full object-cover ring-1 ring-gray-200"
      />
    );
  }

  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary ring-1 ring-gray-200">
      {initials ? (
        <span className="text-sm font-semibold">{initials}</span>
      ) : (
        <Stethoscope className="h-6 w-6" />
      )}
    </div>
  );
}

export default function SavedSpecialistsPage() {
  const [specialists, setSpecialists] = useState<SavedSpecialist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchSavedSpecialists()
      .then((data) => {
        if (!cancelled) setSpecialists(Array.isArray(data) ? data : []);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setSpecialists([]);
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading saved specialists.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const handleRetry = () => {
    setError("");
    setLoading(true);
    setReloadToken((token) => token + 1);
  };

  const handleRemove = async (doctorId: string) => {
    setRemovingId(doctorId);
    setActionError("");

    try {
      await unsaveSpecialist(doctorId);
      setSpecialists((current) =>
        current.filter((item) => item.doctorId !== doctorId),
      );
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Could not remove this specialist.",
      );
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="w-full min-w-0 space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Patient Dashboard</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#173B5B]">
            Saved Specialists
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Specialists you bookmarked for later.
          </p>
        </div>

        <Link
          href="/find-specialists"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
        >
          <Stethoscope className="h-4 w-4" />
          Find Specialists
        </Link>
      </div>

      {actionError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {actionError}
        </div>
      )}

      {error ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-16 text-center">
          <p className="text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => void handleRetry()}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
        </div>
      ) : loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-xl border border-gray-200 bg-white"
            />
          ))}
        </div>
      ) : specialists.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white px-5 py-16 text-center">
          <Bookmark className="mb-3 h-10 w-10 text-gray-300" />
          <h2 className="font-semibold text-gray-900">
            No saved specialists yet
          </h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Open a specialist&apos;s profile and tap the bookmark icon to keep
            them here for later.
          </p>
          <Link
            href="/find-specialists"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
          >
            Browse Specialists
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {specialists.map((specialist) => {
            const isRemoving = removingId === specialist.doctorId;

            return (
              <article
                key={specialist.doctorId}
                className="flex flex-col rounded-xl border border-gray-200 bg-white p-5"
              >
                <div className="flex items-start gap-3">
                  <SpecialistAvatar specialist={specialist} />

                  <div className="min-w-0 flex-1">
                    <h2 className="truncate font-semibold text-gray-900">
                      {specialist.name || "Specialist"}
                    </h2>
                    <p className="mt-0.5 truncate text-sm font-medium text-primary">
                      {specialist.specialtyTitle}
                    </p>
                    <p className="mt-1 truncate text-xs text-gray-500">
                      {specialist.department}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleRemove(specialist.doctorId)}
                    disabled={isRemoving}
                    aria-label={`Remove ${specialist.name || "specialist"} from saved`}
                    title="Remove from saved"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-gray-200 text-gray-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    {isRemoving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                  <span className="text-xs text-gray-500">
                    {specialist.city}
                  </span>

                  <Link
                    href={`/find-specialists/${specialist.doctorId}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition hover:opacity-80"
                  >
                    View Details
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
