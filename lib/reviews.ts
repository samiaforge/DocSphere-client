import { getApiBaseUrl } from "./api-base";

/** Public display data of the specialist a featured review belongs to. */
export interface FeaturedReviewDoctor {
  _id: string;
  name: string | null;
  specialtyTitle: string;
  department: string;
  profileImagePath: string | null;
}

/** Approved public review returned by GET /api/reviews/featured. */
export interface FeaturedReview {
  _id: string;
  rating: number;
  comment: string;
  patientName: string | null;
  createdAt: string;
  doctor: FeaturedReviewDoctor | null;
}

interface FeaturedReviewsApiResponse {
  success: boolean;
  message?: string;
  data?: FeaturedReview[];
  errors?: string[];
}

/** Number of reviews requested for the Home page carousel (3 pages of 3). */
export const FEATURED_REVIEW_LIMIT = 9;

const isFeaturedReview = (value: unknown): value is FeaturedReview => {
  if (typeof value !== "object" || value === null) return false;
  const review = value as Partial<FeaturedReview>;

  return (
    typeof review._id === "string" &&
    typeof review.rating === "number" &&
    typeof review.comment === "string" &&
    typeof review.createdAt === "string"
  );
};

/**
 * Fetches approved public reviews for the Home page from the Featured Reviews
 * API. Malformed entries are dropped so one bad record cannot break the page.
 */
export async function getFeaturedReviews(
  limit: number = FEATURED_REVIEW_LIMIT,
  init?: RequestInit,
): Promise<FeaturedReview[]> {
  const apiUrl = getApiBaseUrl();

  const response = await fetch(
    `${apiUrl}/reviews/featured?limit=${encodeURIComponent(String(limit))}`,
    {
      cache: "no-store",
      ...init,
    },
  );

  let result: FeaturedReviewsApiResponse | null = null;
  try {
    result = (await response.json()) as FeaturedReviewsApiResponse;
  } catch {
    result = null;
  }

  if (!response.ok || !result?.success || !Array.isArray(result.data)) {
    const message =
      typeof result?.message === "string" && result.message.trim()
        ? result.message
        : `Failed to fetch featured reviews: ${response.status}`;
    const details = Array.isArray(result?.errors)
      ? result.errors.filter((item): item is string => typeof item === "string")
      : [];

    throw new Error(details.length > 0 ? `${message} ${details.join(" ")}` : message);
  }

  return result.data.filter(isFeaturedReview);
}
