import { NextResponse } from "next/server";
import { assertOrigin, requireAdmin } from "@/lib/server";
export async function POST(request: Request) {
  try {
    assertOrigin(request);
    const db = await requireAdmin();
    if (Number(request.headers.get("content-length")) > 5_100_000)
      throw Error("Size");
    const form = await request.formData();
    const file = form.get("image");
    if (!(file instanceof File) || file.size > 5_000_000) throw Error("Size");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type =
      bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
        ? "image/jpeg"
        : bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10"
          ? "image/png"
          : new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" &&
              new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP"
            ? "image/webp"
            : null;
    if (!type || type !== file.type) throw Error("Type");
    const ext = type.split("/")[1];
    const path = `originals/${crypto.randomUUID()}.${ext}`;
    const { error } = await db.storage
      .from("catalog")
      .upload(path, bytes, { contentType: type, upsert: false });
    if (error) throw error;
    const { data } = db.storage.from("catalog").getPublicUrl(path);
    return NextResponse.json({ url: data.publicUrl });
  } catch {
    return NextResponse.json(
      { error: "Unauthorized or invalid image" },
      { status: 400 },
    );
  }
}
