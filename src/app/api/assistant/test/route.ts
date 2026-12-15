import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * Quick "does this key work?" check: GET {base}/models with the key.
 * Used by the Test key button so students can debug access before chatting.
 */
export async function POST(req: Request) {
  const apiKey = (req.headers.get("x-api-key") ?? "")
    .replace(/^[\s"'`]+|[\s"'`]+$/g, "")
    .replace(/\s+/g, "");
  const baseUrl = (req.headers.get("x-base-url") ?? "https://api.openai.com/v1").replace(/\/+$/, "");
  const model = (req.headers.get("x-model") ?? "gpt-6-luna").trim();

  if (!apiKey) {
    return NextResponse.json(
      { ok: false, message: "No API key yet. Paste one in the settings panel." },
      { status: 400 }
    );
  }

  try {
    const res = await fetch(`${baseUrl}/models`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: AbortSignal.timeout(20000),
    });

    if (res.status === 401 || res.status === 403) {
      return NextResponse.json({
        ok: false,
        message: `The key was rejected (${res.status}). It may be incomplete, revoked, or belong to another provider.`,
      });
    }
    if (res.status === 404 || res.status === 405) {
      return NextResponse.json({
        ok: true,
        message:
          "This endpoint does not list models, so the key could not be verified directly. Try sending a message — a bad key will show a 401 error.",
      });
    }
    if (!res.ok) {
      return NextResponse.json({
        ok: false,
        message: `The endpoint answered ${res.status}. Check the Base URL and the key's permissions.`,
      });
    }

    const data = await res.json().catch(() => ({}));
    const ids: string[] = Array.isArray(data?.data)
      ? data.data.map((m: { id?: string }) => m.id).filter(Boolean)
      : [];

    if (ids.length > 0 && !ids.includes(model)) {
      return NextResponse.json({
        ok: true,
        message: `Key works, but "${model}" is not in this account's model list. Models available: ${ids
          .slice(0, 8)
          .join(", ")}${ids.length > 8 ? "…" : ""}.`,
        modelFound: false,
        count: ids.length,
      });
    }

    return NextResponse.json({
      ok: true,
      message: ids.length
        ? `Key works. "${model}" is available (${ids.length} models visible).`
        : "Key accepted. You can start chatting.",
      modelFound: true,
      count: ids.length,
    });
  } catch (e) {
    return NextResponse.json(
      {
        ok: false,
        message: `Could not reach ${baseUrl}/models: ${e instanceof Error ? e.message : "network error"}`,
      },
      { status: 502 }
    );
  }
}
