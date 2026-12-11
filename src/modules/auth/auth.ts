import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { getDb } from "@/db/client";
import { accounts, sessions, teacherProfiles, users, verifications } from "@/db/schema";
import { serverEnv } from "@/lib/env";

const env = serverEnv();

export const auth = betterAuth({
  appName: "Ressources Formateurs",
  baseURL: env.APP_URL,
  secret: env.AUTH_SECRET,
  database: drizzleAdapter(getDb(), {
    provider: "pg",
    schema: {
      user: users,
      session: sessions,
      account: accounts,
      verification: verifications,
    },
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10,
    // Turn on once an email provider is configured and deliverability is verified.
    requireEmailVerification: false,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "teacher",
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await getDb().insert(teacherProfiles).values({
            userId: user.id,
            displayName: user.name,
          });
        },
      },
    },
  },
  plugins: [nextCookies()],
});
