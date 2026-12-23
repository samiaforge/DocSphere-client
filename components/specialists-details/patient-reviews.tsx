"use client";

import { useState, type FormEvent } from "react";
import { MessageSquareText, Star } from "lucide-react";

import { normalizeRole } from "@/lib/auth-role";
import { useSession } from "@/lib/auth-client";

const MAX_REVIEW_LENGTH = 500;

interface PatientReviewsProps {
  reviews?: {
    _id: string;
    patientName: string;
    rating: number;
    comment: string;
    createdAt: string;
  }[];
}

export function PatientReviews({ reviews = [] }: PatientReviewsProps) {
  const { data: session, isPending } = useSession();
  const role = normalizeRole(session?.user?.role);
  const isPatient = role === "user";

  const [review, setReview] = useState("");
  const [notice, setNotice] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!review.trim()) return;

    // Review persistence has no backend endpoint yet. Nothing is submitted
    // and no review is added to the list; the draft is kept as-is.
    setNotice("Review submission is not available yet.");
  };

  return (
    <section className="rounded-2xl border bg-card p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-2">
        <MessageSquareText className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">Patient Reviews</h2>
      </div>

      {reviews.length > 0 ? (
        <div className="space-y-5">
          {reviews.map((review) => (
            <article
              key={review._id}
              className="border-b pb-5 last:border-0 last:pb-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-medium">{review.patientName}</h3>

                <div className="flex items-center gap-1 text-sm">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span className="font-medium">{review.rating}/5</span>
                </div>
              </div>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {review.comment}
              </p>

              <p className="mt-2 text-xs text-muted-foreground">
                {new Date(review.createdAt).toLocaleDateString("en-BD", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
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
          <label htmlFor="patient-review" className="text-sm font-medium">
            Write a review
          </label>

          <textarea
            id="patient-review"
            value={review}
            onChange={(event) => {
              setReview(event.target.value);
              if (notice) setNotice("");
            }}
            maxLength={MAX_REVIEW_LENGTH}
            rows={4}
            placeholder="Share your experience with this specialist..."
            className="mt-2 w-full resize-y rounded-xl border bg-background px-3 py-2 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              {review.length}/{MAX_REVIEW_LENGTH} characters
            </p>

            <button
              type="submit"
              disabled={!review.trim()}
              className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Submit Review
            </button>
          </div>

          {notice && (
            <p className="mt-2 text-xs text-muted-foreground" role="status">
              {notice}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
