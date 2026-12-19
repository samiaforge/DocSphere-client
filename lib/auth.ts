import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { admin as adminPlugin, jwt } from "better-auth/plugins";
import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";
import dns from "node:dns";



dns.setServers(["1.1.1.1", "8.8.8.8"]);

const mongoUri = process.env.BETTER_AUTH_DB_URI;
if (!mongoUri) {
  throw new Error("BETTER_AUTH_DB_URI environment variable is required.");
}

const client = new MongoClient(mongoUri);
const db = client.db("docspheredb");

const accessControl = createAccessControl(defaultStatements);

const userRole = accessControl.newRole({
  user: [],
  session: [],
});

const operatorRole = accessControl.newRole({
  user: [],
  session: [],
});

const adminRole = accessControl.newRole({
  ...adminAc.statements,
});

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  plugins: [
    jwt(),
    adminPlugin({
      ac: accessControl,
      roles: {
        admin: adminRole,
        operator: operatorRole,
        user: userRole,
      },
      defaultRole: "user",
      adminRoles: ["admin"],
    }),
  ],
});
