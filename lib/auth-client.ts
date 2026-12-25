import {
  adminClient,
  inferAdditionalFields,
  jwtClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

import { authAccessControl, authRoles } from "./auth-access";
import { sharedAuthOptions } from "./auth-options";
import type { auth } from "./auth";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? process.env.BETTER_AUTH_URL,
  fetchOptions: {
    credentials: "include",
  },
  // Type-only bridge to the shared server options. No server-only config is imported.
  $InferAuth: sharedAuthOptions,
  plugins: [
    jwtClient(),
    adminClient({
      ac: authAccessControl,
      roles: authRoles,
    }),
    // Type-only: mirrors server additional user fields (e.g. bio, phone) on the client.
    inferAdditionalFields<typeof auth>(),
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;
