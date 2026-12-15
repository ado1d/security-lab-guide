"use client";

import { useState } from "react";
import type { Block } from "@/content/types";
import { CommandBlock, CodeBlock, NoteBlock } from "./ui";
import { Quiz } from "./Quiz";
import { CaesarPlayground } from "./CaesarPlayground";
import { SubstitutionPlayground } from "./SubstitutionPlayground";
import { HashPlayground } from "./HashPlayground";
import { LinuxTerminal } from "./LinuxTerminal";
import { TimingPlayground } from "./TimingPlayground";

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.type) {
          case "para":
            return <p key={i}>{b.text}</p>;
          case "heading":
            return (
              <h3 className="subheading" key={i}>
                {b.text}
              </h3>
            );
          case "bullets":
            return (
              <ul className="bullets" key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>{it}</li>
                ))}
              </ul>
            );
          case "command":
            return <CommandBlock key={i} cmd={b.cmd} explain={b.explain} />;
          case "code":
            return <CodeBlock key={i} code={b.code} lang={b.lang} caption={b.caption} />;
          case "note":
            return <NoteBlock key={i} variant={b.variant} title={b.title} text={b.text} />;
          case "steps":
            return (
              <div className="steps" key={i}>
                {b.items.map((s, j) => (
                  <div className="step" key={j}>
                    <h4>{s.title}</h4>
                    {s.detail ? <p>{s.detail}</p> : null}
                    {s.command ? <CommandBlock cmd={s.command} /> : null}
                    {s.code ? <CodeBlock code={s.code} lang="bash" /> : null}
                  </div>
                ))}
              </div>
            );
          case "table":
            return (
              <div key={i}>
                {b.caption ? <div className="tbl-caption">{b.caption}</div> : null}
                <div className="tbl-wrap">
                  <table className="tbl">
                    <thead>
                      <tr>
                        {b.headers.map((h, j) => (
                          <th key={j}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {b.rows.map((r, j) => (
                        <tr key={j}>
                          {r.map((c, k) => (
                            <td key={k}>{c}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          case "checkpoint":
            return (
              <div className="checkpoint" key={i}>
                <span className="badge">{b.marks ?? "CHECKPOINT"}</span>
                <p>{b.text}</p>
              </div>
            );
          case "quiz":
            return <Quiz key={i} questions={b.questions} />;
          case "playground":
            return (
              <div className="playground" key={i}>
                {b.kind === "caesar" && <CaesarPlayground />}
                {b.kind === "substitution" && <SubstitutionPlayground />}
                {b.kind === "hash" && <HashPlayground />}
                {b.kind === "terminal" && <LinuxTerminal />}
                {b.kind === "timing" && <TimingPlayground />}
              </div>
            );
          default:
            return null;
        }
      })}
    </>
  );
}
