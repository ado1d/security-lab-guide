"use client";

import { useMemo, useState } from "react";

function shiftText(text: string, k: number): string {
  let out = "";
  for (const ch of text) {
    if (/[a-z]/i.test(ch)) {
      const base = ch === ch.toUpperCase() ? 65 : 97;
      out += String.fromCharCode(((ch.charCodeAt(0) - base + k) % 26 + 26) % 26 + base);
    } else out += ch;
  }
  return out;
}

const ENG_FREQ: Record<string, number> = {
  a: 8.05, b: 1.67, c: 2.23, d: 5.1, e: 12.22, f: 2.14, g: 2.3, h: 6.62,
  i: 6.28, j: 0.19, k: 0.95, l: 4.08, m: 2.33, n: 6.95, o: 7.63, p: 1.66,
  q: 0.06, r: 5.29, s: 6.02, t: 9.67, u: 2.92, v: 0.82, w: 2.6, x: 0.11,
  y: 2.04, z: 0.06,
};

const COMMON_WORDS = ["the", "and", "that", "this", "with", "for", "you", "are"];

function scoreEnglish(text: string): number {
  const lower = text.toLowerCase();
  const letters = lower.replace(/[^a-z]/g, "");
  if (!letters.length) return -Infinity;
  const counts: Record<string, number> = {};
  for (const c of letters) counts[c] = (counts[c] ?? 0) + 1;
  let chi = 0;
  for (const [ch, freq] of Object.entries(ENG_FREQ)) {
    const observed = (counts[ch] ?? 0) / letters.length;
    chi += Math.pow(observed - freq / 100, 2) / (freq / 100);
  }
  let words = 0;
  for (const w of COMMON_WORDS) {
    const m = lower.match(new RegExp(`\\b${w}\\b`, "g"));
    if (m) words += m.length;
  }
  return -chi + words * 5;
}

export function CaesarPlayground() {
  const [text, setText] = useState("odroboewscdrolocdcwkbdmyxdbkmdzvkdpybwyeddrobo");
  const [shift, setShift] = useState(1);

  const brute = useMemo(() => {
    const results = [];
    for (let k = 1; k <= 25; k++) {
      results.push({ k, text: shiftText(text, -k), score: scoreEnglish(shiftText(text, -k)) });
    }
    return results.sort((a, b) => b.score - a.score);
  }, [text]);

  const best = brute[0];

  return (
    <>
      <h4>Caesar cipher playground</h4>
      <p className="pg-sub">
        Type any text. Encrypt or decrypt with a chosen shift, or hit brute force — the app tries
        all 25 keys and ranks candidates by how English-like they look (chi-squared against the
        Tom Sawyer frequency table, plus common-word hits).
      </p>
      <div className="pg-row">
        <textarea
          className="pg-area"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste a cipher or plain text here..."
        />
      </div>
      <div className="pg-row">
        <label>
          Shift (0-25):{" "}
          <input
            className="pg-input"
            type="number"
            min={0}
            max={25}
            value={shift}
            onChange={(e) => setShift(Math.max(0, Math.min(25, Number(e.target.value) || 0)))}
            style={{ width: 70 }}
          />
        </label>
        <button className="btn" onClick={() => setText(shiftText(text, shift))}>
          Encrypt (+{shift})
        </button>
        <button className="btn" onClick={() => setText(shiftText(text, -shift))}>
          Decrypt (−{shift})
        </button>
      </div>
      <div className="pg-out">
        {`Shifted result (key ${shift}):`}
{"\n"}
        {shiftText(text, -shift) || "—"}
      </div>
      <div className="pg-row" style={{ marginTop: 12 }}>
        <strong style={{ color: "#b6c2d9" }}>Brute-force ranking (best first)</strong>
      </div>
      <div className="pg-out">
        {[
          ...brute.slice(0, 6).map(
            (r, i) =>
              `#${i + 1}  shift ${String(r.k).padStart(2)}  ${r.text.slice(0, 64)}${r.text.length > 64 ? "…" : ""}`
          ),
          ...(best && best.score > -Infinity ? ["", `Most likely key: ${best.k}`] : []),
        ].join("\n")}
      </div>
    </>
  );
}
