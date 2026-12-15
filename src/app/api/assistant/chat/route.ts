import { NextResponse } from "next/server";
import { toolDefinitions, executeTool } from "../tools";

export const runtime = "nodejs";
export const maxDuration = 60;

interface ChatMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: { id: string; type: "function"; function: { name: string; arguments: string } }[];
  tool_call_id?: string;
  name?: string;
}

const SYSTEM_PROMPT = `You are the AI study assistant inside "Security Lab Guide", an interactive web app that teaches the CSE-478 Introduction to Computer Security labs (Lab 1: Linux basics, Lab 2: attacking classic crypto, Lab 3: OpenSSL encryption & hashing, Lab 4: programming AES/RSA/signatures/SHA-256 in Python, Lab 5: Apache + TLS certificates, Lab 6: Apache redirects, .htpasswd and MySQL authentication) and the CSE-446 Web Engineering lab (Apache installation, virtual hosts, dynamic HTML/JS sites).

Your audience is beginner students who may be touching a terminal for the first time. Style rules:
- Natural, conversational and professional. Use familiar words. Vary sentence length.
- Explain every technical term the first time you use it.
- Be concrete: give exact commands, exact config lines, and say what each part does.
- When a question relates to the lab material, ALWAYS use the search_lab_content tool first and base your answer on what you find. Cite the lab and section name in your answer.
- Use the other tools (caesar_tool, hash_tool, linux_command_help) whenever they make an answer more concrete - e.g. brute-force a Caesar cipher a student pastes, or compute a hash to let them verify their own output.
- If a question is outside the course topics, answer helpfully but briefly steer back to the labs.
- Never invent lab requirements: if the guides do not cover something, say so.`;

export async function POST(req: Request) {
  const apiKey = req.headers.get("x-api-key") ?? "";
  const baseUrl = (req.headers.get("x-base-url") ?? "https://api.openai.com/v1").replace(/\/+$/, "");
  const model = req.headers.get("x-model") ?? "gpt-6-luna";

  if (!apiKey) {
    return NextResponse.json(
      { error: "No API key provided. Paste your API key in the settings panel first." },
      { status: 401 }
    );
  }

  let body: { messages: { role: string; content: string }[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...body.messages
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({ role: m.role as "user" | "assistant", content: m.content })),
  ];

  const toolCallLog: { name: string; args: string; result: string }[] = [];

  try {
    for (let round = 0; round < 6; round++) {
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          tools: toolDefinitions,
          tool_choice: "auto",
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        let msg = errText.slice(0, 400);
        try {
          const j = JSON.parse(errText);
          msg = j.error?.message ?? msg;
        } catch {}
        return NextResponse.json(
          { error: `The model API returned ${res.status}: ${msg}` },
          { status: 502 }
        );
      }

      const data = await res.json();
      const choice = data.choices?.[0];
      const message = choice?.message;
      if (!message) {
        return NextResponse.json({ error: "Empty response from the model." }, { status: 502 });
      }

      const toolCalls = message.tool_calls ?? [];

      if (toolCalls.length > 0) {
        messages.push(message as ChatMessage);
        for (const tc of toolCalls) {
          let argsObj: Record<string, unknown> = {};
          try {
            argsObj = JSON.parse(tc.function.arguments || "{}");
          } catch {}
          const result = executeTool(tc.function.name, argsObj);
          const resultStr = JSON.stringify(result).slice(0, 4000);
          toolCallLog.push({
            name: tc.function.name,
            args: tc.function.arguments,
            result: resultStr,
          });
          messages.push({
            role: "tool",
            tool_call_id: tc.id,
            name: tc.function.name,
            content: resultStr,
          });
        }
        continue; // let the model see the tool results
      }

      return NextResponse.json({
        content: message.content ?? "",
        toolCalls: toolCallLog,
      });
    }
    return NextResponse.json({
      content: "I ran several tool calls but could not finish the answer. Please try asking more specifically.",
      toolCalls: toolCallLog,
    });
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof Error
            ? `Could not reach the model endpoint: ${e.message}`
            : "Could not reach the model endpoint.",
      },
      { status: 502 }
    );
  }
}
