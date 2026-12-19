import type { BetterAuthOptions } from "better-auth";
import { admin as adminPlugin, jwt } from "better-auth/plugins";

import { authAccessControl, authRoles } from "./auth-access";

/**
 * Browser-safe subset of the Better Auth options shared by the server config
 * and the client type bridge. It contains no database or secret configuration.
 */
export const sharedAuthOptions = {
  emailAndPassword: {
    enabled: true,
  },
  plugins: [
    jwt(),
    adminPlugin({
      ac: authAccessControl,
      roles: authRoles,
      defaultRole: "user",
      adminRoles: ["admin"],
    }),
  ],
} satisfies Pick<BetterAuthOptions, "emailAndPassword" | "plugins">;

export type SharedAuthOptions = typeof sharedAuthOptions;
