import type { Lab } from "./types";
import { lab1 } from "./lab1";
import { lab2 } from "./lab2";
import { lab3 } from "./lab3";
import { lab4 } from "./lab4";
import { weblab1 } from "./weblab1";
import { lab5 } from "./lab5";
import { lab6 } from "./lab6";

export const labs: Lab[] = [lab1, lab2, lab3, lab4, weblab1, lab5, lab6].sort(
  (a, b) => a.order - b.order
);

export function getLab(slug: string): Lab | undefined {
  return labs.find((l) => l.slug === slug);
}

export function neighbours(slug: string) {
  const idx = labs.findIndex((l) => l.slug === slug);
  return {
    prev: idx > 0 ? labs[idx - 1] : undefined,
    next: idx >= 0 && idx < labs.length - 1 ? labs[idx + 1] : undefined,
  };
}

/** Flatten every lab into searchable text chunks for the AI assistant tool. */
export interface SearchChunk {
  lab: string;
  labSlug: string;
  sectionTitle: string;
  sectionId: string;
  text: string;
}

function blockText(b: any): string {
  switch (b.type) {
    case "para":
    case "heading":
      return b.text;
    case "bullets":
      return b.items.join(" ");
    case "command":
      return `${b.cmd} ${b.explain ?? ""}`;
    case "code":
      return `${b.caption ?? ""} ${b.code}`;
    case "note":
      return `${b.title ?? ""} ${b.text}`;
    case "steps":
      return b.items
        .map((s: any) => `${s.title} ${s.detail ?? ""} ${s.command ?? ""} ${s.code ?? ""}`)
        .join(" ");
    case "table":
      return `${b.caption ?? ""} ${b.headers.join(" ")} ${b.rows.map((r: string[]) => r.join(" ")).join(" ")}`;
    case "checkpoint":
      return `${b.marks ?? ""} ${b.text}`;
    case "quiz":
      return b.questions.map((q: any) => `${q.q} ${q.options.join(" ")} ${q.explain}`).join(" ");
    default:
      return "";
  }
}

export function buildSearchIndex(): SearchChunk[] {
  const chunks: SearchChunk[] = [];
  for (const lab of labs) {
    chunks.push({
      lab: `${lab.course} ${lab.number}: ${lab.title}`,
      labSlug: lab.slug,
      sectionTitle: "Overview",
      sectionId: "overview",
      text: `${lab.title}. ${lab.tagline}. Objectives: ${lab.objectives.join("; ")}. Submission: ${lab.submission.join("; ")}`,
    });
    for (const sec of lab.sections) {
      chunks.push({
        lab: `${lab.course} ${lab.number}: ${lab.title}`,
        labSlug: lab.slug,
        sectionTitle: sec.title,
        sectionId: sec.id,
        text: sec.blocks.map(blockText).join("\n"),
      });
    }
  }
  return chunks;
}
