/**
 * Writes the shot list with its times (shots.md), worked out from the recorded
 * lines, and fails when a line is missing, said twice or out of order, or the
 * film is too long.
 *   npx tsx scripts/series/episodes/ep3/plan/print-plan.mts
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { timedShots } from "./timing";

const LONGEST = 170.9;
const clock = (s: number) => {
  const tenths = Math.round(s * 10);
  return `${Math.floor(tenths / 600)}:${((tenths % 600) / 10).toFixed(1).padStart(4, "0")}`;
};
const shots = timedShots();
const sections: string[] = [];
let part = "";
for (const it of shots) {
  if (it.part !== part) {
    part = it.part;
    sections.push(
      `\n## ${clock(it.starts)} · ${part}\n\n| # | From–to | Place and camera | What happens | Who is where | Subject | Light | Sound | Says | Puppet |\n| - | - | - | - | - | - | - | - | - | - |`,
    );
  }
  const place =
    it.from === "card"
      ? it.scenery
        ? "scenery"
        : "card"
      : `${it.from}, x ${it.at}, ${it.wide} wide`;
  const says = it.says.map(({ who, text }) => `**${who}:** ${text}`);
  sections.push(
    `| ${it.number} | ${clock(it.starts)}–${clock(it.ends)} | ${place} | ${it.shows} | ${it.frame} | ${it.subject} | ${it.light} | ${it.sound} | ${says.join("<br>")} | ${it.pose ?? ""} |`,
  );
}
const ends = shots.at(-1)!.ends;
const speech = shots
  .flatMap((it) => it.says)
  .reduce((sum, it) => sum + it.seconds, 0);
const poses = new Map<string, string[]>();
for (const { pose, number } of shots)
  if (pose) poses.set(pose, [...(poses.get(pose) ?? []), number]);
const total = `${shots.length} shots, ${clock(ends)} in all: ${speech.toFixed(1)} s of speech and ${(ends - speech).toFixed(1)} s without words. Longest allowed ${clock(LONGEST)}.`;
writeFileSync(
  fileURLToPath(new URL("shots.md", import.meta.url)),
  `# Episode 3, "Stuck on You": the shots

Made by \`print-plan.mts\` from \`shots.ts\` and the recorded lines; don't edit it here.

${total}

Places are those of \`../roof-map.ts\` (map: [map.png](map.png)): x along the roof, one unit a champion's height. Cameras: **facing** looks at the parapet, **along** from past the right end down the roof to the elevator, **close** is facing, near.

**For the Blender puppet first** (${poses.size} poses): ${[...poses].map(([pose, at]) => `${pose} (shot ${at.join(", ")})`).join(" · ")}
${sections.join("\n")}
`,
);
console.log(total);
if (ends > LONGEST)
  throw new Error(`The film is ${(ends - LONGEST).toFixed(1)} s too long`);
