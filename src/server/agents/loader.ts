import fs from "node:fs";
import path from "node:path";

export type ModelAlias = "opus" | "haiku";
export interface AgentDef { id: string; name: string; model: ModelAlias; skills: string[]; delegates?: string[]; prompt: string }

export function loadAgents(dir: string): AgentDef[] {
  return fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => {
    const meta = JSON.parse(fs.readFileSync(path.join(dir, d.name, "agent.json"), "utf8"));
    if (meta.model !== "opus" && meta.model !== "haiku") throw new Error(`modelo inválido em ${d.name}: ${meta.model}`);
    const prompt = fs.readFileSync(path.join(dir, d.name, "prompt.md"), "utf8");
    return { ...meta, prompt } as AgentDef;
  });
}
