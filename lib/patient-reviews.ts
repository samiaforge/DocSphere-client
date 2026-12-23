import { getApiBaseUrl } from "./api-base";
import { getApiAccessToken } from "./auth-token";

/** Review returned by POST /api/reviews after a successful submission. */
export interface SubmittedReview {
  _id: string;
  rating: number;
  comment: string;
  patientName: string | null;
  createdAt: string;
}

export interface SubmitReviewInput {
  appointmentId: string;
  rating: number;
  comment: string;
}

interface SubmitReviewApiResponse {
  success: boolean;
  message?: string;
  data?: SubmittedReview;
  errors?: string[];
}

export class ReviewApiError extends Error {
  status: number;
  details: string[];

  constructor(message: string, status: number, details: string[] = []) {
    super(message);
    this.name = "ReviewApiError";
    this.status = status;
    this.details = details;
  }
}

/**
 * Submits a review for one of the signed-in patient's completed appointments.
 *
 * The API derives the specialist and the patient from the appointment and the
 * verified JWT, so only the appointment, rating and comment are sent. The
 * Better Auth session is exchanged for the API JWT first.
 */
export async function submitReview(
  input: SubmitReviewInput,
): Promise<SubmittedReview> {
  const token = await getApiAccessToken();

  const response = await fetch(`${getApiBaseUrl()}/reviews`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(input),
    cache: "no-store",
  });

  let result: SubmitReviewApiResponse | null = null;
  try {
    result = (await response.json()) as SubmitReviewApiResponse;
  } catch {
    result = null;
  }

  if (!response.ok || !result?.success || !result.data) {
    const message =
      typeof result?.message === "string" && result.message.trim()
        ? result.message
        : `Failed to submit review (${response.status}).`;
    const details = Array.isArray(result?.errors)
      ? result.errors.filter((item): item is string => typeof item === "string")
      : [];

    throw new ReviewApiError(message, response.status, details);
  }

  return result.data;
}
