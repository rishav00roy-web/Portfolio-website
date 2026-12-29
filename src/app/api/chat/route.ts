import { groq } from '@ai-sdk/groq';
import { streamText } from 'ai';
import { assistantSystemPrompt, type ChatSite } from "@/lib/assistantKnowledge";
import { clientIp, hit } from "@/lib/rateLimit";

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

/*
 * Limits that keep the chat cheap and hard to abuse. The chat is for a few
 * questions about Rishav and the studio, so these sit well above a real
 * visitor's use and well below what a script would need.
 */
const MAX_BODY_BYTES = 32_000; // whole request
const MAX_MESSAGE_CHARS = 600; // the visitor's newest message
const MAX_MESSAGES = 24; // user + assistant turns in one conversation
const MAX_TOTAL_CHARS = 10_000; // all text in the conversation
const PER_MINUTE = 8; // requests per visitor
const PER_DAY = 60; // requests per visitor
const INSTANCE_PER_HOUR = 600; // all visitors, per server instance

// The client sends AI SDK UIMessages (content lives in `parts`); the model
// expects CoreMessages (a flat `content` string).
type UIPart = { type: string; text?: string };
type UIMessage = { role?: unknown; content?: unknown; parts?: unknown };
type ChatRole = "user" | "assistant";

const json = (status: number, error: string, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify({ error }), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });

const textOf = (m: UIMessage) => {
  if (Array.isArray(m.parts)) {
    return (m.parts as UIPart[]).map((p) => (p?.type === "text" && typeof p.text === "string" ? p.text : "")).join("");
  }
  return typeof m.content === "string" ? m.content : "";
};

export async function POST(req: Request) {
  try {
    if (!process.env.GROQ_API_KEY) {
      console.error("GROQ_API_KEY is not defined in environment variables!");
      return json(500, "Psunk is offline right now. Please use the contact form instead.");
    }

    // Rate limits first, before any parsing or model call.
    const ip = clientIp(req);
    const minute = hit(`m:${ip}`, PER_MINUTE, 60_000);
    if (!minute.ok) {
      return json(429, "You're sending messages a little fast. Give it a minute and try again.", { "Retry-After": String(minute.retryAfter) });
    }
    const day = hit(`d:${ip}`, PER_DAY, 86_400_000);
    if (!day.ok) {
      return json(429, "That's the chat limit for today. For anything else, the contact form at the bottom of the page reaches Rishav directly.", { "Retry-After": String(day.retryAfter) });
    }
    const instance = hit("instance", INSTANCE_PER_HOUR, 3_600_000);
    if (!instance.ok) {
      return json(429, "Psunk is very busy right now. Please try again later or use the contact form.", { "Retry-After": String(instance.retryAfter) });
    }

    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) return json(413, "That conversation is too long. Refresh the page to start a new one.");

    let body: { messages?: unknown; site?: unknown };
    try {
      body = JSON.parse(raw);
    } catch {
      return json(400, "Something went wrong with that message. Please try again.");
    }
    if (!Array.isArray(body.messages)) return json(400, "Something went wrong with that message. Please try again.");

    // Which page the chat is on; anything unexpected falls back to the portfolio.
    const chatSite: ChatSite = body.site === "atelier" ? "atelier" : "portfolio";

    // Only user and assistant turns go to the model. A "system" message from
    // the browser would let anyone rewrite Psunk's instructions, so drop it.
    const coreMessages = (body.messages as UIMessage[])
      .filter((m): m is UIMessage & { role: ChatRole } => m?.role === "user" || m?.role === "assistant")
      .map((m) => ({ role: m.role, content: textOf(m) }))
      .filter((m) => m.content.trim().length > 0);

    const last = coreMessages[coreMessages.length - 1];
    if (!last || last.role !== "user") return json(400, "Something went wrong with that message. Please try again.");
    if (last.content.length > MAX_MESSAGE_CHARS) {
      return json(413, `That message is a bit long. Please keep it under ${MAX_MESSAGE_CHARS} characters.`);
    }
    const totalChars = coreMessages.reduce((n, m) => n + m.content.length, 0);
    if (coreMessages.length > MAX_MESSAGES || totalChars > MAX_TOTAL_CHARS) {
      return json(413, "We've covered a lot! Refresh the page to start a new chat, or use the contact form to reach Rishav directly.");
    }

    const result = streamText({
      // Groq retired the Llama 3.3 endpoint; this key has no Llama access at all.
      model: groq('openai/gpt-oss-120b'),
      maxRetries: 2,
      // Short replies only; reasoning tokens count toward this too.
      maxOutputTokens: 700,
      providerOptions: { groq: { reasoningEffort: "low" } },
      // Built from the same data the pages render (src/lib/assistantKnowledge.ts).
      system: assistantSystemPrompt(chatSite),
      messages: coreMessages,
    });

    // The model's private reasoning can repeat its instructions, so it stays on the server.
    return result.toUIMessageStreamResponse({ sendReasoning: false });
  } catch (error) {
    console.error("Chat API Error:", error);
    return json(500, "Psunk hit a snag. Please try again in a moment.");
  }
}
