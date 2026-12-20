import { authClient } from "@/lib/auth-client";
import type { ApiEnvelope } from "@/types/api";

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export const ALLOWED_IMAGE_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
] as const;

export class ImageUploadError extends Error {
  status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = "ImageUploadError";
    this.status = status;
  }
}

/** Returns a user-facing validation message, or null when the file is valid. */
export function validateImageFile(file: File): string | null {
  if (
    !ALLOWED_IMAGE_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_TYPES)[number],
    )
  ) {
    return "Please select a PNG, JPEG, WebP or GIF image.";
  }
  if (file.size === 0) {
    return "The selected image is empty.";
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return "Image size must be 5MB or less.";
  }
  return null;
}

function getApiBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!configured) {
    throw new ImageUploadError(
      "NEXT_PUBLIC_API_URL is not configured.",
      0,
    );
  }
  return configured.replace(/\/+$/, "");
}

async function getAuthToken(): Promise<string> {
  const tokenResult = await authClient.token();
  const token = tokenResult.data?.token;

  if (tokenResult.error || !token) {
    throw new ImageUploadError(
      "Your session has expired. Please sign in again.",
      401,
    );
  }

  return token;
}

/**
 * Sends the selected image to the DocSphere backend, which uploads it to
 * ImgBB with the server-only API key. The browser never sees that key.
 */
export async function uploadImageToBackend(file: File): Promise<string> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new ImageUploadError(validationError, 400);
  }

  const baseUrl = getApiBaseUrl();
  const token = await getAuthToken();

  const response = await fetch(`${baseUrl}/uploads/image`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": file.type,
    },
    body: file,
    cache: "no-store",
  });

  let result: ApiEnvelope<{ url?: string }> | null = null;
  try {
    result = (await response.json()) as ApiEnvelope<{ url?: string }>;
  } catch {
    result = null;
  }

  const url = result?.data?.url;
  if (!response.ok || !result?.success || typeof url !== "string" || !url) {
    const message =
      typeof result?.message === "string" && result.message.trim()
        ? result.message
        : `Image upload failed with status ${response.status}.`;
    throw new ImageUploadError(message, response.status);
  }

  return url;
}
