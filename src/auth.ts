import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { memoryAdapter } from "better-auth/adapters/memory";
import { connectDb } from "./store.js";

export type Role = "admin" | "editor" | "member";
export const ROLES: Role[] = ["admin", "editor", "member"];

export const adminEmail = () => (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase();
export const roleForEmail = (email: string): Role => (email.toLowerCase() === adminEmail() ? "admin" : "member");

// In-memory auth DB used only when MONGODB_URI is not set (local dev).
export const memoryAuthDb: Record<string, Record<string, unknown>[]> = {
  user: [], session: [], account: [], verification: [],
};

async function createAuth() {
  const db = await connectDb().catch(() => null);
  const googleId = process.env.GOOGLE_CLIENT_ID;
  const googleSecret = process.env.GOOGLE_CLIENT_SECRET;
  const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";
  const authUrl = process.env.BETTER_AUTH_URL || clientUrl;

  return betterAuth({
    appName: "Ahsan Labib Ramin — Portfolio",
    baseURL: authUrl,
    secret: process.env.BETTER_AUTH_SECRET || "dev-only-change-this-secret-before-production",
    database: db ? mongodbAdapter(db) : memoryAdapter(memoryAuthDb),
    trustedOrigins: [clientUrl, authUrl],
    emailAndPassword: { enabled: true, minPasswordLength: 8 },
    account: {
      accountLinking: { enabled: true, trustedProviders: ["google"], allowDifferentEmails: false },
    },
    socialProviders:
      googleId && googleSecret
        ? { google: { clientId: googleId, clientSecret: googleSecret } }
        : {},
    user: {
      additionalFields: {
        role: { type: "string", required: false, defaultValue: "member", input: false },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => ({
            data: {
              ...user,
              role: roleForEmail(user.email),
              // The configured admin is trusted: mark verified so Google
              // account linking is not blocked by requireLocalEmailVerified.
              ...(roleForEmail(user.email) === "admin" ? { emailVerified: true } : {}),
            },
          }),
        },
      },
    },
  });
}

export type Auth = Awaited<ReturnType<typeof createAuth>>;
let authPromise: Promise<Auth> | null = null;
export function getAuth(): Promise<Auth> {
  if (!authPromise) authPromise = createAuth();
  return authPromise;
}

/** Create the seed admin (email/password) on first run if it does not exist. */
export async function seedAdmin(): Promise<void> {
  const auth = await getAuth();
  const email = adminEmail();
  const password = process.env.ADMIN_PASSWORD || "ChangeMe123!";
  const name = process.env.ADMIN_NAME || "Ahsan Labib Ramin";
  try {
    await auth.api.signUpEmail({ body: { name, email, password } });
    console.log(`✅ Seed admin created: ${email}`);
  } catch {
    console.log(`ℹ️  Seed admin already exists (or sign-up skipped): ${email}`);
  }
  // Existing seeded admin was created with emailVerified=false, which makes
  // Better Auth reject implicit Google linking (error=account_not_linked)
  // because accountLinking.requireLocalEmailVerified defaults to true.
  // The ADMIN_EMAIL account is the site owner, so mark it verified + admin.
  try {
    const db = await connectDb().catch(() => null);
    if (db) {
      const escaped = email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const res = await db.collection("user").updateOne(
        { email: { $regex: `^${escaped}$`, $options: "i" } },
        { $set: { emailVerified: true, role: "admin", updatedAt: new Date() } },
      );
      if (res.matchedCount > 0) console.log(`✅ Admin email verified for Google linking: ${email}`);
    } else {
      for (const u of memoryAuthDb.user) {
        if (String(u.email || "").toLowerCase() === email) {
          u.emailVerified = true;
          u.role = "admin";
        }
      }
    }
  } catch (err) {
    console.error("Admin email verification sync failed:", err instanceof Error ? err.message : err);
  }
}
