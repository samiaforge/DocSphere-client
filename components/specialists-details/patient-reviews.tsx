
import { MessageSquareText, Star } from "lucide-react";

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
    </section>
  );
}
