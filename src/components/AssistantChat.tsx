"use client";

import { useEffect, useRef, useState } from "react";
import { Markdown } from "./Markdown";
import { ASK_AI_EVENT, ASK_AI_STORAGE_KEY } from "./SelectionAskAi";

const LS_KEY = "assistant-openai-key";
const LS_MODEL = "assistant-model";
const LS_BASE = "assistant-base-url";

interface ToolCall {
  name: string;
  args: string;
  result: string;
}

interface Msg {
  role: "user" | "assistant";
  content: string;
  toolCalls?: ToolCall[];
  api?: string;
  model?: string;
}

const DEFAULT_MODEL = "gpt-6-luna";
const DEFAULT_BASE = "https://api.openai.com/v1";

const SUGGESTIONS = [
  "What is the difference between ECB and CBC mode?",
  "Break this Caesar cipher: odroboewscdrolocdcwkbdmyxdbkmdzvkdpybwyeddrobo",
  "How do I create a certificate authority in Lab 5?",
  "Explain Linux permissions like I'm new to this",
  "What do I submit for Lab 4?",
];

/** Keys often arrive with newlines or quotes when pasted - strip them. */
const cleanKey = (k: string) => k.replace(/^[\s"'`]+|[\s"'`]+$/g, "").replace(/\s+/g, "");

function pretty(raw: string): string {
  try {
    return JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    return raw;
  }
}

export function AssistantChat() {
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [baseUrl, setBaseUrl] = useState(DEFAULT_BASE);
  const [showSettings, setShowSettings] = useState(true);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState("");
  const chatRef = useRef<HTMLDivElement>(null);
  // Latest send() for stable event handlers (selection popup / pending question).
  const sendRef = useRef<(text?: string) => void>(() => {});

  useEffect(() => {
    const k = localStorage.getItem(LS_KEY) ?? "";
    setApiKey(k);
    setModel(localStorage.getItem(LS_MODEL) ?? DEFAULT_MODEL);
    setBaseUrl(localStorage.getItem(LS_BASE) ?? DEFAULT_BASE);
    if (k) setShowSettings(false);
  }, []);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, busy]);

  /** Handle a question coming from the "Ask AI" text-selection popup. */
  const handleAskAi = (question: string) => {
    if (!question.trim()) return;
    const savedKey = localStorage.getItem(LS_KEY) ?? "";
    if (savedKey) {
      sendRef.current(question);
    } else {
      setInput(question);
      setShowSettings(true);
      setError("Paste your API key first — your question is kept in the box below.");
    }
  };

  useEffect(() => {
    const onAskAi = (e: Event) => handleAskAi((e as CustomEvent<string>).detail);
    window.addEventListener(ASK_AI_EVENT, onAskAi);

    // Question handed over from another page (the popup navigated to /assistant).
    try {
      const raw = sessionStorage.getItem(ASK_AI_STORAGE_KEY);
      if (raw) {
        sessionStorage.removeItem(ASK_AI_STORAGE_KEY);
        const parsed = JSON.parse(raw) as { question?: string };
        if (typeof parsed?.question === "string") {
          // Give the key-loading effect above one render to commit first.
          setTimeout(() => handleAskAi(parsed.question as string), 120);
        }
      }
    } catch {}

    return () => window.removeEventListener(ASK_AI_EVENT, onAskAi);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveKey = () => {
    const clean = cleanKey(apiKey);
    if (!clean) return;
    localStorage.setItem(LS_KEY, clean);
    localStorage.setItem(LS_MODEL, model.trim() || DEFAULT_MODEL);
    localStorage.setItem(LS_BASE, baseUrl.trim() || DEFAULT_BASE);
    setApiKey(clean);
    setShowSettings(false);
    setTestResult("");
    setError("");
  };

  const testKey = async () => {
    const clean = cleanKey(apiKey);
    if (!clean) {
      setTestResult("Paste a key first.");
      return;
    }
    setTesting(true);
    setTestResult("");
    try {
      const res = await fetch("/api/assistant/test", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": clean,
          "x-model": model.trim() || DEFAULT_MODEL,
          "x-base-url": baseUrl.trim() || DEFAULT_BASE,
        },
      });
      const data = await res.json();
      setTestResult(data.message ?? "No answer from the test endpoint.");
    } catch (e) {
      setTestResult(e instanceof Error ? e.message : "Network error.");
    } finally {
      setTesting(false);
    }
  };

  const send = async (text?: string) => {
    const question = (text ?? input).trim();
    if (!question || busy) return;
    const clean = cleanKey(apiKey);
    if (!clean) {
      setInput(question);
      setShowSettings(true);
      setError("Paste your API key first — it stays in your browser only. Your question is kept in the box below.");
      return;
    }
    if (!/^https?:\/\//i.test(baseUrl.trim())) {
      setError("The Base URL must start with http:// or https://.");
      return;
    }
    setInput("");
    setError("");
    setTestResult("");
    const nextMessages: Msg[] = [...messages, { role: "user", content: question }];
    setMessages(nextMessages);
    setBusy(true);
    try {
      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": clean,
          "x-model": model.trim() || DEFAULT_MODEL,
          "x-base-url": baseUrl.trim() || DEFAULT_BASE,
        },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error ?? "Something went wrong.");
      } else {
        setMessages([
          ...nextMessages,
          {
            role: "assistant",
            content: data.content,
            toolCalls: data.toolCalls ?? [],
            api: data.api,
            model: data.model,
          },
        ]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error.");
    } finally {
      setBusy(false);
    }
  };

  sendRef.current = send;

  return (
    <div className="assistant-layout">
      <div>
        <h1 style={{ fontSize: 26, margin: "8px 0 4px" }}>AI Study Assistant</h1>
        <p style={{ color: "var(--muted)", margin: 0 }}>
          Powered by <span className="inline-code">{model || DEFAULT_MODEL}</span>. It can search
          the lab guides, read a whole section, break Caesar ciphers, compute hashes and look up
          commands.
        </p>
      </div>

      <div className="key-panel" style={{ marginTop: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <h3 style={{ flex: 1 }}>Settings</h3>
          <span className={`status-dot${apiKey ? " ok" : ""}`}>
            <span className="dot" /> {apiKey ? "Key saved" : "No key"}
          </span>
          <button
            className="btn"
            style={{ padding: "6px 14px", fontSize: 13 }}
            onClick={() => setShowSettings((s) => !s)}
          >
            {showSettings ? "Hide" : "Change"}
          </button>
        </div>
        {showSettings && (
          <>
            <p className="sub">
              Paste your OpenAI API key. It is stored only in this browser (localStorage) and is
              sent only to the endpoint below when you send a message or press Test key. Never
              share a key in chat or commit it to Git.
            </p>
            <div className="row">
              <input
                type="password"
                placeholder="sk-... (paste your API key)"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
            </div>
            <div className="row">
              <input
                type="text"
                placeholder={`Model (default: ${DEFAULT_MODEL})`}
                value={model}
                onChange={(e) => setModel(e.target.value)}
                style={{ maxWidth: 280 }}
              />
              <input
                type="text"
                placeholder={`Base URL (default: ${DEFAULT_BASE})`}
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
              />
            </div>
            <div className="row">
              <button className="btn primary" onClick={saveKey}>
                Save key
              </button>
              <button className="btn" onClick={testKey} disabled={testing}>
                {testing ? "Testing…" : "Test key"}
              </button>
              <button
                className="btn"
                onClick={() => {
                  localStorage.removeItem(LS_KEY);
                  setApiKey("");
                  setTestResult("");
                  setShowSettings(true);
                }}
              >
                Remove key
              </button>
            </div>
            {testResult && (
              <p
                style={{
                  color: testResult.startsWith("Key works") ? "var(--green)" : "var(--amber)",
                  fontSize: 13.5,
                  margin: "4px 0 0",
                }}
              >
                {testResult}
              </p>
            )}
          </>
        )}
      </div>

      <div className="chat-box" ref={chatRef}>
        {messages.length === 0 && (
          <>
            <p style={{ color: "var(--muted)", margin: "8px 0" }}>
              Ask anything about the labs. Try one of these:
            </p>
            {SUGGESTIONS.map((s) => (
              <button key={s} className="q-opt" onClick={() => send(s)}>
                <span>{s}</span>
              </button>
            ))}
          </>
        )}
        {messages.map((m, i) => (
          <div className={`msg ${m.role === "user" ? "user" : "bot"}`} key={i}>
            <div className="avatar">{m.role === "user" ? "🧑‍🎓" : "⛨"}</div>
            <div className="bubble">
              <div className="who">
                {m.role === "user" ? "You" : "Assistant"}
                {m.model ? ` · ${m.model}${m.api ? ` · ${m.api} API` : ""}` : ""}
              </div>
              <div className={`body${m.role === "assistant" ? " md-host" : ""}`}>
                {m.role === "assistant" ? <Markdown text={m.content} /> : m.content}
              </div>
              {m.toolCalls?.map((tc, j) => (
                <details className="tool-call" key={j}>
                  <summary>🔧 tool: {tc.name}</summary>
                  <div style={{ marginTop: 6 }}>
                    <div style={{ color: "var(--muted)" }}>arguments:</div>
                    <pre className="tool-pre">{pretty(tc.args)}</pre>
                    <div style={{ color: "var(--muted)", marginTop: 6 }}>result:</div>
                    <pre className="tool-pre">{pretty(tc.result)}</pre>
                  </div>
                </details>
              ))}
            </div>
          </div>
        ))}
        {busy && (
          <div className="msg bot">
            <div className="avatar">⛨</div>
            <div className="bubble">
              <div className="who">Assistant</div>
              <div className="body typing">Thinking — may be checking the lab guides…</div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <p style={{ color: "var(--red)", fontSize: 14, margin: "0 0 10px" }}>⚠ {error}</p>
      )}

      <div className="chat-input-row">
        <textarea
          placeholder="Ask about any lab, cipher, command or concept…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
        />
        <button className="btn primary" onClick={() => send()} disabled={busy}>
          {busy ? "…" : "Send"}
        </button>
      </div>
      <p style={{ color: "var(--dim)", fontSize: 12.5, marginTop: 8 }}>
        Tool calls are shown under each answer — open one to see exactly what the assistant did.
        Answers are grounded in the actual lab guides, not made up.
      </p>
    </div>
  );
}
