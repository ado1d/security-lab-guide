"use client";

import { useEffect, useRef, useState } from "react";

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
}

const SUGGESTIONS = [
  "What is the difference between ECB and CBC mode?",
  "Break this Caesar cipher: odroboewscdrolocdcwkbdmyxdbkmdzvkdpybwyeddrobo",
  "How do I create a certificate authority in Lab 5?",
  "Explain Linux permissions like I'm new to this",
  "What do I submit for Lab 4?",
];

export function AssistantChat() {
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("gpt-6-luna");
  const [baseUrl, setBaseUrl] = useState("https://api.openai.com/v1");
  const [showSettings, setShowSettings] = useState(true);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const chatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const k = localStorage.getItem(LS_KEY) ?? "";
    const m = localStorage.getItem(LS_MODEL) ?? "gpt-6-luna";
    const b = localStorage.getItem(LS_BASE) ?? "https://api.openai.com/v1";
    setApiKey(k);
    setModel(m);
    setBaseUrl(b);
    if (k) setShowSettings(false);
  }, []);

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight;
  }, [messages, busy]);

  const saveKey = () => {
    if (apiKey.trim()) {
      localStorage.setItem(LS_KEY, apiKey.trim());
      localStorage.setItem(LS_MODEL, model.trim() || "gpt-6-luna");
      localStorage.setItem(LS_BASE, baseUrl.trim() || "https://api.openai.com/v1");
      setShowSettings(false);
    }
  };

  const send = async (text?: string) => {
    const question = (text ?? input).trim();
    if (!question || busy) return;
    if (!apiKey.trim()) {
      setShowSettings(true);
      setError("Paste your API key first — it stays in your browser only.");
      return;
    }
    setInput("");
    setError("");
    const nextMessages: Msg[] = [...messages, { role: "user", content: question }];
    setMessages(nextMessages);
    setBusy(true);
    try {
      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey.trim(),
          "x-model": model.trim() || "gpt-6-luna",
          "x-base-url": baseUrl.trim() || "https://api.openai.com/v1",
        },
        body: JSON.stringify({ messages: nextMessages.map((m) => ({ role: m.role, content: m.content })) }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        setError(data.error ?? "Something went wrong.");
      } else {
        setMessages([
          ...nextMessages,
          { role: "assistant", content: data.content, toolCalls: data.toolCalls ?? [] },
        ]);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="assistant-layout">
      <div>
        <h1 style={{ fontSize: 26, margin: "8px 0 4px" }}>AI Study Assistant</h1>
        <p style={{ color: "var(--muted)", margin: 0 }}>
          Powered by <span className="inline-code">{model || "gpt-6-luna"}</span>. It can search
          all seven lab guides, break Caesar ciphers, compute hashes and look up commands.
        </p>
      </div>

      <div className="key-panel" style={{ marginTop: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <h3 style={{ flex: 1 }}>Settings</h3>
          <span className={`status-dot${apiKey ? " ok" : ""}`}>
            <span className="dot" /> {apiKey ? "Key saved" : "No key"}
          </span>
          <button className="btn" style={{ padding: "6px 14px", fontSize: 13 }} onClick={() => setShowSettings((s) => !s)}>
            {showSettings ? "Hide" : "Change"}
          </button>
        </div>
        {showSettings && (
          <>
            <p className="sub">
              Paste your OpenAI-compatible API key. It is stored only in your browser
              (localStorage) and sent only to the endpoint below when you send a message.
            </p>
            <div className="row">
              <input
                type="password"
                placeholder="sk-... (paste your API key)"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
            </div>
            <div className="row">
              <input
                type="text"
                placeholder="Model (default: gpt-6-luna)"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                style={{ maxWidth: 280 }}
              />
              <input
                type="text"
                placeholder="Base URL (default: https://api.openai.com/v1)"
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
              />
            </div>
            <div className="row">
              <button className="btn primary" onClick={saveKey}>
                Save key
              </button>
              <button
                className="btn"
                onClick={() => {
                  localStorage.removeItem(LS_KEY);
                  setApiKey("");
                  setShowSettings(true);
                }}
              >
                Remove key
              </button>
            </div>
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
              <div className="who">{m.role === "user" ? "You" : "Assistant"}</div>
              <div className="body">{m.content}</div>
              {m.toolCalls?.map((tc, j) => (
                <details className="tool-call" key={j}>
                  <summary>
                    🔧 tool: {tc.name}
                  </summary>
                  <div style={{ marginTop: 6 }}>
                    <div style={{ color: "var(--muted)" }}>arguments:</div>
                    <div>{tc.args}</div>
                    <div style={{ color: "var(--muted)", marginTop: 6 }}>result:</div>
                    <div>{tc.result}</div>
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
        The assistant can call tools: it searches the lab content index, runs Caesar cipher
        attacks, computes hashes/HMACs and looks up command manuals. Tool calls are shown
        under each answer — open one to see exactly what it did.
      </p>
    </div>
  );
}
