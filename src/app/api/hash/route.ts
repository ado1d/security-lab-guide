import { NextResponse } from "next/server";
import crypto from "node:crypto";

export async function POST(req: Request) {
  try {
    const { text, key } = await req.json();
    const t = String(text ?? "");
    const k = String(key ?? "");
    return NextResponse.json({
      md5: crypto.createHash("md5").update(t).digest("hex"),
      hmacMd5: crypto.createHmac("md5", k).update(t).digest("hex"),
      hmacSha256: crypto.createHmac("sha256", k).update(t).digest("hex"),
    });
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
}
