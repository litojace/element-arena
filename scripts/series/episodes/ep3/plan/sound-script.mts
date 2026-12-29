/**
 * Writes the sound script (docs/series/episode-3-sound-script.md): what is
 * heard in every shot, with the film's times, from cut.ts and sounds.ts.
 *   npx tsx scripts/series/episodes/ep3/plan/sound-script.mts
 * Fails if a sound starts after its shot is over, or a shot has nothing to
 * hear and doesn't say why.
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { linesIn } from "../film/lines";
import { CUT_SHOTS, cutShot, FILM_SECONDS } from "./cut";
import {
  BEHIND,
  LEVELS,
  MUSIC,
  SILENCE,
  SOUNDS,
  type Level,
  type Moment,
} from "./sounds";

const clock = (s: number) =>
  `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
const timeOf = ([shot, seconds]: Moment) => cutShot(shot).at + seconds;
const said = (level: Level) =>
  typeof level === "number" ? `${level} dB` : level;
const wrong: string[] = [];
const rows = CUT_SHOTS.map((shot) => {
  const { name, at, lasts } = shot,
    ends = at + lasts,
    sounds = SOUNDS[name] ?? [],
    lines = linesIn(shot);
  for (const it of sounds)
    if (it.at >= lasts)
      wrong.push(`shot ${name}: "${it.kind}" at ${it.at}, it lasts ${lasts}`);
  if (!sounds.length && !lines.length && !(name in SILENCE))
    wrong.push(`shot ${name}: nothing is heard, and nothing says why`);
  const cells = [
    name,
    `${clock(at)}–${clock(ends)}`,
    lines
      .map((it) => `${clock(at + it.at)} ${it.who}: ${it.text}`)
      .join("<br>"),
    sounds
      .map((it) => `${clock(at + it.at)} ${it.kind} (${said(it.level)})`)
      .join("<br>"),
    BEHIND.filter(
      (it) =>
        cutShot(it.from).at < ends - 0.01 &&
        cutShot(it.to).at + cutShot(it.to).lasts > at + 0.01,
    )
      .map((it) => `${it.kind} (${said(it.level)})`)
      .join("<br>"),
    SILENCE[name] ?? "",
  ];
  return `| ${cells.join(" | ")} |`;
});
if (wrong.length) throw new Error(wrong.join("\n"));
const music = MUSIC.map(
  ({ piece, starts, ends, level, ringsOut }) =>
    `| ${clock(timeOf(starts))}–${clock(timeOf(ends))} | ${starts[0]}–${ends[0]} | ${piece} | ${said(level)} | ${ringsOut ? "rings out" : "cut off"} |`,
);
const levels = Object.entries(LEVELS)
  .map(([name, db]) => `${name} ${db}`)
  .join(", ");
writeFileSync(
  fileURLToPath(
    new URL(
      "../../../../../docs/series/episode-3-sound-script.md",
      import.meta.url,
    ),
  ),
  `# Episode 3, "Stuck on You": the sound script

Made by \`scripts/series/episodes/ep3/plan/sound-script.mts\` from \`cut.ts\` and \`sounds.ts\`; don't edit it here.

The film lasts ${clock(FILM_SECONDS)}. How loud, in dB against a voice: ${levels}.
The three words at the end have the series' own hits, and the tune's last note.

## Music

| When | Shots | Piece | Level | Its end |
| - | - | - | - | - |
${music.join("\n")}

## Shot by shot

| # | When | Says | Sounds | Behind | Silence on purpose |
| - | - | - | - | - | - |
${rows.join("\n")}
`,
);
console.log(`${rows.length} shots, ${music.length} pieces of music`);
