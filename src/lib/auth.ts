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

/**
 * Image and business-name fields are user-controlled, so validate them in the
 * database hooks as well as in the forms. This stops a crafted request from
 * storing a `javascript:`/`data:` image or an unbounded business name.
 */
function normaliseImage(value: unknown) {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") {
    throw new APIError("BAD_REQUEST", { message: "Profile image must be an http(s) URL." });
  }

  try {
    const url = new URL(value.trim());

    if (url.protocol === "http:" || url.protocol === "https:") return url.href;
  } catch {
    // Fall through to the shared validation error below.
  }

  throw new APIError("BAD_REQUEST", { message: "Profile image must be an http(s) URL." });
}

function normaliseBusinessName(value: unknown) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, 120);
}

function normaliseName(value: unknown) {
  if (typeof value !== "string") return undefined;

  const name = value.trim().slice(0, 80);

  if (!name) {
    throw new APIError("BAD_REQUEST", { message: "Name cannot be empty." });
  }

  return name;
}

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
              name: normaliseName(user.name) ?? user.name,
              image: normaliseImage(user.image),
              businessName:
                role === "vendor" ? normaliseBusinessName(user.businessName) : undefined,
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
          const currentUser = context?.context.session?.user;

          if (currentUser?.isBlocked) {
            throw new APIError("FORBIDDEN", {
              message: "Your account has been blocked. Contact support for help.",
            });
          }

          const currentRole = currentUser?.role;
          const updates: {
            role?: string;
            name?: string;
            image?: string;
            businessName?: string;
          } = {};

          if (data.role !== undefined) {
            updates.role = typeof currentRole === "string" ? currentRole : "customer";
          }

          if (data.name !== undefined) {
            const name = normaliseName(data.name);

            if (name !== undefined) updates.name = name;
          }

          if (data.image !== undefined) {
            updates.image = normaliseImage(data.image) ?? "";
          }

          if (data.businessName !== undefined && currentRole === "vendor") {
            updates.businessName = normaliseBusinessName(data.businessName);
          }

          if (Object.keys(updates).length === 0) return;

          return { data: updates };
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
