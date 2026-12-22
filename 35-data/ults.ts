import { readFileSync } from "node:fs";
import { CHARACTERS, ULT_SLOT } from "/home/user/element-arena/packages/shared/src/index.ts";
const d = JSON.parse(readFileSync(process.argv[2], "utf8"));
const seen = new Set(); const out: any = {}; let phase = "";
d.snaps.forEach((s: any, i: number) => {
  if (s.phase !== phase) { console.log((i / 30).toFixed(1), s.phase, "round", s.round); phase = s.phase; }
  for (const e of s.events ?? []) { if (seen.has(e.id)) continue; seen.add(e.id);
    const c = (d.snaps[0].players.map((p: any) => p.character) as string[]).find((c) => (CHARACTERS as any)[c].skills[ULT_SLOT].id === e.abilityId);
    if (c && e.kind === "cast") (out[c] ??= []).push((i / 30).toFixed(1));
    if (e.kind === "hazard") (out.hazard ??= []).push((i / 30).toFixed(1)); }
});
console.log(out, d.snaps[0].players.map((p: any) => [p.id, p.character, p.team]));
