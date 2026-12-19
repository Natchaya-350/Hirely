import "server-only";

import { z } from "zod";

type ChatMessage = { role: "system" | "user" | "assistant"; content: string };
type OllamaErrorCode = "unavailable" | "missing-model" | "timeout" | "invalid-response" | "context-too-long";

export class OllamaError extends Error {
  constructor(public readonly code: OllamaErrorCode) {
    super(code);
  }
}

// Bound the UTF-8 input size conservatively so long histories are not silently truncated.
const MAX_PROMPT_BYTES = 12_000;
const CONTEXT_TOKENS = 16_384;
const TIMEOUT_MS = 180_000;

export function ollamaErrorResponse(error: OllamaError) {
  switch (error.code) {
    case "unavailable": return { status: 503, message: "Cannot connect to Ollama. Make sure it is running on this computer." };
    case "missing-model": return { status: 503, message: "The Ollama model is unavailable. Check that the configured model is installed." };
    case "timeout": return { status: 504, message: "Ollama took too long to respond. Please try again." };
    case "context-too-long": return { status: 413, message: "The resume, job description, or conversation is too long for the local model. Use shorter text or start a new analysis." };
    case "invalid-response": return { status: 502, message: "The local model returned an invalid or incomplete response. Please try again." };
  }
}

export function assertOllamaPromptFits(messages: ChatMessage[]) {
  if (Buffer.byteLength(JSON.stringify(messages), "utf8") > MAX_PROMPT_BYTES) {
    throw new OllamaError("context-too-long");
  }
}

export async function ollamaChat({ messages, format, signal }: {
  messages: ChatMessage[];
  format?: Record<string, unknown>;
  signal?: AbortSignal;
}): Promise<string> {
  assertOllamaPromptFits(messages);

  let baseUrl: URL;
  try {
    baseUrl = new URL(process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434");
    if (baseUrl.protocol !== "http:" || !["localhost", "127.0.0.1", "[::1]"].includes(baseUrl.hostname) || baseUrl.username || baseUrl.password || baseUrl.pathname !== "/" || baseUrl.search || baseUrl.hash) {
      throw new Error("Ollama must use a local HTTP address.");
    }
  } catch {
    throw new OllamaError("unavailable");
  }

  let response: Response;
  try {
    response = await fetch(new URL("/api/chat", baseUrl), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OLLAMA_MODEL || "gemma4:e2b",
        messages,
        stream: false,
        ...(format ? { format } : {}),
        // Structured analysis can be much longer than a conversational reply,
        // particularly in Thai. Leave enough room for a complete JSON object.
        options: { num_ctx: CONTEXT_TOKENS, num_predict: format ? 4096 : 1024, temperature: 0.2 },
      }),
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]) : AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") throw new OllamaError("timeout");
    throw new OllamaError("unavailable");
  }
  if (response.status === 404) throw new OllamaError("missing-model");
  if (!response.ok) throw new OllamaError("unavailable");

  // Bound the response before parsing, even if the configured service misbehaves.
  const reader = response.body?.getReader();
  if (!reader) throw new OllamaError("invalid-response");
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > 256_000) {
        await reader.cancel();
        throw new OllamaError("invalid-response");
      }
      chunks.push(value);
    }
  } catch (error) {
    if (error instanceof OllamaError) throw error;
    if (error instanceof Error && error.name === "TimeoutError") throw new OllamaError("timeout");
    throw new OllamaError("unavailable");
  } finally {
    reader.releaseLock();
  }
  try {
    const body = z.object({
      done: z.literal(true),
      done_reason: z.string().optional(),
      message: z.object({ role: z.literal("assistant"), content: z.string().trim().min(1) }),
    }).parse(JSON.parse(Buffer.concat(chunks).toString("utf8")));
    if (body.done_reason && body.done_reason !== "stop") throw new Error("Incomplete response");
    return body.message.content;
  } catch {
    throw new OllamaError("invalid-response");
  }
}
