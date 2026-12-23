import { BadgeCheck, MessageSquareText, Star } from "lucide-react";

import type { FeaturedReview } from "@/lib/reviews";
import { ReviewCarousel } from "./review-carousel";

interface FeaturedReviewsSectionProps {
  reviews: FeaturedReview[];
}

/**
 * Home page patient feedback section, rendered immediately before the Footer.
 * Reviews come from the real Featured Reviews API; nothing is mocked, and an
 * empty response shows a neutral empty state instead of placeholder cards.
 */
export function FeaturedReviewsSection({ reviews }: FeaturedReviewsSectionProps) {
  return (
    <section
      id="patient-reviews"
      aria-labelledby="featured-reviews-heading"
      className="relative scroll-mt-24 overflow-hidden border-t border-border bg-[linear-gradient(180deg,#f4f9fc_0%,#eef6fb_55%,#f8fbfd_100%)] py-16 sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 size-72 rounded-full bg-sky-200/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-0 size-80 rounded-full bg-cyan-200/35 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.18em] text-[#285b85] uppercase">
            Patient Stories
          </p>
          <h2
            id="featured-reviews-heading"
            className="mt-2.5 text-3xl font-bold tracking-tight text-[#173B5B] sm:text-4xl"
          >
            What Our Patients Say
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#52718C]">
            Real experiences from patients who found their specialist through
            DocSphere.
          </p>
        </div>

        {reviews.length > 0 ? (
          <div className="mt-10 sm:mt-12">
            <ReviewCarousel reviews={reviews} />
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#c9dfeb] bg-white/70 px-6 py-14 text-center backdrop-blur-sm sm:mt-12">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-[#e8f5fa] text-[#285b85]">
              <MessageSquareText aria-hidden="true" className="size-6" />
            </span>

            <p className="mt-4 text-base font-semibold text-[#173B5B]">
              No patient reviews yet
            </p>
            <p className="mt-1.5 max-w-md text-sm leading-6 text-[#52718C]">
              Verified reviews from completed consultations will appear here as
              soon as patients share them.
            </p>
          </div>
        )}

        <p className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-center text-xs font-medium text-[#52718C]">
          <span className="inline-flex items-center gap-1.5">
            <BadgeCheck aria-hidden="true" className="size-4 text-emerald-600" />
            Verified patient feedback
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Star aria-hidden="true" className="size-4 fill-amber-400 text-amber-400" />
            Published reviews only
          </span>
        </p>
      </div>
    </section>
  );
}
