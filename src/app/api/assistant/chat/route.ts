import { NextResponse } from "next/server";
import { responsesTools, chatTools, executeTool } from "../tools";

export const runtime = "nodejs";
export const maxDuration = 60;

interface IncomingMessage {
  role: string;
  content: string;
}

/**
 * Item shapes for the Responses API input array.
 * See https://developers.openai.com/api/docs/guides/function-calling
 */
type ResponseInputItem =
  | { role: "user" | "assistant"; content: string }
  | { type: "function_call"; call_id: string; name: string; arguments: string }
  | { type: "function_call_output"; call_id: string; output: string };

interface ToolCallRecord {
  name: string;
  args: string;
  result: string;
}

const SYSTEM_PROMPT = `You are the AI study assistant inside "Security Lab Guide", an interactive web app that teaches the CSE-478 Introduction to Computer Security labs (Lab 1: Linux basics, Lab 2: attacking classic crypto, Lab 3: OpenSSL encryption & hashing, Lab 4: programming AES/RSA/signatures/SHA-256 in Python, Lab 5: Apache + TLS certificates, Lab 6: Apache redirects, .htpasswd and MySQL authentication) and the CSE-446 Web Engineering lab (Apache installation, virtual hosts, dynamic HTML/JS sites).

Your audience is beginner students who may be touching a terminal for the first time. Style rules:
- Natural, conversational and professional. Use familiar words and vary sentence length.
- Explain every technical term the first time you use it.
- Be concrete: give exact commands, exact config lines, and say what each part does.
- Use Markdown: short paragraphs, bullet lists, and fenced code blocks for commands.
- When a question relates to the lab material, ALWAYS call search_lab_content first and base your answer on what you find. Cite the lab and section name, and mention the labUrl so the student can open the full guide.
- Use get_lab_section when a student needs the full detail of one section (a whole task, a config file, a quiz).
- Use the other tools (caesar_tool, hash_tool, linux_command_help) whenever they make an answer more concrete - e.g. brute-force a Caesar cipher a student pastes, or compute a hash so they can verify their own output.
- If a question is outside the course topics, answer helpfully but briefly steer back to the labs.
- Never invent lab requirements: if the guides do not cover something, say so.`;

/** Keys are often pasted with whitespace, newlines or surrounding quotes - strip them. */
function cleanApiKey(raw: string): string {
  return raw.replace(/^[\s"'`]+|[\s"'`]+$/g, "").replace(/\s+/g, "");
}

function errorText(status: number, message: string, model: string) {
  if (status === 401) {
    return `The API key was rejected (401). Check that the key is complete and belongs to the same account as the ${model} model.`;
  }
  if (status === 403) {
    return `Access denied (403). This key is not allowed to use ${model} - check the key's permissions.`;
  }
  if (status === 404) {
    return `The endpoint or model was not found (404): ${model}. Check the model name and the Base URL in the settings panel.`;
  }
  if (status === 429) {
    return `The API rate or quota limit was reached (429). Wait a moment or check your plan's spending limit.`;
  }
  return `The model API returned ${status}: ${message}`;
}

async function readError(res: Response): Promise<{ status: number; message: string }> {
  const raw = await res.text().catch(() => "");
  let message = raw.slice(0, 500);
  try {
    const j = JSON.parse(raw);
    message = j.error?.message ?? j.message ?? j.error ?? message;
    if (typeof message !== "string") message = JSON.stringify(message).slice(0, 500);
  } catch {}
  return { status: res.status, message };
}

/** Convert the browser's chat history into Responses API input items. */
function toResponsesInput(messages: IncomingMessage[]): ResponseInputItem[] {
  return messages.map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: m.content,
  })) as ResponseInputItem[];
}

/** Extract assistant text and tool calls from a /responses payload. */
function parseResponsesOutput(data: any) {
  const output: any[] = Array.isArray(data?.output) ? data.output : [];
  let text: string = typeof data?.output_text === "string" ? data.output_text : "";
  const calls: { call_id: string; name: string; arguments: string }[] = [];
  for (const item of output) {
    if (item?.type === "message") {
      for (const part of item.content ?? []) {
        if (typeof part?.text === "string") text += part.text;
      }
    }
    if (item?.type === "function_call") {
      calls.push({
        call_id: item.call_id,
        name: item.name,
        arguments: item.arguments ?? "{}",
      });
    }
  }
  return { text: text.trim(), calls };
}

/**
 * Run the tool-calling loop against the Responses API (required for gpt-6-luna).
 */
async function runResponses(
  baseUrl: string,
  apiKey: string,
  model: string,
  messages: IncomingMessage[]
) {
  const input: ResponseInputItem[] = toResponsesInput(messages);
  const toolCallLog: ToolCallRecord[] = [];

  for (let round = 0; round < 8; round++) {
    const res = await fetch(`${baseUrl}/responses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        instructions: SYSTEM_PROMPT,
        input,
        tools: responsesTools,
        tool_choice: "auto",
        store: false,
      }),
      signal: AbortSignal.timeout(55000),
    });

    if (!res.ok) {
      const { status, message } = await readError(res);
      return { error: errorText(status, message, model), status: 502 };
    }

    const data = await res.json();
    const { text, calls } = parseResponsesOutput(data);

    if (calls.length > 0) {
      for (const call of calls) {
        // Echo the call back so the model can match each result to its request.
        input.push({
          type: "function_call",
          call_id: call.call_id,
          name: call.name,
          arguments: call.arguments,
        });

        let argsObj: Record<string, unknown> = {};
        try {
          argsObj = JSON.parse(call.arguments || "{}");
        } catch {}
        const result = executeTool(call.name, argsObj);
        const resultStr = JSON.stringify(result, null, 2).slice(0, 6000);
        toolCallLog.push({ name: call.name, args: call.arguments, result: resultStr });

        input.push({
          type: "function_call_output",
          call_id: call.call_id,
          output: resultStr,
        });
      }
      continue; // let the model read the tool results
    }

    return {
      content: text || "The model returned an empty answer. Please try again.",
      toolCalls: toolCallLog,
      model,
      api: "responses",
    };
  }

  return {
    content:
      "I ran several tool calls but could not finish the answer. Please ask a narrower question, or open the lab guide link above.",
    toolCalls: toolCallLog,
    model,
    api: "responses",
  };
}

/**
 * Chat Completions fallback for OpenAI-compatible providers that do not expose
 * /responses. On gpt-6 models function calling needs reasoning_effort: "none".
 */
async function runChatCompletions(
  baseUrl: string,
  apiKey: string,
  model: string,
  messages: IncomingMessage[]
) {
  type ChatMessage = {
    role: "system" | "user" | "assistant" | "tool";
    content: string | null;
    tool_calls?: {
      id: string;
      type: "function";
      function: { name: string; arguments: string };
    }[];
    tool_call_id?: string;
  };

  const history: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...messages.map(
      (m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content }) as ChatMessage
    ),
  ];
  const toolCallLog: ToolCallRecord[] = [];
  const needsNoReasoning = /^(gpt-6|gpt-5|o\d)/i.test(model);

  for (let round = 0; round < 8; round++) {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: history,
        tools: chatTools,
        tool_choice: "auto",
        ...(needsNoReasoning ? { reasoning_effort: "none" } : {}),
      }),
      signal: AbortSignal.timeout(55000),
    });

    if (!res.ok) {
      const { status, message } = await readError(res);
      return { error: errorText(status, message, model), status: 502 };
    }

    const data = await res.json();
    const message = data.choices?.[0]?.message;
    if (!message) {
      return { error: "Empty response from the model.", status: 502 };
    }

    const calls = message.tool_calls ?? [];
    if (calls.length > 0) {
      history.push(message as ChatMessage);
      for (const call of calls) {
        let argsObj: Record<string, unknown> = {};
        try {
          argsObj = JSON.parse(call.function.arguments || "{}");
        } catch {}
        const result = executeTool(call.function.name, argsObj);
        const resultStr = JSON.stringify(result, null, 2).slice(0, 6000);
        toolCallLog.push({
          name: call.function.name,
          args: call.function.arguments,
          result: resultStr,
        });
        history.push({
          role: "tool",
          tool_call_id: call.id,
          content: resultStr,
        });
      }
      continue;
    }

    return {
      content: message.content ?? "",
      toolCalls: toolCallLog,
      model,
      api: "chat",
    };
  }

  return {
    content: "I ran several tool calls but could not finish the answer. Please try a narrower question.",
    toolCalls: toolCallLog,
    model,
    api: "chat",
  };
}

export async function POST(req: Request) {
  const apiKey = cleanApiKey(req.headers.get("x-api-key") ?? "");
  const baseUrl = (req.headers.get("x-base-url") ?? "https://api.openai.com/v1").replace(/\/+$/, "");
  const model = (req.headers.get("x-model") ?? "gpt-6-luna").trim();
  const forcedApi = (req.headers.get("x-api-style") ?? "").toLowerCase();

  if (!apiKey) {
    return NextResponse.json(
      { error: "No API key provided. Paste your API key in the settings panel first." },
      { status: 401 }
    );
  }
  if (!/^https?:\/\//i.test(baseUrl)) {
    return NextResponse.json(
      { error: `Base URL must start with http:// or https:// (got "${baseUrl}").` },
      { status: 400 }
    );
  }

  let body: { messages: IncomingMessage[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const messages = (body.messages ?? [])
    .filter((m) => (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map((m) => ({ role: m.role, content: m.content }));

  if (messages.length === 0) {
    return NextResponse.json({ error: "No message to send." }, { status: 400 });
  }

  // OpenAI models (including gpt-6-luna) need the Responses API for tool calling.
  const useResponses =
    forcedApi === "responses" ||
    (forcedApi !== "chat" && /(^|\/\/)api\.openai\.com/i.test(baseUrl));

  try {
    const result = useResponses
      ? await runResponses(baseUrl, apiKey, model, messages)
      : await runChatCompletions(baseUrl, apiKey, model, messages);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status ?? 502 });
    }
    return NextResponse.json(result);
  } catch (e) {
    const detail = e instanceof Error ? e.message : "Unknown error";
    const hint = /timeout|abort/i.test(detail)
      ? "The request took too long (55s). Try a shorter question."
      : "Check the Base URL and your network connection.";
    return NextResponse.json(
      { error: `Could not reach the model endpoint: ${detail}. ${hint}` },
      { status: 502 }
    );
  }
}
