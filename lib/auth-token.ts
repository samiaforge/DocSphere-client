import { authClient } from "./auth-client";

/**
 * Better Auth's session cookie authenticates requests to the Next.js auth
 * server only. The Express API expects a signed JWT, so every protected API
 * call must exchange the session for one via `authClient.token()` and send it
 * as `Authorization: Bearer <token>`.
 *
 * The shape check makes sure a malformed value (for example an opaque session
 * token) is never sent to the API, where it would only produce a confusing
 * 401 response.
 */
const JWT_PATTERN = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

export async function getApiAccessToken(): Promise<string> {
  const { data, error } = await authClient.token();
  const token = data?.token;

  if (error || !token || !JWT_PATTERN.test(token)) {
    throw new Error("Your session has expired. Please log in again.");
  }

  return token;
}
