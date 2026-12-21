
"use client";

import { useEffect, useState } from "react";
import { Bookmark, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { normalizeRole } from "@/lib/auth-role";
import { useSession } from "@/lib/auth-client";
import {
  fetchSavedSpecialistStatus,
  saveSpecialist,
  unsaveSpecialist,
} from "@/lib/saved-specialists";

interface SaveSpecialistButtonProps {
  doctorId: string;
}

export function SaveSpecialistButton({ doctorId }: SaveSpecialistButtonProps) {
  const { data: session, isPending } = useSession();
  const role = normalizeRole(session?.user?.role);
  const isPatient = role === "user";

  const [saved, setSaved] = useState(false);
  const [checking, setChecking] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
  if (!isPatient) return;

  let cancelled = false;

  fetchSavedSpecialistStatus(doctorId)
    .then((value) => {
      if (!cancelled) setSaved(value);
    })
    .catch((err: unknown) => {
      if (!cancelled) {
        toast.error(
          err instanceof Error
            ? err.message
            : "Could not load saved status."
        );
      }
    })
    .finally(() => {
      if (!cancelled) setChecking(false);
    });

  return () => {
    cancelled = true;
  };
}, [doctorId, isPatient]);

  const handleToggle = async () => {
    if (!isPatient || checking || updating) return;

    setUpdating(true);

    try {
      if (saved) {
        await unsaveSpecialist(doctorId);
        setSaved(false);
        toast.success("Removed from saved specialists.");
      } else {
        await saveSpecialist(doctorId);
        setSaved(true);
        toast.success("Saved to your specialists.");
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not update saved specialists."
      );
    } finally {
      setUpdating(false);
    }
  };

  if (isPending || !isPatient) return null;

  const busy = checking || updating;
  const label = saved
    ? "Remove specialist from saved"
    : "Save specialist";

  return (
    <button
      type="button"
      onClick={() => void handleToggle()}
      disabled={busy}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      className="ml-60 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-60"
    >
      {busy ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Bookmark
          className={`h-4 w-4 ${saved ? "fill-primary text-primary" : ""}`}
        />
      )}
    </button>
  );
}
