import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { isPasswordValid } from "@/lib/password";

const client = new MongoClient(process.env.MONGODB_URI as string);

// The API reads the same database (`DB_NAME` on the Express side). Falling back
// to `pizzahub` keeps local and hosted setups working even when the variable is
// omitted, instead of silently writing to MongoDB's default `test` database.
const db = client.db(process.env.MONGODB_DB_NAME ?? "pizzahub");

/**
 * Better Auth rejects auth requests whose Origin is not `baseURL`. Preview
 * deployments, a custom domain or the `www` host would otherwise fail with
 * "Invalid origin", so allow an explicit comma-separated allow-list on top of
 * the canonical origin.
 */
const trustedOrigins = [
  process.env.BETTER_AUTH_URL,
  ...(process.env.BETTER_AUTH_TRUSTED_ORIGINS?.split(",") ?? []),
]
  .map((origin) => origin?.trim().replace(/\/+$/, ""))
  .filter((origin): origin is string => Boolean(origin));

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    maxPasswordLength: 128,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      /**
       * Better Auth only enforces a minimum length. Mirror the assignment's
       * password policy on the server so a crafted `/sign-up/email` request
       * cannot create an account the UI itself would reject.
       */
      if (ctx.path !== "/sign-up/email") return;

      const password = (ctx.body as { password?: unknown } | undefined)?.password;

      if (typeof password !== "string" || !isPasswordValid(password)) {
        throw new APIError("BAD_REQUEST", {
          message:
            "Use at least 6 characters, including one uppercase and one lowercase letter.",
        });
      }
    }),
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      businessName: {
        type: "string",
        required: false,
        input: true,
      },
      subscriptionPlan: {
        type: "string",
        required: false,
        defaultValue: "free",
        input: false,
      },
      subscriptionExpiresAt: {
        type: "date",
        required: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Public sign-up may only create customers or vendors.
          const role = user.role === "vendor" ? "vendor" : "customer";

          return {
            data: {
              ...user,
              role,
              businessName: role === "vendor" ? user.businessName : undefined,
            },
          };
        },
      },
      update: {
        before: async (data, context) => {
          /**
           * `role` stays `input: true` because vendor sign-up sends it and
           * `/sign-up/email` passes it to the create hook. The same flag lets
           * `/update-user` accept it too, and deleting it here would not work:
           * hook results are merged into the original payload, so the client
           * value would survive. Re-assert the role already stored on the
           * session instead, which pins it to the value minted at sign-up.
           */
          if (data.role === undefined) return;

          const currentRole = context?.context.session?.user.role;

          return {
            data: {
              role: typeof currentRole === "string" ? currentRole : "customer",
            },
          };
        },
      },
    },
  },
  plugins: [
    jwt({
      jwt: {
        issuer: process.env.BETTER_AUTH_URL,
        audience: process.env.BETTER_AUTH_URL,
      },
    }),
  ],
  database: mongodbAdapter(db, {
    client,
  }),
});
