// What each boss attack costs, from film.ts's counts, as a Markdown table:
//   npx tsx scripts/boss-skills/cost-table.ts <folder of *-cost.json>
// Areas are in screens. "Second" is the mean over the attack's heaviest one.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { FPS, type FrameCost, type Level } from "./raid-player";

type Costs = Record<string, FrameCost[]>;
type Measure = (frame: FrameCost) => number;

const LEVELS: Level[] = ["high", "medium", "low"];
/** Not attacks of their own: scenes recorded round them. */
const SCENES = new Set(["down", "sinks", "falls", "cleansed"]);

/** Every soft-edged or painted pixel the attack lays down, in screens. */
const cover: Measure = (f) => f.glow + f.smoke + f.pictures;

const peak = (frames: FrameCost[], of: Measure) => Math.max(...frames.map(of));

/** The mean of `of` over the second that has the most of it. */
function heaviestSecond(frames: FrameCost[], of: Measure): number {
  const span = Math.min(FPS, frames.length);
  let sum = 0,
    most = 0;
  frames.forEach((frame, i) => {
    sum += of(frame) - (i >= span ? of(frames[i - span]) : 0);
    if (i >= span - 1) most = Math.max(most, sum);
  });
  return most / span;
}

function readCosts(folder: string): Map<string, Partial<Record<Level, Costs>>> {
  const bosses = new Map<string, Partial<Record<Level, Costs>>>();
  for (const file of readdirSync(folder).sort()) {
    const [, boss, level] =
      /^(.+)-(high|medium|low)-cost\.json$/.exec(file) ?? [];
    if (!boss) continue;
    const costs = JSON.parse(readFileSync(join(folder, file), "utf8")) as Costs;
    bosses.set(boss, { ...bosses.get(boss), [level]: costs });
  }
  return bosses;
}

function row(boss: string, attack: string, level: Level, frames: FrameCost[]) {
  const n = (v: number) => v.toFixed(2);
  const cells = [
    boss,
    attack,
    level,
    n(peak(frames, (f) => f.glow)),
    n(peak(frames, (f) => f.smoke)),
    n(peak(frames, (f) => f.pictures)),
    `${n(peak(frames, cover))} / ${n(heaviestSecond(frames, cover))}`,
    peak(frames, (f) => f.particles),
    peak(frames, (f) => f.draws),
  ];
  return `| ${cells.join(" | ")} |`;
}

const folder = process.argv[2];
if (!folder) throw new Error("cost-table: which folder of *-cost.json files?");
console.log(
  "| Boss | Attack | Level | Glow | Smoke | Pictures | All: peak / second | Particles | Draw calls |\n" +
    "| --- | --- | --- | --: | --: | --: | --: | --: | --: |",
);
for (const [boss, levels] of readCosts(folder))
  for (const attack of Object.keys(levels.high ?? {}))
    if (!SCENES.has(attack))
      for (const level of LEVELS) {
        const frames = levels[level]?.[attack];
        if (frames?.length) console.log(row(boss, attack, level, frames));
      }
