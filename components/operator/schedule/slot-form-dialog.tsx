
"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type { ConsultationSlot } from "./slot-table";

export type SlotFormValues = {
  date: string;
  startTime: string;
  endTime: string;
  consultationFeeBDT: number;
  mode: "online" | "in-person";
};

type SlotFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialSlot?: ConsultationSlot | null;
  onSubmit: (values: SlotFormValues) => Promise<void>;
};

/**
 * Dialog-local form state. The fee is held as a string so an untouched input
 * stays empty instead of rendering `0`, and is parsed back to a number on
 * submit.
 */
type SlotFormState = Omit<SlotFormValues, "consultationFeeBDT"> & {
  consultationFeeBDT: string;
};

const EMPTY_FORM: SlotFormState = {
  date: "",
  startTime: "",
  endTime: "",
  consultationFeeBDT: "",
  mode: "online",
};

function getInitialForm(
  slot?: ConsultationSlot | null,
): SlotFormState {
  if (!slot) return { ...EMPTY_FORM };

  return {
    date: slot.date,
    startTime: slot.startTime,
    endTime: slot.endTime,
    consultationFeeBDT: String(slot.consultationFeeBDT),
    mode: slot.mode,
  };
}

export function SlotFormDialog({
  open,
  onOpenChange,
  initialSlot,
  onSubmit,
}: SlotFormDialogProps) {
  const [form, setForm] = useState<SlotFormState>(() =>
    getInitialForm(initialSlot),
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isEditing = Boolean(initialSlot);

  const handleChange = <K extends keyof SlotFormState>(
    field: K,
    value: SlotFormState[K],
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setError("");

    if (!form.date || !form.startTime || !form.endTime) {
      setError("Please fill in all required fields.");
      return;
    }

    if (form.endTime <= form.startTime) {
      setError("End time must be later than start time.");
      return;
    }

    const consultationFeeBDT = Number(form.consultationFeeBDT);

    if (
      form.consultationFeeBDT.trim() === "" ||
      !Number.isFinite(consultationFeeBDT) ||
      consultationFeeBDT < 0 ||
      consultationFeeBDT > 100000
    ) {
      setError("Fee must be between ৳0 and ৳100,000.");
      return;
    }

    try {
      setLoading(true);

      await onSubmit({ ...form, consultationFeeBDT });

      setForm({ ...EMPTY_FORM });
      onOpenChange(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            {isEditing
              ? "Edit Consultation Slot"
              : "Add Consultation Slot"}
          </DialogTitle>

          <DialogDescription>
            {isEditing
              ? "Update your consultation schedule details."
              : "Set a date and time for your patient consultations."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="slot-date">Date</Label>
            <Input
              id="slot-date"
              type="date"
              value={form.date}
              onChange={(event) =>
                handleChange("date", event.target.value)
              }
              required
              disabled={loading}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="slot-start-time">Start Time</Label>
              <Input
                id="slot-start-time"
                type="time"
                value={form.startTime}
                onChange={(event) =>
                  handleChange("startTime", event.target.value)
                }
                required
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slot-end-time">End Time</Label>
              <Input
                id="slot-end-time"
                type="time"
                value={form.endTime}
                onChange={(event) =>
                  handleChange("endTime", event.target.value)
                }
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="slot-fee">
              Consultation Fee (BDT)
            </Label>

            <Input
              id="slot-fee"
              type="number"
              min={0}
              max={100000}
              step="1"
              placeholder="Enter consultation fee"
              value={form.consultationFeeBDT}
              onChange={(event) =>
                handleChange(
                  "consultationFeeBDT",
                  event.target.value,
                )
              }
              required
              disabled={loading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="slot-mode">Consultation Mode</Label>

            <select
              id="slot-mode"
              value={form.mode}
              onChange={(event) =>
                handleChange(
                  "mode",
                  event.target.value as SlotFormValues["mode"],
                )
              }
              disabled={loading}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="online">Online</option>
              <option value="in-person">In-person</option>
            </select>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600"
            >
              {error}
            </p>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={loading}>
              {loading && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}

              {loading
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Add Slot"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
