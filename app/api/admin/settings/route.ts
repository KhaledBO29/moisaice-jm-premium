import { NextResponse } from "next/server";
import { assertOrigin, body, requireAdmin } from "@/lib/server";
import { settingsSchema } from "@/lib/schema";
export async function PUT(request: Request) {
  try {
    assertOrigin(request);
    const db = await requireAdmin();
    const settings = settingsSchema.parse(await body(request));
    const { error } = await db
      .from("store_settings")
      .upsert({ id: "main", record: settings });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unauthorized or invalid settings" },
      { status: 400 },
    );
  }
}
