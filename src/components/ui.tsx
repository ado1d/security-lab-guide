"use client";

import { useState } from "react";

export function CopyButton({ text, label }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      className="copy-btn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 1400);
      }}
    >
      {copied ? "Copied!" : label ?? "Copy"}
    </button>
  );
}

export function CommandBlock({ cmd, explain }: { cmd: string; explain?: string }) {
  return (
    <div className="cmd">
      <div className="cmd-head">
        <span className="dots">
          <span className="dot r" /> <span className="dot y" /> <span className="dot g" />
        </span>
        <span className="label">terminal</span>
        <CopyButton text={cmd} />
      </div>
      <pre>
        <span className="ps">$ </span>
        {cmd}
      </pre>
      {explain ? <div className="explain">{explain}</div> : null}
    </div>
  );
}

export function CodeBlock({
  code,
  lang,
  caption,
}: {
  code: string;
  lang: string;
  caption?: string;
}) {
  return (
    <div className="codeblock">
      {caption ? <div className="tbl-caption">{caption}</div> : null}
      <div className="cmd">
        <div className="cmd-head">
          <span className="dots">
            <span className="dot r" /> <span className="dot y" /> <span className="dot g" />
          </span>
          <span className="label">{lang}</span>
          <CopyButton text={code} />
        </div>
        <pre>{code}</pre>
      </div>
    </div>
  );
}

const noteStyles: Record<string, { icon: string; cls: string }> = {
  info: { icon: "ℹ", cls: "info" },
  tip: { icon: "★", cls: "tip" },
  warn: { icon: "⚠", cls: "warn" },
  success: { icon: "✓", cls: "success" },
};

export function NoteBlock({
  variant,
  title,
  text,
}: {
  variant: string;
  title?: string;
  text: string;
}) {
  const s = noteStyles[variant] ?? noteStyles.info;
  return (
    <div className={`note ${s.cls}`}>
      <span className="icon">{s.icon}</span>
      <div>
        {title ? <b>{title}</b> : null}
        <p>{text}</p>
      </div>
    </div>
  );
}
