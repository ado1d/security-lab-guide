"use client";

import { useEffect, useState } from "react";

function hexToBits(hex: string): string {
  return hex
    .toLowerCase()
    .replace(/[^0-9a-f]/g, "")
    .split("")
    .map((h) => parseInt(h, 16).toString(2).padStart(4, "0"))
    .join("");
}

export function HashPlayground() {
  const [text, setText] = useState("Hash me please.");
  const [key, setKey] = useState("abcdefg");
  const [hashes, setHashes] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      const data = new TextEncoder().encode(text);
      const results: Record<string, string> = {};

      // Web Crypto supports SHA family
      for (const alg of ["SHA-1", "SHA-256", "SHA-512"]) {
        const buf = await crypto.subtle.digest(alg, data);
        results[alg] = Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
      }

      // MD5 + HMACs via our API route (node:crypto)
      try {
        const res = await fetch("/api/hash", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, key }),
        });
        const j = await res.json();
        results["MD5"] = j.md5 ?? "";
        results["HMAC-SHA256"] = j.hmacSha256 ?? "";
        results["HMAC-MD5"] = j.hmacMd5 ?? "";
      } catch {
        /* ignore */
      }
      if (!cancelled) setHashes(results);
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [text, key]);

  const sha1 = hashes["SHA-1"] ?? "";
  return (
    <>
      <h4>Hash playground — digests and the avalanche effect</h4>
      <p className="pg-sub">
        Type anything. Every keystroke produces completely new digests — this is the same
        behaviour you demonstrate in Tasks 5-7 with openssl dgst. Then try the bit-flip test:
        change one character and watch the SHA-256 digest change beyond recognition.
      </p>
      <textarea
        className="pg-area"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Text to hash..."
      />
      <div className="pg-row" style={{ marginTop: 10 }}>
        <label style={{ color: "#94a3b8", fontSize: 13 }}>
          HMAC key:{" "}
          <input
            className="pg-input"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            style={{ width: 160 }}
          />
        </label>
      </div>
      <div className="pg-out">
        {[
          ["MD5 (128 bit)", hashes["MD5"]],
          ["SHA-1 (160 bit)", hashes["SHA-1"]],
          ["SHA-256 (256 bit)", hashes["SHA-256"]],
          ["SHA-512 (512 bit)", hashes["SHA-512"]],
          ["HMAC-MD5", hashes["HMAC-MD5"]],
          ["HMAC-SHA256", hashes["HMAC-SHA256"]],
        ]
          .map(([label, h]) => `${label.padEnd(16)} ${h ?? "…"}`)
          .join("\n")}
      </div>
      {sha1 && (
        <>
          <div className="tbl-caption" style={{ marginTop: 10 }}>
            SHA-1 as bits — a one-character change flips roughly half of them
          </div>
          <div className="pg-out" style={{ fontSize: 11, lineHeight: 1.8 }}>
            {hexToBits(sha1).replace(/(.{32})(?=.)/g, "$1\n")}
          </div>
        </>
      )}
    </>
  );
}
