"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { labs } from "@/content";

function readProgress(): Record<string, string[]> {
  try {
    return JSON.parse(localStorage.getItem("lab-progress") ?? "{}");
  } catch {
    return {};
  }
}

export default function Home() {
  const [progress, setProgress] = useState<Record<string, string[]>>({});

  useEffect(() => {
    setProgress(readProgress());
  }, []);

  const labProgress = (slug: string) => {
    const lab = labs.find((l) => l.slug === slug)!;
    const done = progress[slug]?.length ?? 0;
    return { done, total: lab.sections.length, pct: Math.round((100 * done) / lab.sections.length) };
  };

  return (
    <>
      <section className="hero container">
        <h1>Master every lab, one clear step at a time</h1>
        <p>
          The complete interactive guide for CSE-478 Introduction to Computer Security and
          CSE-446 Web Engineering — all seven labs in the order you will take them, written
          for beginners, with playgrounds, quizzes and an AI study assistant.
        </p>
        <div className="actions">
          <Link href="/labs/linux-basics" className="btn primary">
            Start with Lab 1 →
          </Link>
          <Link href="/assistant" className="btn">
            Ask the AI assistant
          </Link>
        </div>
      </section>

      <div className="container">
        <h2 className="section-title">Your lab journey</h2>
        <p className="section-sub">
          Labs are listed in the standard order. The Web Engineering lab sits between
          Lab 4 and Lab 5, because the security labs build on the Apache setup you do there.
        </p>
        <div className="lab-grid">
          {labs.map((lab) => {
            const p = labProgress(lab.slug);
            return (
              <Link href={`/labs/${lab.slug}`} key={lab.slug} className="lab-card">
                <div className="stripe" style={{ background: lab.color }} />
                <div className="meta">
                  <span style={{ color: lab.color, fontWeight: 600 }}>{lab.course}</span>
                  <span>{lab.number}</span>
                </div>
                <h3>{lab.title}</h3>
                <p>{lab.tagline}</p>
                <div className="bottom">
                  <span>≈ {lab.minutes} min</span>
                  <span className="progress-ring">
                    {p.total > 0 ? `${p.done}/${p.total} done` : ""}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
