import { createAccessControl } from "better-auth/plugins/access";
import {
  adminAc,
  defaultRoles,
  defaultStatements,
} from "better-auth/plugins/admin/access";

export const authAccessControl = createAccessControl(defaultStatements);

export const authRoles = {
  admin: adminAc,
  operator: authAccessControl.newRole({
    user: [],
    session: [],
  }),
  user: defaultRoles.user,
};
