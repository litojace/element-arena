// A round of notes on designs already seen: each champion before and after,
// in three views, large and at battle size. "Before" is another checkout of
// this branch (git worktree add <dir> <commit>).
//   npx tsx scripts/champion-redesign/before-after.ts <out.png> <before dir> <id>...
import { resolve } from "node:path";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import type { Redesign } from "../../apps/client/src/champion-redesign/registry";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { picture, saveSheet } from "./sheet";

const [, , out, before, ...ids] = process.argv;
const { POLISHED: OLD } = (await import(
  resolve(before, "apps/client/src/champion-redesign/plush/index.ts")
)) as { POLISHED: Partial<Record<CharacterId, Redesign>> };
const VIEW = "-6 -26 212 222";
const DIRS = ["down", "left", "up"] as const;
/** Large, and a fighter's size on a phone in landscape. */
const SIZES = [330, 84] as const;
const row = (label: string, id: CharacterId, design: Redesign) =>
  `<h3>${label}</h3><div class="row">${SIZES.map(
    (width) =>
      `<div class="s${width}">${DIRS.map((dir) => `<figure style="width:${width}px">${picture(id, design, { dir, viewBox: VIEW })}</figure>`).join("")}</div>`,
  ).join("")}</div>`;
await saveSheet(
  out,
  `<h1>Champions 2.0: notes on the drawings</h1><p>Before and after, drawn by the game's own renderer.</p><div class="grid">${(
    ids as CharacterId[]
  )
    .map(
      (id) =>
        `<section><h2>${CHARACTERS[id].name}</h2>${row("Before", id, OLD[id]!)}${row("After", id, POLISHED[id]!)}</section>`,
    )
    .join("")}</div>`,
  `.grid{display:grid;grid-template-columns:repeat(2,max-content);gap:12px 36px}h3{font:600 20px/1.3 Archivo;margin:8px 0 4px}.row{gap:6px;margin:0}.s330{display:flex;gap:4px}.s84{display:flex;flex-direction:column;gap:4px;justify-content:center}`,
);
