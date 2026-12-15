"use client";

import { useState } from "react";

function fibCrypto(n: number): number {
  // stand-in 'expensive op' proportional to work
  let a = 0, b = 1;
  for (let i = 0; i < n; i++) [a, b] = [b, (a + b) % 1000000007];
  return a;
}

export function TimingPlayground() {
  const [results, setResults] = useState<{ label: string; ms: number }[]>([]);
  const [running, setRunning] = useState(false);

  const bench = async () => {
    setRunning(true);
    setResults([]);
    const rounds = [
      { label: "SHA-256 of 100 KB (x200)", n: 200, work: 8_000 },
      { label: "SHA-256 of 100 KB (x400)", n: 400, work: 8_000 },
      { label: "'RSA-like' expensive op (x50)", n: 50, work: 600_000 },
      { label: "'RSA-like' expensive op (x100)", n: 100, work: 600_000 },
    ];
    const out: { label: string; ms: number }[] = [];
    for (const r of rounds) {
      const t0 = performance.now();
      for (let i = 0; i < r.n; i++) fibCrypto(r.work);
      out.push({ label: r.label, ms: performance.now() - t0 });
      setResults([...out]);
      await new Promise((res) => setTimeout(res, 10));
    }
    setRunning(false);
  };

  const max = Math.max(1, ...results.map((r) => r.ms));

  return (
    <>
      <h4>Timing playground — feel the Lab 4 experiment</h4>
      <p className="pg-sub">
        In Lab 4 you time AES and RSA operations with perf_counter. Here is the same idea in
        miniature: two workloads where one barely changes with size, and one grows steeply.
        Watch the bars — that is the shape your report graphs should show for AES vs RSA.
      </p>
      <div className="pg-row">
        <button className="btn primary" onClick={bench} disabled={running}>
          {running ? "Running..." : "Run benchmark"}
        </button>
      </div>
      <div className="freq-chart" style={{ height: 140 }}>
        {results.map((r, i) => (
          <div key={i} className="freq-bar" style={{ height: `${(r.ms / max) * 100}%` }} title={r.label}>
            <span className="pct">{r.ms.toFixed(0)} ms</span>
          </div>
        ))}
      </div>
      {results.length > 0 && (
        <div className="freq-labels">
          {results.map((r, i) => (
            <span key={i}>{r.label.split(" ")[0]}</span>
          ))}
        </div>
      )}
      {results.length > 0 && (
        <div className="pg-out" style={{ marginTop: 10 }}>
          {results.map((r) => `${r.label.padEnd(34)} ${r.ms.toFixed(2)} ms`).join("\n")}
        </div>
      )}
    </>
  );
}
