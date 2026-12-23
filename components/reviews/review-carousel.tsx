"use client";

import * as React from "react";
import useEmblaCarousel from "embla-carousel-react";
import {
  ChevronLeft,
  ChevronRight,
  Quote,
  Star,
  Stethoscope,
} from "lucide-react";

import type { FeaturedReview } from "@/lib/reviews";
import { cn } from "@/lib/utils";

const STAR_VALUES = [1, 2, 3, 4, 5] as const;

// Fixed locale and time zone keep the server-rendered and hydrated markup
// identical regardless of where the page is rendered.
const reviewDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const formatReviewDate = (value: string): string => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : reviewDateFormatter.format(date);
};

const getInitials = (name: string | null | undefined): string => {
  const parts = name?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (parts.length === 0) return "P";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
};

// Rotates through the brand palette so neighbouring cards feel distinct.
const AVATAR_STYLES = [
  "bg-[#e1f2f8] text-[#155a6b]",
  "bg-[#e8eef8] text-[#22456c]",
  "bg-[#e4f3ec] text-[#146050]",
] as const;

const getAvatarStyle = (id: string): string => {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash + id.charCodeAt(index) * (index + 1)) % AVATAR_STYLES.length;
  }
  return AVATAR_STYLES[hash];
};

function ReviewCard({
  review,
  index,
  total,
}: {
  review: FeaturedReview;
  index: number;
  total: number;
}) {
  const patientName = review.patientName?.trim() || "Verified Patient";
  const date = formatReviewDate(review.createdAt);
  const doctorLabel = review.doctor
    ? [review.doctor.name, review.doctor.specialtyTitle]
        .map((item) => item?.trim())
        .filter(Boolean)
        .join(" · ")
    : "";

  return (
    <figure
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${total}`}
      className="group relative flex h-full min-h-[280px] flex-col overflow-hidden rounded-[26px] border border-white/90 bg-gradient-to-br from-white via-white to-[#f1f9fc] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_6px_rgba(23,59,91,0.05),0_24px_48px_-26px_rgba(23,59,91,0.45)] backdrop-blur-sm transition-all duration-500 ease-out hover:-translate-y-2 hover:scale-[1.02] hover:border-sky-200 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_24px_rgba(23,59,91,0.08),0_38px_64px_-26px_rgba(23,59,91,0.5)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100 sm:p-7"
    >
      {/* Top light accent for a subtle 3D edge */}
      <span
        aria-hidden="true"
        className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#08b9d1]/70 to-transparent"
      />

      <Quote
        aria-hidden="true"
        className="absolute -top-1 right-2 size-16 -rotate-6 text-[#e3f1f8] transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110"
      />

      <div
        className="relative flex items-center gap-1"
        role="img"
        aria-label={`Rated ${review.rating} out of 5`}
      >
        {STAR_VALUES.map((value) => (
          <Star
            key={value}
            aria-hidden="true"
            className={cn(
              "size-4 transition-transform duration-300 group-hover:scale-110",
              value <= review.rating
                ? "fill-amber-400 text-amber-400"
                : "fill-transparent text-slate-300",
            )}
          />
        ))}
        <span className="ml-1.5 text-xs font-semibold text-[#52718C]">
          {review.rating}/5
        </span>
      </div>

      <blockquote className="relative mt-4 flex-1">
        <p className="line-clamp-6 text-sm leading-7 text-[#3D5A75]">
          {review.comment}
        </p>
      </blockquote>

      <figcaption className="relative mt-6 flex items-center gap-3 border-t border-[#e6eff5] pt-5">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-2xl text-sm font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_8px_16px_-10px_rgba(23,59,91,0.6)]",
            getAvatarStyle(review._id),
          )}
        >
          {getInitials(review.patientName)}
        </span>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#173B5B]">
            {patientName}
          </p>

          {doctorLabel && (
            <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-[#52718C]">
              <Stethoscope
                aria-hidden="true"
                className="size-3.5 shrink-0"
              />
              <span className="truncate">{doctorLabel}</span>
            </p>
          )}
        </div>

        {date && (
          <time
            dateTime={review.createdAt}
            className="ml-auto shrink-0 self-start pt-0.5 text-xs text-[#7B95AB]"
          >
            {date}
          </time>
        )}
      </figcaption>
    </figure>
  );
}

const arrowButtonClassName =
  "inline-flex size-11 items-center justify-center rounded-full border border-[#d7e6ef] bg-white text-[#173B5B] shadow-[0_8px_18px_-10px_rgba(23,59,91,0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#08b9d1] hover:bg-[#f2fbfd] hover:text-[#087f92] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#08b9d1] active:translate-y-0 active:scale-95 motion-reduce:transition-none motion-reduce:hover:translate-y-0";

export function ReviewCarousel({ reviews }: { reviews: FeaturedReview[] }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "start",
    duration: 30,
  });

  // Embla is an external store: subscribe to its events and read the values
  // through useSyncExternalStore instead of mirroring them into state.
  const subscribeToEmbla = React.useCallback(
    (onChange: () => void) => {
      if (!emblaApi) return () => {};

      emblaApi.on("select", onChange).on("reInit", onChange);

      return () => {
        emblaApi.off("select", onChange).off("reInit", onChange);
      };
    },
    [emblaApi],
  );

  const selectedIndex = React.useSyncExternalStore(
    subscribeToEmbla,
    () => emblaApi?.selectedScrollSnap() ?? 0,
    () => 0,
  );

  const snapCount = React.useSyncExternalStore(
    subscribeToEmbla,
    () => emblaApi?.scrollSnapList().length ?? 0,
    () => 0,
  );

  const scrollPrev = React.useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = React.useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollNext();
    }
  };

  const hasMultipleSnaps = snapCount > 1;

  return (
    <div>
      <div
        ref={emblaRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured patient reviews"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="cursor-grab touch-pan-y overflow-hidden px-1 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#08b9d1] active:cursor-grabbing"
      >
        <ul
          className={cn(
            "flex select-none",
            reviews.length === 1 ? "justify-center" : "-ml-5",
          )}
        >
          {reviews.map((review, index) => (
            <li
              key={review._id}
              className={cn(
                "min-w-0 shrink-0 grow-0 basis-full sm:basis-1/2 lg:basis-1/3",
                reviews.length === 1 ? "px-0" : "pl-5",
              )}
            >
              <ReviewCard
                review={review}
                index={index}
                total={reviews.length}
              />
            </li>
          ))}
        </ul>
      </div>

      {hasMultipleSnaps && (
        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {Array.from({ length: snapCount }).map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Go to review slide ${index + 1}`}
                aria-current={index === selectedIndex}
                onClick={() => emblaApi?.scrollTo(index)}
                className={cn(
                  "h-2 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#08b9d1]",
                  index === selectedIndex
                    ? "w-7 bg-[#08b9d1]"
                    : "w-2 bg-[#c6dbe8] hover:bg-[#9cc4d6]",
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={scrollPrev}
              aria-label="Previous reviews"
              className={arrowButtonClassName}
            >
              <ChevronLeft aria-hidden="true" className="size-5" />
            </button>
            <button
              type="button"
              onClick={scrollNext}
              aria-label="Next reviews"
              className={arrowButtonClassName}
            >
              <ChevronRight aria-hidden="true" className="size-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
