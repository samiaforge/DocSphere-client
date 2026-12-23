"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CalendarCheck2,
  CheckCircle2,
  Loader2,
  MessageSquareText,
  Star,
} from "lucide-react";

import { normalizeRole } from "@/lib/auth-role";
import { useSession } from "@/lib/auth-client";
import { getApiAccessToken } from "@/lib/auth-token";
import { ReviewApiError, submitReview } from "@/lib/patient-reviews";
import { cn } from "@/lib/utils";

const MAX_REVIEW_LENGTH = 500;
const STAR_VALUES = [1, 2, 3, 4, 5] as const;
const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface PatientReviewItem {
  _id: string;
  patientName: string | null;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ReviewableAppointment {
  _id: string;
  doctorId: string;
  date: string;
  startTime: string;
  endTime: string;
  mode: "online" | "in-person";
  status: string;
}

interface PatientReviewsProps {
  doctorId: string;
  reviews?: PatientReviewItem[];
  averageRating?: number | null;
  totalReviews?: number;
}

interface FieldErrors {
  appointmentId?: string;
  rating?: string;
  comment?: string;
}

const reviewDateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Dhaka",
});

function formatReviewDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : reviewDateFormatter.format(date);
}

function formatAppointmentDate(dateString: string) {
  const [year, month, day] = dateString.split("-").map(Number);
  if (!year || !month || !day) return dateString;

  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatAppointmentTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return time;

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function PatientReviews({
  doctorId,
  reviews = [],
  averageRating = null,
  totalReviews,
}: PatientReviewsProps) {
  const { data: session, isPending } = useSession();
  const role = normalizeRole(session?.user?.role);
  const isPatient = role === "user";
  const router = useRouter();

  const [appointments, setAppointments] = useState<ReviewableAppointment[]>(
    [],
  );
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [appointmentsError, setAppointmentsError] = useState("");

  const [appointmentId, setAppointmentId] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [review, setReview] = useState("");

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const reviewCount = totalReviews ?? reviews.length;

  const fetchAppointments = useCallback(async () => {
    if (!API_URL) {
      setAppointmentsError("API URL is not configured.");
      return;
    }

    setLoadingAppointments(true);
    setAppointmentsError("");

    try {
      const token = await getApiAccessToken();

      const response = await fetch(
        `${API_URL}/appointments/me?status=completed&limit=50`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load your completed appointments.",
        );
      }

      const list = Array.isArray(result.data) ? result.data : [];
      setAppointments(
        list.filter(
          (appointment: ReviewableAppointment) =>
            String(appointment.doctorId) === doctorId &&
            appointment.status === "completed",
        ),
      );
    } catch (error) {
      setAppointments([]);
      setAppointmentsError(
        error instanceof Error
          ? error.message
          : "Failed to load your completed appointments.",
      );
    } finally {
      setLoadingAppointments(false);
    }
  }, [doctorId]);

  useEffect(() => {
    if (!isPatient) return;

    const timer = window.setTimeout(() => {
      void fetchAppointments();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPatient, fetchAppointments]);

  const clearFeedback = () => {
    setFormError("");
    setSuccessMessage("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isPatient || submitting) return;

    const trimmedComment = review.trim();
    const nextErrors: FieldErrors = {};

    if (!appointmentId) {
      nextErrors.appointmentId = "Select a completed appointment to review.";
    }
    if (rating < 1 || rating > 5) {
      nextErrors.rating = "Choose a rating from 1 to 5 stars.";
    }
    if (!trimmedComment) {
      nextErrors.comment = "Write a short review.";
    }

    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setFormError("");
    setSuccessMessage("");

    try {
      await submitReview({
        appointmentId,
        rating,
        comment: trimmedComment,
      });

      // The reviewed appointment cannot be reviewed twice, so drop it from the
      // picker, reset the form, and re-render the server data so the new review
      // and the updated specialist rating appear immediately.
      setAppointments((current) =>
        current.filter((appointment) => appointment._id !== appointmentId),
      );
      setAppointmentId("");
      setRating(0);
      setHoverRating(0);
      setReview("");
      setFieldErrors({});
      setSuccessMessage("Thank you! Your review has been published.");
      router.refresh();
    } catch (error) {
      if (error instanceof ReviewApiError) {
        setFormError([error.message, ...error.details].join(" "));
      } else {
        setFormError(
          error instanceof Error
            ? error.message
            : "Something went wrong while submitting your review.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border bg-card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquareText className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Patient Reviews</h2>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-400/30 ring-inset">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {averageRating !== null ? (
            <>
              <span>{averageRating.toFixed(1)}</span>
              <span className="font-normal text-amber-700/70">
                ({reviewCount} review{reviewCount === 1 ? "" : "s"})
              </span>
            </>
          ) : (
            <span className="font-normal">No ratings yet</span>
          )}
        </span>
      </div>

      {reviews.length > 0 ? (
        <div className="space-y-5">
          {reviews.map((item) => (
            <article
              key={item._id}
              className="border-b pb-5 last:border-0 last:pb-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-medium">
                  {item.patientName?.trim() || "Verified Patient"}
                </h3>

                <div className="flex items-center gap-1 text-sm">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span className="font-medium">{item.rating}/5</span>
                </div>
              </div>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {item.comment}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                {formatReviewDate(item.createdAt)}
              </p>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <MessageSquareText className="mb-3 h-9 w-9 text-muted-foreground/50" />

          <p className="font-medium">No reviews yet</p>

          <p className="mt-1 text-sm text-muted-foreground">
            Patient reviews will appear here when available.
          </p>
        </div>
      )}

      {!isPending && isPatient && (
        <form onSubmit={handleSubmit} className="mt-5 border-t pt-5">
          <h3 className="text-sm font-medium">Write a review</h3>

          <div className="mt-4">
            <label htmlFor="review-appointment" className="text-sm font-medium">
              Completed appointment
            </label>

            <select
              id="review-appointment"
              value={appointmentId}
              onChange={(event) => {
                setAppointmentId(event.target.value);
                setFieldErrors((current) => ({
                  ...current,
                  appointmentId: undefined,
                }));
                clearFeedback();
              }}
              disabled={
                submitting ||
                loadingAppointments ||
                appointments.length === 0
              }
              aria-invalid={Boolean(fieldErrors.appointmentId)}
              aria-describedby={
                fieldErrors.appointmentId ? "review-appointment-error" : undefined
              }
              className="mt-2 w-full rounded-xl border bg-background px-3 py-2 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="">
                {loadingAppointments
                  ? "Loading your appointments..."
                  : appointments.length === 0
                    ? "No completed appointments available"
                    : "Select an appointment"}
              </option>

              {appointments.map((appointment) => (
                <option key={appointment._id} value={appointment._id}>
                  {formatAppointmentDate(appointment.date)} ·{" "}
                  {formatAppointmentTime(appointment.startTime)}–
                  {formatAppointmentTime(appointment.endTime)} ·{" "}
                  {appointment.mode === "online" ? "Online" : "In-person"}
                </option>
              ))}
            </select>

            {fieldErrors.appointmentId && (
              <p
                id="review-appointment-error"
                className="mt-1 text-xs text-destructive"
              >
                {fieldErrors.appointmentId}
              </p>
            )}

            {appointmentsError && (
              <p className="mt-1 text-xs text-destructive">
                {appointmentsError}
              </p>
            )}

            {!loadingAppointments &&
              !appointmentsError &&
              appointments.length === 0 && (
                <p className="mt-1 text-xs text-muted-foreground">
                  You can review this specialist after a completed
                  consultation.
                </p>
              )}
          </div>

          <fieldset className="mt-4">
            <legend className="text-sm font-medium">Rating</legend>

            <div
              className="mt-1.5 flex items-center gap-1"
              onMouseLeave={() => setHoverRating(0)}
            >
              {STAR_VALUES.map((value) => (
                <label
                  key={value}
                  onMouseEnter={() => setHoverRating(value)}
                  className="cursor-pointer rounded-md p-0.5 transition hover:scale-110"
                >
                  <input
                    type="radio"
                    name="review-rating"
                    value={value}
                    checked={rating === value}
                    disabled={submitting}
                    onChange={() => {
                      setRating(value);
                      setFieldErrors((current) => ({
                        ...current,
                        rating: undefined,
                      }));
                      clearFeedback();
                    }}
                    className="peer sr-only"
                  />
                  <Star
                    aria-hidden="true"
                    className={cn(
                      "h-7 w-7 rounded transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary/50",
                      value <= (hoverRating || rating)
                        ? "fill-amber-400 text-amber-400"
                        : "text-muted-foreground/35",
                    )}
                  />
                  <span className="sr-only">
                    {value} star{value === 1 ? "" : "s"}
                  </span>
                </label>
              ))}

              <span className="ml-1 text-xs text-muted-foreground">
                {rating > 0 ? `${rating}/5` : "Select a rating"}
              </span>
            </div>

            {fieldErrors.rating && (
              <p className="mt-1 text-xs text-destructive">
                {fieldErrors.rating}
              </p>
            )}
          </fieldset>

          <div className="mt-4">
            <label htmlFor="patient-review" className="text-sm font-medium">
              Your review
            </label>

            <textarea
              id="patient-review"
              value={review}
              onChange={(event) => {
                setReview(event.target.value);
                setFieldErrors((current) => ({
                  ...current,
                  comment: undefined,
                }));
                clearFeedback();
              }}
              disabled={submitting}
              maxLength={MAX_REVIEW_LENGTH}
              rows={4}
              placeholder="Share your experience with this specialist..."
              aria-invalid={Boolean(fieldErrors.comment)}
              aria-describedby={
                fieldErrors.comment ? "patient-review-error" : undefined
              }
              className="mt-2 w-full resize-y rounded-xl border bg-background px-3 py-2 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60"
            />

            {fieldErrors.comment && (
              <p
                id="patient-review-error"
                className="mt-1 text-xs text-destructive"
              >
                {fieldErrors.comment}
              </p>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              {review.length}/{MAX_REVIEW_LENGTH} characters
            </p>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
          </div>

          {formError && (
            <p
              className="mt-3 flex items-start gap-1.5 text-xs text-destructive"
              role="alert"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{formError}</span>
            </p>
          )}

          {successMessage && (
            <p
              className="mt-3 flex items-start gap-1.5 text-xs font-medium text-emerald-600"
              role="status"
            >
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{successMessage}</span>
            </p>
          )}
        </form>
      )}

      {!isPending && !isPatient && session?.user && (
        <p className="mt-5 flex items-center gap-1.5 border-t pt-5 text-xs text-muted-foreground">
          <CalendarCheck2 className="h-3.5 w-3.5" />
          Only patients can submit reviews.
        </p>
      )}
    </section>
  );
}
