import Anthropic from "@anthropic-ai/sdk";
import type { AgentDef } from "./loader.js";

export const MODEL_IDS = { opus: "claude-opus-5-5", haiku: "claude-haiku-5-5" } as const;
export interface ChatMsg { role: "user" | "assistant"; content: string }
export interface RunDeps { client: Pick<Anthropic, "messages"> }

export function makeClient(apiKey?: string): RunDeps["client"] {
  return new Anthropic({ apiKey: apiKey || "unset" });
}

export async function runAgent(def: AgentDef, messages: ChatMsg[], deps: RunDeps): Promise<string> {
  const res = await deps.client.messages.create({
    model: MODEL_IDS[def.model],
    max_tokens: 2048,
    system: def.prompt,
    messages,
  });
  return res.content.map((b: any) => (b.type === "text" ? b.text : "")).join("");
}
