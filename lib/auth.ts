import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import dns from "node:dns";

import { sharedAuthOptions } from "./auth-options";



dns.setServers(["8.8.8.8", "8.8.4.4"]);

const mongoUri = process.env.BETTER_AUTH_DB_URI;
if (!mongoUri) {
  throw new Error("BETTER_AUTH_DB_URI environment variable is required.");
}

const client = new MongoClient(mongoUri);
const db = client.db("docspheredb");

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),
  ...sharedAuthOptions,


  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
      allowDifferentEmails: false,
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
});
