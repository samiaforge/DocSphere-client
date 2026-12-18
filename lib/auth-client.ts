import { adminClient, jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import {
  adminAc,
  defaultStatements,
  userAc,
} from "better-auth/plugins/admin/access";
import { createAccessControl } from "better-auth/plugins/access";

const accessControl = createAccessControl(defaultStatements);

const userRole = accessControl.newRole({
  ...userAc.statements,
});

const operatorRole = accessControl.newRole({
  user: [],
  session: [],
});

const adminRole = accessControl.newRole({
  ...adminAc.statements,
});

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? process.env.BETTER_AUTH_URL,
  fetchOptions: {
    credentials: "include",
  },
  plugins: [
    jwtClient(),
    adminClient({
      ac: accessControl,
      roles: {
        admin: adminRole,
        operator: operatorRole,
        user: userRole,
      },
    }),
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;
