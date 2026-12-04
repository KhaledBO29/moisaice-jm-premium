import { NextResponse } from "next/server";
import { assertOrigin, body, requireAdmin } from "@/lib/server";
import { catalogSchema } from "@/lib/schema";
export async function GET() {
  try {
    const db = await requireAdmin();
    const { data, error } = await db
      .from("products")
      .select("record")
      .order("sku");
    if (error) throw error;
    return NextResponse.json(catalogSchema.parse(data.map((p) => p.record)), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Unauthorized or unavailable" },
      { status: 403 },
    );
  }
}
export async function PUT(request: Request) {
  try {
    assertOrigin(request);
    const db = await requireAdmin();
    const products = catalogSchema.parse(await body(request));
    const { error } = await db.rpc("save_catalog", { items: products });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unauthorized or invalid catalog" },
      { status: 400 },
    );
  }
}
