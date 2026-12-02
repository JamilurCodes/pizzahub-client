import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

const client = new MongoClient(process.env.MONGODB_URI as string);
const db = client.db("pizzahub");

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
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
