/**
 * Writes the shot list with its times (shots.md), worked out from the recorded
 * lines, and fails when a line is missing, said twice or out of order, or the
 * film is too long.
 *   npx tsx scripts/series/episodes/ep2/plan/print-plan.mts
 */
import { readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import { SHOTS } from "./shots";

const LONGEST = 175;
const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));
const order = JSON.parse(
  readFileSync(
    here(
      "../../../../../docs/art/story-voices/film-elevenlabs/episode-2/order-final.json",
    ),
    "utf8",
  ),
) as { file: string; who: string; text: string; seconds: number }[];
const recorded = order.map((it) => ({ ...it, id: basename(it.file, ".mp3") }));

const said = SHOTS.flatMap((shot) => shot.lines ?? []);
const wrong = recorded.findIndex(({ id }, i) => id !== said[i]);
if (wrong >= 0 || said.length !== recorded.length)
  throw new Error(
    `Line ${wrong + 1}: the script has "${recorded[wrong]?.id}", the shots "${said[wrong]}" (${said.length} of ${recorded.length} lines)`,
  );

const clock = (s: number) =>
  `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
let at = 0,
  part = "";
const rows: string[] = [];
const parts: string[] = [];
for (const [i, shot] of SHOTS.entries()) {
  const lines = (shot.lines ?? []).map((id) =>
    recorded.find((it) => it.id === id)!,
  );
  const lasts = shot.quiet + lines.reduce((sum, it) => sum + it.seconds, 0);
  if (shot.part !== part) {
    parts.push(`${shot.part} ${clock(at)}`);
    part = shot.part;
  }
  rows.push(
    `| ${i + 1} | ${clock(at)} | ${lasts.toFixed(1)} | ${shot.from} | ${shot.shows} | ${lines.map((it) => `${it.who}: ${it.text}`).join(" / ")} |`,
  );
  at += lasts;
}
const speech = recorded.reduce((sum, it) => sum + it.seconds, 0);
const total = `${SHOTS.length} shots, ${clock(at)} in all: ${speech.toFixed(1)} s of speech and ${(at - speech).toFixed(1)} s without words. Longest allowed ${clock(LONGEST)}.`;
writeFileSync(
  here("shots.md"),
  `# Episode 2: the shots\n\nMade by \`print-plan.mts\` from \`shots.ts\` and the recorded lines; don't edit it here.\n\n${total}\n\nParts: ${parts.join(" · ")}\n\n| # | At | Lasts | Camera | Shows | Says |\n| - | - | - | - | - | - |\n${rows.join("\n")}\n`,
);
console.log(total, `\n${parts.join("\n")}`);
if (at > LONGEST) throw new Error(`${(at - LONGEST).toFixed(1)} s too long`);
