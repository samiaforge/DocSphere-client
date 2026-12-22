const API_MOUNT_PREFIX = "/api";


export function getApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();

  if (!configured) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const withoutTrailingSlash = configured.replace(/\/+$/, "");

  return withoutTrailingSlash.endsWith(API_MOUNT_PREFIX)
    ? withoutTrailingSlash
    : `${withoutTrailingSlash}${API_MOUNT_PREFIX}`;
}
