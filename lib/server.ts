import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { catalogSchema, productSchema, settingsSchema } from "./schema";
import catalog from "@/data/catalogo.json";
import config from "@/data/config.json";
export const isDemo = () => process.env.STORE_MODE !== "production";

type DemoCredentials = {
  username: string;
  password: string;
  sessionSecret: string;
};

const demoCredentials = (): DemoCredentials | null => {
  const { DEMO_ADMIN_USERNAME, DEMO_ADMIN_PASSWORD, DEMO_ADMIN_SESSION_SECRET } =
    process.env;
  if (
    !DEMO_ADMIN_USERNAME ||
    !DEMO_ADMIN_PASSWORD ||
    !DEMO_ADMIN_SESSION_SECRET ||
    DEMO_ADMIN_USERNAME.length < 3 ||
    DEMO_ADMIN_PASSWORD.length < 12 ||
    DEMO_ADMIN_SESSION_SECRET.length < 32
  )
    return null;
  return {
    username: DEMO_ADMIN_USERNAME,
    password: DEMO_ADMIN_PASSWORD,
    sessionSecret: DEMO_ADMIN_SESSION_SECRET,
  };
};

export const demoLoginConfigured = () => demoCredentials() !== null;

export const demoLoginRequired = () =>
  isDemo() &&
  (process.env.NODE_ENV === "production" || demoLoginConfigured());

function matchesSecret(input: string, expected: string) {
  const inputHash = createHash("sha256").update(input).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return timingSafeEqual(inputHash, expectedHash);
}

export function verifyDemoCredentials(
  username: string,
  password: string,
) {
  const credentials = demoCredentials();
  return (
    credentials !== null &&
    matchesSecret(username, credentials.username) &&
    matchesSecret(password, credentials.password)
  );
}

export function createDemoSession() {
  const credentials = demoCredentials();
  if (!credentials) throw Error("Demo access is not configured");
  const payload = Buffer.from(
    JSON.stringify({ expiresAt: Date.now() + 2 * 60 * 60 * 1000 }),
  ).toString("base64url");
  const signature = createHmac("sha256", credentials.sessionSecret)
    .update(payload)
    .digest("base64url");
  return `${payload}.${signature}`;
}

function verifyDemoSession(token: string | undefined) {
  const credentials = demoCredentials();
  if (!token || !credentials) return false;
  const [payload, signature, ...extra] = token.split(".");
  if (!payload || !signature || extra.length) return false;
  const expectedSignature = createHmac("sha256", credentials.sessionSecret)
    .update(payload)
    .digest("base64url");
  if (!matchesSecret(signature, expectedSignature)) return false;
  try {
    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { expiresAt?: unknown };
    return (
      typeof session.expiresAt === "number" &&
      Number.isFinite(session.expiresAt) &&
      session.expiresAt > Date.now()
    );
  } catch {
    return false;
  }
}

export async function hasDemoAdminSession() {
  const token = (await cookies()).get("mj-demo-session")?.value;
  return verifyDemoSession(token);
}

export function database(token?: string) {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_ANON_KEY)
    throw Error("Supabase is not configured");
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: token
      ? { headers: { Authorization: `Bearer ${token}` } }
      : undefined,
  });
}
export async function requireAdmin() {
  if (isDemo()) throw Error("Demo has no server writes");
  const token = (await cookies()).get("mj-session")?.value;
  if (!token) throw Error("Unauthorized");
  const db = database(token);
  const {
    data: { user },
    error,
  } = await db.auth.getUser(token);
  if (error || !user) throw Error("Unauthorized");
  const { data } = await db
    .from("admin_roles")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!data) throw Error("Forbidden");
  return db;
}
export async function readStore() {
  if (isDemo())
    return {
      products: catalogSchema.parse(catalog).filter((p) => p.published),
      settings: settingsSchema.parse(config),
      demo: true,
    };
  const db = database();
  const [p, c] = await Promise.all([
    db.from("products").select("record").eq("published", true),
    db.from("store_settings").select("record").eq("id", "main").single(),
  ]);
  if (p.error || c.error) throw Error("Catalog temporarily unavailable");
  return {
    products: productSchema.array().parse(p.data.map((p) => p.record)),
    settings: settingsSchema.parse(c.data.record),
    demo: false,
  };
}
export function assertOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin)
    throw Error("Invalid origin");
}
export async function body(request: Request) {
  const text = await request.text();
  if (text.length > 1_000_000) throw Error("Payload too large");
  return JSON.parse(text);
}
