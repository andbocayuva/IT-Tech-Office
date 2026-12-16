import { mountOffice } from "./scene/office.js";
import type { RoomDef } from "../../src/shared/layout.js";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const rooms: RoomDef[] = [
  { id: "infra", name: "Infraestrutura", locked: false },
  { id: "sec", name: "Segurança", locked: true },
  { id: "dev", name: "Desenvolvimento", locked: true },
  { id: "sup", name: "Suporte", locked: true },
];
let current = "";

async function boot() {
  const me = await fetch("/api/me");
  if (me.status === 401) {
    $("login").style.display = "flex";
    if (location.search.includes("denied")) $("denied").textContent = "Este e-mail não está autorizado.";
    return;
  }
  const user = await me.json();
  $("hud").textContent = `${user.name} · ${user.email} · `;
  const out = document.createElement("a"); out.href = "/auth/logout"; out.textContent = "sair"; out.style.color = "#9bc"; $("hud").appendChild(out);
  mountOffice($("office"), rooms, openPanel);
}

function openPanel(agentId: string) {
  current = agentId;
  $("panel").style.display = "flex";
  $("who").textContent = agentId;
  $("log").textContent = "";
}
$("close").onclick = () => ($("panel").style.display = "none");
$<HTMLFormElement>("f").onsubmit = async (e) => {
  e.preventDefault();
  const inp = $<HTMLInputElement>("msg");
  const text = inp.value.trim();
  if (!text) return;
  inp.value = "";
  $("log").textContent += `\nVocê: ${text}\n`;
  const r = await fetch(`/api/agents/${current}/chat`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ message: text }) });
  const j = await r.json();
  $("log").textContent += `${current}: ${j.reply ?? j.error}\n`;
};
boot();
