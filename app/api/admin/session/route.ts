import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import {
  assertOrigin,
  body,
  createDemoSession,
  database,
  demoLoginConfigured,
  isDemo,
  verifyDemoCredentials,
} from "@/lib/server";

export async function POST(request: Request) {
  try {
    assertOrigin(request);
  } catch {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  let value: unknown;
  try {
    value = await body(request);
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (isDemo()) {
    if (!demoLoginConfigured())
      return NextResponse.json(
        { error: "Demo access is not configured" },
        { status: 503 },
      );
    const parsed = z
      .object({
        username: z.string().trim().min(1).max(64),
        password: z.string().min(8).max(128),
      })
      .safeParse(value);
    if (!parsed.success)
      return NextResponse.json(
        { error: "Invalid demo credentials" },
        { status: 400 },
      );
    const input = parsed.data;
    if (
      !verifyDemoCredentials(input.username, input.password)
    )
      return NextResponse.json(
        { error: "Invalid demo credentials" },
        { status: 401 },
      );
    try {
      const token = createDemoSession();
      (await cookies()).set("mj-demo-session", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 2 * 60 * 60,
      });
      return NextResponse.json({ ok: true });
    } catch (error) {
      console.error("Could not create demo admin session", error);
      return NextResponse.json(
        { error: "Demo session unavailable" },
        { status: 500 },
      );
    }
  }

  const parsed = z
    .object({
      email: z.email().max(254),
      password: z.string().min(8).max(128),
    })
    .safeParse(value);
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  try {
    const db = database();
    const { data, error } = await db.auth.signInWithPassword(parsed.data);
    if (error || !data.session)
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 },
      );
    const authorized = database(data.session.access_token);
    const role = await authorized
      .from("admin_roles")
      .select("user_id")
      .eq("user_id", data.user.id)
      .maybeSingle();
    if (role.error) throw role.error;
    if (!role.data)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    (await cookies()).set("mj-session", data.session.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: data.session.expires_in,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Could not create admin session", error);
    return NextResponse.json(
      { error: "Authentication service unavailable" },
      { status: 500 },
    );
  }
}
export async function DELETE(request: Request) {
  try {
    assertOrigin(request);
    const jar = await cookies();
    const token = jar.get("mj-session")?.value;
    if (token && !isDemo())
      await database(token).auth.admin.signOut(token, "local");
    jar.delete("mj-session");
    jar.delete("mj-demo-session");
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Could not end admin session", error);
    return NextResponse.json(
      { error: "Could not end session" },
      { status: 500 },
    );
  }
}
