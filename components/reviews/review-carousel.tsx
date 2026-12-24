"use client";

import * as React from "react";
import { gsap } from "gsap";
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Quote,
  Star,
  Stethoscope,
} from "lucide-react";

import type { FeaturedReview } from "@/lib/reviews";
import { cn } from "@/lib/utils";

const STAR_VALUES = [1, 2, 3, 4, 5] as const;
const AUTOPLAY_DELAY = 4800;
const INTERACTION_PAUSE = 5000;
const SWIPE_THRESHOLD = 45;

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

interface CoverflowLayout {
  cardWidth: number;
  cardHeight: number;
  nearX: number;
  farX: number;
  nearY: number;
  farY: number;
  rotation: number;
  perspective: number;
}

interface CardTarget {
  x: number;
  y: number;
  scale: number;
  rotationY: number;
  z: number;
  opacity: number;
  blur: number;
  zIndex: number;
}

function computeLayout(width: number): CoverflowLayout {
  if (width < 640) {
    const cardWidth = Math.min(292, Math.max(220, width * 0.74));
    return {
      cardWidth,
      cardHeight: 328,
      nearX: cardWidth * 0.5,
      farX: cardWidth * 0.92,
      nearY: 12,
      farY: 22,
      rotation: 15,
      perspective: 1100,
    };
  }

  if (width < 1024) {
    const cardWidth = Math.min(328, width * 0.44);
    return {
      cardWidth,
      cardHeight: 348,
      nearX: cardWidth * 0.7,
      farX: cardWidth * 1.22,
      nearY: 16,
      farY: 28,
      rotation: 22,
      perspective: 1300,
    };
  }

  const cardWidth = Math.min(368, width * 0.34);
  return {
    cardWidth,
    cardHeight: 366,
    nearX: cardWidth * 0.8,
    farX: cardWidth * 1.36,
    nearY: 18,
    farY: 32,
    rotation: 28,
    perspective: 1400,
  };
}

function getCircularOffset(
  index: number,
  activeIndex: number,
  total: number,
): number {
  let diff = (index - activeIndex) % total;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

function getCardTarget(
  offset: number,
  layout: CoverflowLayout,
  isMobile: boolean,
): CardTarget {
  const slot = Math.max(-2, Math.min(2, offset));
  const hidden = Math.abs(offset) > 2;
  const side = Math.sign(slot) || 1;
  const abs = Math.abs(slot);

  if (hidden) {
    return {
      x: side * (layout.farX + layout.cardWidth * 0.35),
      y: layout.farY + 12,
      scale: 0.54,
      rotationY: side * layout.rotation,
      z: -260,
      opacity: 0,
      blur: 6,
      zIndex: 0,
    };
  }

  if (slot === 0) {
    return {
      x: 0,
      y: 0,
      scale: 1,
      rotationY: 0,
      z: 120,
      opacity: 1,
      blur: 0,
      zIndex: 50,
    };
  }

  if (abs === 1) {
    return {
      x: side * layout.nearX,
      y: layout.nearY,
      scale: 0.82,
      rotationY: side * layout.rotation,
      z: -20,
      opacity: isMobile ? 0.68 : 0.82,
      blur: 0,
      zIndex: 30,
    };
  }

  return {
    x: side * layout.farX,
    y: layout.farY,
    scale: 0.64,
    rotationY: side * layout.rotation,
    z: -160,
    opacity: isMobile ? 0.34 : 0.5,
    blur: 2,
    zIndex: 15,
  };
}

function ReviewCard({ review }: { review: FeaturedReview }) {
  const patientName = review.patientName?.trim() || "Verified Patient";
  const date = formatReviewDate(review.createdAt);
  const doctorLabel = review.doctor
    ? [review.doctor.name, review.doctor.specialtyTitle]
        .map((item) => item?.trim())
        .filter(Boolean)
        .join(" · ")
    : "";

  return (
    <figure className="group relative flex h-full w-full flex-col overflow-hidden rounded-[28px] border border-white/95 bg-[linear-gradient(155deg,rgba(255,255,255,0.98)_0%,rgba(240,249,253,0.97)_55%,rgba(222,241,250,0.97)_100%)] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.98),inset_0_-1px_0_rgba(8,185,209,0.14),0_30px_65px_-24px_rgba(11,44,73,0.55),0_10px_26px_-14px_rgba(11,44,73,0.28)] ring-1 ring-[#cfe4f2]/80 backdrop-blur-md transition-shadow duration-500 sm:p-7">
      {/* Layered luminous accents */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.22),transparent_55%),radial-gradient(circle_at_bottom_left,rgba(251,191,36,0.12),transparent_48%)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#08b9d1]/80 to-transparent"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 bottom-0 h-px bg-gradient-to-r from-transparent via-[#173b5b]/15 to-transparent"
      />

      <Quote
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 right-3 size-20 -rotate-6 text-[#d7eef8]/85 transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-105"
      />

      <div className="relative flex items-center justify-between gap-2">
        <div
          className="inline-flex items-center gap-1 rounded-full border border-amber-200/70 bg-white/85 px-2.5 py-1 shadow-[0_4px_12px_-8px_rgba(180,83,9,0.6)]"
          role="img"
          aria-label={`Rated ${review.rating} out of 5`}
        >
          {STAR_VALUES.map((value) => (
            <Star
              key={value}
              aria-hidden="true"
              className={cn(
                "size-3.5 transition-transform duration-300 group-hover:scale-110",
                value <= review.rating
                  ? "fill-amber-400 text-amber-400"
                  : "fill-transparent text-slate-300",
              )}
            />
          ))}
          <span className="ml-1 text-xs font-bold text-[#173B5B]">
            {review.rating}/5
          </span>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-[#e8f6fb] px-2.5 py-1 text-[10px] font-semibold tracking-[0.08em] text-[#285b85] uppercase ring-1 ring-[#cfe8f3]">
          <BadgeCheck aria-hidden="true" className="size-3 text-[#08b9d1]" />
          Verified
        </span>
      </div>

      <blockquote className="relative mt-5 flex-1">
        <p className="line-clamp-6 text-sm leading-7 font-medium text-[#2D4C68] sm:text-[15px]">
          &ldquo;{review.comment}&rdquo;
        </p>
      </blockquote>

      <figcaption className="relative mt-5 flex items-center gap-3 rounded-2xl border border-white/80 bg-white/65 px-3 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-2xl text-sm font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_8px_16px_-10px_rgba(23,59,91,0.6)]",
            getAvatarStyle(review._id),
          )}
        >
          {getInitials(review.patientName)}
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[#173B5B]">
            {patientName}
          </p>

          {doctorLabel && (
            <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-[#52718C]">
              <Stethoscope aria-hidden="true" className="size-3.5 shrink-0" />
              <span className="truncate">{doctorLabel}</span>
            </p>
          )}
        </div>

        {date && (
          <time
            dateTime={review.createdAt}
            className="shrink-0 self-start pt-0.5 text-[11px] font-medium text-[#7B95AB]"
          >
            {date}
          </time>
        )}
      </figcaption>
    </figure>
  );
}

const arrowButtonClassName =
  "inline-flex size-11 items-center justify-center rounded-full border border-[#d7e6ef] bg-white/95 text-[#173B5B] shadow-[0_8px_20px_-10px_rgba(23,59,91,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#08b9d1] hover:bg-[#f2fbfd] hover:text-[#087f92] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#08b9d1] active:translate-y-0 active:scale-95 motion-reduce:transition-none motion-reduce:hover:translate-y-0";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export function ReviewCarousel({ reviews }: { reviews: FeaturedReview[] }) {
  const total = reviews.length;
  const [activeIndex, setActiveIndex] = React.useState(0);
  const safeActiveIndex = total > 0 ? activeIndex % total : 0;
  const [stageWidth, setStageWidth] = React.useState(1200);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);
  const [isFocused, setIsFocused] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);

  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const cardsRef = React.useRef<Array<HTMLDivElement | null>>([]);
  const gsapContextRef = React.useRef<gsap.Context | null>(null);
  const autoplayTimerRef = React.useRef<number | null>(null);
  const pauseTimerRef = React.useRef<number | null>(null);
  const interactionPausedRef = React.useRef(false);
  const dragRef = React.useRef({
    active: false,
    startX: 0,
    startY: 0,
    moved: false,
  });

  const layout = React.useMemo(
    () => computeLayout(stageWidth),
    [stageWidth],
  );
  const isMobile = stageWidth < 640;

  // Track viewport width and reduced-motion preference.
  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width;
      if (width && width > 0) setStageWidth(width);
    });
    observer.observe(stage);

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(media.matches);
    syncMotion();
    media.addEventListener("change", syncMotion);

    return () => {
      observer.disconnect();
      media.removeEventListener("change", syncMotion);
    };
  }, []);

  // Clean up timers on unmount.
  React.useEffect(() => {
    return () => {
      if (autoplayTimerRef.current !== null) {
        window.clearInterval(autoplayTimerRef.current);
      }
      if (pauseTimerRef.current !== null) {
        window.clearTimeout(pauseTimerRef.current);
      }
    };
  }, []);

  // Scope all GSAP animations so they are cleanly reverted on unmount.
  // Declared before the positioning effect so the context exists on first paint
  // and after React StrictMode's effect re-run.
  useIsomorphicLayoutEffect(() => {
    gsapContextRef.current = gsap.context(() => {}, stageRef);
    return () => {
      gsapContextRef.current?.revert();
      gsapContextRef.current = null;
    };
  }, []);

  const pauseAutoplayAfterInteraction = React.useCallback(() => {
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
    }
    interactionPausedRef.current = true;
    pauseTimerRef.current = window.setTimeout(() => {
      interactionPausedRef.current = false;
      pauseTimerRef.current = null;
    }, INTERACTION_PAUSE);
  }, []);

  const goTo = React.useCallback(
    (index: number) => {
      if (total === 0) return;
      setActiveIndex(((index % total) + total) % total);
      pauseAutoplayAfterInteraction();
    },
    [total, pauseAutoplayAfterInteraction],
  );

  const goNext = React.useCallback(() => {
    if (total === 0) return;
    setActiveIndex((current) => (current + 1) % total);
  }, [total]);

  const goPrev = React.useCallback(() => {
    if (total === 0) return;
    setActiveIndex((current) => (current - 1 + total) % total);
  }, [total]);

  const step = React.useCallback(
    (direction: 1 | -1) => {
      if (total === 0) return;
      if (direction === 1) goNext();
      else goPrev();
      pauseAutoplayAfterInteraction();
    },
    [total, goNext, goPrev, pauseAutoplayAfterInteraction],
  );

  // Position every card on the 3D stage with a single synchronised GSAP tween.
  useIsomorphicLayoutEffect(() => {
    if (total === 0) return;

    const firstRun = cardsRef.current.every(
      (card) => card !== null && !gsap.getProperty(card, "xPercent"),
    );
    const duration = reducedMotion || firstRun ? 0 : 0.8;

    gsapContextRef.current?.add(() => {
      reviews.forEach((review, index) => {
        const card = cardsRef.current[index];
        if (!card) return;

        const target = getCardTarget(
          getCircularOffset(index, safeActiveIndex, total),
          layout,
          isMobile,
        );

        gsap.to(card, {
          xPercent: -50,
          yPercent: -50,
          x: target.x,
          y: target.y,
          scale: target.scale,
          rotationY: target.rotationY,
          z: target.z,
          opacity: target.opacity,
          filter: `blur(${reducedMotion ? 0 : target.blur}px)`,
          zIndex: target.zIndex,
          duration,
          ease: "power3.inOut",
          overwrite: "auto",
        });
      });
    });
  }, [safeActiveIndex, layout, isMobile, reducedMotion, reviews, total]);

  // Autoplay: pauses on hover, focus, drag, and for a cooldown after interaction.
  React.useEffect(() => {
    if (total <= 1 || reducedMotion || isHovered || isFocused || isDragging) {
      return;
    }

    autoplayTimerRef.current = window.setInterval(() => {
      if (!interactionPausedRef.current) goNext();
    }, AUTOPLAY_DELAY);

    return () => {
      if (autoplayTimerRef.current !== null) {
        window.clearInterval(autoplayTimerRef.current);
        autoplayTimerRef.current = null;
      }
    };
  }, [total, reducedMotion, isHovered, isFocused, isDragging, goNext]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    }
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
    };
    setIsDragging(true);
    pauseAutoplayAfterInteraction();
    stageRef.current?.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = event.clientX - dragRef.current.startX;
    const dy = event.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      dragRef.current.moved = true;
    }
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = event.clientX - dragRef.current.startX;
    const dy = event.clientY - dragRef.current.startY;
    const shouldSwipe =
      Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy);

    dragRef.current.active = false;
    setIsDragging(false);
    if (stageRef.current?.hasPointerCapture(event.pointerId)) {
      stageRef.current.releasePointerCapture(event.pointerId);
    }

    if (shouldSwipe) step(dx < 0 ? 1 : -1);
  };

  const handlePointerCancel = () => {
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const handleFocusCapture = () => setIsFocused(true);
  const handleBlurCapture = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsFocused(false);
    }
  };

  if (total === 0) return null;

  return (
    <div className="relative">
      {/* 3D Coverflow Stage */}
      <div
        ref={stageRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured patient reviews"
        aria-live="off"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocusCapture={handleFocusCapture}
        onBlurCapture={handleBlurCapture}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onClickCapture={(event) => {
          if (dragRef.current.moved) {
            event.preventDefault();
            event.stopPropagation();
            dragRef.current.moved = false;
          }
        }}
        className={cn(
          "relative mx-auto h-[400px] w-full touch-pan-y select-none rounded-[32px] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#08b9d1] sm:h-[440px] lg:h-[470px]",
          isDragging ? "cursor-grabbing" : "cursor-grab",
        )}
        style={{
          perspective: `${layout.perspective}px`,
          transformStyle: "preserve-3d",
        }}
      >
        <div
          className="absolute inset-0"
          style={{ transformStyle: "preserve-3d" }}
        >
          {reviews.map((review, index) => {
            const offset = getCircularOffset(index, safeActiveIndex, total);
            const isActive = offset === 0;
            const isVisible = Math.abs(offset) <= 2;

            return (
              <div
                key={review._id}
                ref={(element) => {
                  cardsRef.current[index] = element;
                }}
                role="group"
                aria-roledescription="slide"
                aria-label={`Review ${index + 1} of ${total}`}
                aria-hidden={!isActive}
                inert={!isActive}
                tabIndex={isActive ? 0 : -1}
                onClick={() => {
                  if (!isActive && isVisible) goTo(index);
                }}
                className={cn(
                  "absolute top-1/2 left-1/2 opacity-0 will-change-[transform,opacity,filter]",
                  isActive ? "cursor-default" : "cursor-pointer",
                )}
                style={{
                  width: layout.cardWidth,
                  height: layout.cardHeight,
                  transformStyle: "preserve-3d",
                  backfaceVisibility: "hidden",
                }}
              >
                <ReviewCard review={review} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls */}
      {total > 1 && (
        <div className="mt-4 flex items-center justify-between gap-4 sm:mt-6">
          <div className="flex items-center gap-2" role="tablist" aria-label="Choose a featured review">
            {reviews.map((review, index) => (
              <button
                key={review._id}
                type="button"
                role="tab"
                aria-selected={index === safeActiveIndex}
                aria-label={`Go to review ${index + 1}`}
                aria-current={index === safeActiveIndex}
                onClick={() => goTo(index)}
                className={cn(
                  "h-2 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#08b9d1] motion-reduce:transition-none",
                  index === safeActiveIndex
                    ? "w-8 bg-[#08b9d1] shadow-[0_0_12px_rgba(8,185,209,0.65)]"
                    : "w-2 bg-[#c6dbe8] hover:bg-[#9cc4d6]",
                )}
              />
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous reviews"
              className={arrowButtonClassName}
            >
              <ChevronLeft aria-hidden="true" className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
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
