"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Lab } from "@/content/types";
import { Blocks } from "./Blocks";

const KEY = "lab-progress";

function readProgress(): Record<string, string[]> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function LabView({
  lab,
  prev,
  next,
}: {
  lab: Lab;
  prev?: Lab;
  next?: Lab;
}) {
  const [done, setDone] = useState<string[]>([]);
  const [active, setActive] = useState(lab.sections[0]?.id ?? "");

  useEffect(() => {
    setDone(readProgress()[lab.slug] ?? []);
  }, [lab.slug]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
        }
      },
      { rootMargin: "-80px 0px -70% 0px" }
    );
    lab.sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [lab]);

  const toggleDone = (sectionId: string) => {
    const next = done.includes(sectionId)
      ? done.filter((s) => s !== sectionId)
      : [...done, sectionId];
    setDone(next);
    const all = readProgress();
    all[lab.slug] = next;
    localStorage.setItem(KEY, JSON.stringify(all));
  };

  const pct = Math.round((100 * done.length) / lab.sections.length);

  return (
    <div className="container lab-layout">
      <aside className="lab-toc">
        <div className="lab-title">{lab.number}</div>
        <div className="lab-course">
          {lab.course} · {done.length}/{lab.sections.length} sections ({pct}%)
        </div>
        {lab.sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className={active === s.id ? "active" : ""}
          >
            <span>{s.title.length > 34 ? s.title.slice(0, 33) + "…" : s.title}</span>
            {done.includes(s.id) && <span className="toc-check">✓</span>}
          </a>
        ))}
      </aside>

      <main className="lab-main">
        <div className="lab-header">
          <div className="kicker" style={{ color: lab.color }}>
            {lab.course} · {lab.number}
          </div>
          <h1>{lab.title}</h1>
          <p className="tagline">{lab.tagline}</p>
          <div className="obj-box">
            <div>
              <h4>Objectives</h4>
              <ul>
                {lab.objectives.map((o, i) => (
                  <li key={i}>{o}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4>Submission</h4>
              <ul>
                {lab.submission.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {lab.sections.map((section) => (
          <section className="doc-section" key={section.id} id={section.id}>
            <h2>
              {section.title}
              <button
                className={`done-toggle${done.includes(section.id) ? " on" : ""}`}
                onClick={() => toggleDone(section.id)}
                style={{ marginLeft: "auto" }}
              >
                {done.includes(section.id) ? "✓ Completed" : "Mark complete"}
              </button>
            </h2>
            <Blocks blocks={section.blocks} />
          </section>
        ))}

        <div className="pn-nav">
          {prev ? (
            <Link href={`/labs/${prev.slug}`}>
              <div className="dir">← Previous</div>
              <div className="ttl">{prev.number}: {prev.title}</div>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/labs/${next.slug}`} className="next">
              <div className="dir">Next →</div>
              <div className="ttl">{next.number}: {next.title}</div>
            </Link>
          ) : (
            <Link href="/assistant" className="next">
              <div className="dir">All done →</div>
              <div className="ttl">Ask the AI assistant anything</div>
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
