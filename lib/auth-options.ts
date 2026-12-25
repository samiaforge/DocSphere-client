
import type { BetterAuthOptions } from "better-auth";
import { admin as adminPlugin, jwt } from "better-auth/plugins";

import { authAccessControl, authRoles } from "./auth-access";

/**
 * Browser-safe subset of the Better Auth options shared by the server config
 * and the client type bridge.
 */
export const sharedAuthOptions = {
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      bio: {
        type: "string",
        required: false,
        input: true,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
    },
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
} satisfies Pick<
  BetterAuthOptions,
  "emailAndPassword" | "plugins" | "user"
>;

export type SharedAuthOptions = typeof sharedAuthOptions;
