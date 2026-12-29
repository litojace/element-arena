/**
 * Writes the shot list with its times (shots.md), worked out from the recorded
 * lines, and fails when a line is missing, said twice or out of order, or the
 * film is too long.
 *   npx tsx scripts/series/episodes/ep2/plan/print-plan.mts
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { labelOf, SHOTS } from "./shots";
import { clock, recorded, timedShots } from "./timed";

const LONGEST = 175;

const said = SHOTS.flatMap((shot) => shot.lines ?? []);
const wrong = recorded.findIndex(({ id }, i) => id !== said[i]);
if (wrong >= 0 || said.length !== recorded.length)
  throw new Error(
    `Line ${wrong + 1}: the script has "${recorded[wrong]?.id}", the shots "${said[wrong]}" (${said.length} of ${recorded.length} lines)`,
  );

const shots = timedShots();
const parts = shots
  .filter(({ part }, i) => part !== shots[i - 1]?.part)
  .map(({ part, at }) => `${part} ${clock(at)}`);
const rows = shots.map(
  ({ number, at, lasts, from, shows, about, lines }) =>
    `| ${labelOf(number)} | ${clock(at)} | ${lasts.toFixed(1)} | ${from} | ${shows} | ${about} | ${lines.map((it) => `${it.who}: ${it.text}`).join(" / ")} |`,
);
const all = shots.reduce((sum, it) => sum + it.lasts, 0),
  speech = recorded.reduce((sum, it) => sum + it.seconds, 0);
const total = `${SHOTS.length} shots, ${clock(all)} in all: ${speech.toFixed(1)} s of speech and ${(all - speech).toFixed(1)} s without words. Longest allowed ${clock(LONGEST)}.`;
writeFileSync(
  fileURLToPath(new URL("shots.md", import.meta.url)),
  `# Episode 2: the shots\n\nMade by \`print-plan.mts\` from \`shots.ts\` and the recorded lines; don't edit it here.\n\n${total}\n\nParts: ${parts.join(" · ")}\n\n"About" is what one sees first, whole and above y 1248: apps write over what is below.\n\n| # | At | Lasts | Camera | Shows | About | Says |\n| - | - | - | - | - | - | - |\n${rows.join("\n")}\n`,
);
console.log(total, `\n${parts.join("\n")}`);
if (all > LONGEST) throw new Error(`${(all - LONGEST).toFixed(1)} s too long`);
