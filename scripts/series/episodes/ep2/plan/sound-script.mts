/**
 * Writes the sound script (docs/series/episode-2-sound-script.md): what is
 * heard in every shot, with the film's times, from sounds.ts and the plan.
 *   npx tsx scripts/series/episodes/ep2/plan/sound-script.mts
 * Fails if a sound runs past its shot, a shot has nothing to hear and doesn't
 * say why, or music plays where the box knocks.
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { labelOf, numberOf } from "./shots";
import { AMBIENCE, LEVELS, MUSIC, SILENCE, SOUNDS, type Span } from "./sounds";
import { clock, theShot, timedShots } from "./timed";

const shots = timedShots();
const at = ({ from, to }: Span, shot: number) => from <= shot && shot <= to;
const wrong: string[] = [];
for (const { number, lasts, lines } of shots) {
  const sounds = SOUNDS[number] ?? [];
  for (const [what, from, to] of sounds)
    if (from >= to || to > lasts + 0.05)
      wrong.push(
        `Shot ${number}: "${what}" goes ${from} to ${to}, the shot lasts ${lasts.toFixed(1)}`,
      );
  if (!sounds.length && !lines.length && !(number in SILENCE))
    wrong.push(`Shot ${number}: nothing is heard, and nothing says why`);
}
const knock = numberOf("first-knock");
if (MUSIC.some((it) => at(it, knock)))
  wrong.push(`Shot ${knock}: music plays while the box knocks`);
if (wrong.length) throw new Error(wrong.join("\n"));

const starts = (number: number) => theShot(number, shots).at,
  ends = (number: number) => starts(number) + theShot(number, shots).lasts;
const rows = shots.map(({ number, at: start, lasts, lines, shows }) => {
  const time = (s: number) => clock(start + s);
  const cells = [
    labelOf(number),
    `${clock(start)}–${clock(start + lasts)}`,
    shows,
    lines.map((it) => `${time(it.from)} ${it.who}: ${it.text}`).join("<br>"),
    (SOUNDS[number] ?? [])
      .map(
        ([what, from, to, level]) =>
          `${time(from)}–${time(to)} ${what} (${typeof level === "number" ? `${level} dB` : level})`,
      )
      .join("<br>"),
    AMBIENCE.filter((it) => at(it, number))
      .map((it) => `${it.what} (${it.level})`)
      .join("<br>"),
    MUSIC.filter((it) => at(it, number))
      .map((it) => `${it.what} (${it.level})`)
      .join("<br>") || "none",
    SILENCE[number] ?? "",
  ];
  return `| ${cells.join(" | ")} |`;
});
const pieces = MUSIC.map(
  (it) =>
    `| ${clock(starts(it.from))}–${clock(ends(it.to))} | ${it.from}–${it.to} | ${it.what} | ${it.comes} | ${it.goes} |`,
);
const levels = Object.entries(LEVELS)
  .map(([name, db]) => `${name} ${db}`)
  .join(", ");
writeFileSync(
  fileURLToPath(
    new URL(
      "../../../../../docs/series/episode-2-sound-script.md",
      import.meta.url,
    ),
  ),
  `# Episode 2, "The Wrong Door": the sound script

Made by \`scripts/series/episodes/ep2/plan/sound-script.mts\` from \`sounds.ts\` and the plan; don't edit it here.

How loud, in dB against a voice: ${levels}. The whole is held to episode 1's level.
Music stops for every knock. Funny parts have cartoon sounds, frightening ones have none.
What turns to horror (from the spoon that points on) has one low held piece, and the dark has nothing at all.

## Music

| When | Shots | What | How it comes | How it goes |
| - | - | - | - | - |
${pieces.join("\n")}

## Shot by shot

| # | When | Shows | Says | Sounds | Behind | Music | Silence on purpose |
| - | - | - | - | - | - | - | - |
${rows.join("\n")}
`,
);
console.log(`${rows.length} shots, ${pieces.length} pieces of music`);
