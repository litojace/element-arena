// Films a recorded raid's attacks in the running client and writes what each
// cost: stills of the telling moments, or every frame.
//   npx tsx scripts/boss-skills/film.ts <recording.json> <outDir> [skills|all]
//     [--level=high|medium|low|reduced] [--size=844x390x1] [--shots=moments|all|none|<frames: 40,52>]
//     [--new]   the attacks drawn anew (boss-skills/switch.ts)
// With no shots nothing is drawn, only counted: fast, but no frame times.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { tellingFrames } from "./moments";
import {
  FPS,
  RaidPlayer,
  type FrameCost,
  type Level,
  type Recording,
} from "./raid-player";

const words = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const option = (name: string, otherwise: string) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=")[1] ??
  otherwise;
const [file, out, asked = "all"] = words;
const level = option("level", "high") as Level;
const [width, height, scale] = option("size", "844x390x1")
  .split("x")
  .map(Number);
const shots = option("shots", "moments");
const redrawn = process.argv.includes("--new");
const recording = JSON.parse(readFileSync(file, "utf8")) as Recording;
const name = basename(file, ".json");
const skills = recording.skills.filter(
  (s) => asked === "all" || asked.split(",").includes(s.id),
);
if (!skills.length)
  throw Error(
    `${file} has no "${asked}": one of ${recording.skills.map((s) => s.id).join(", ")}`,
  );
mkdirSync(out, { recursive: true });
const costs: Record<string, FrameCost[]> = {};

await RaidPlayer.open(
  recording,
  level,
  { width, height, scale },
  shots === "none",
  redrawn,
  async (raid) => {
    for (const skill of skills) {
      const first = Math.round(skill.from * FPS),
        last = Math.round(skill.to * FPS),
        telling = /^\d/.test(shots)
          ? shots.split(",").map(Number)
          : tellingFrames(recording, skill),
        // Frames nobody asked to see are counted, not drawn: many times faster.
        shown = (f: number) =>
          shots === "all" ||
          telling.includes(/^\d/.test(shots) ? f - first : f);
      await raid.settle(first);
      const cost: FrameCost[] = (costs[skill.id] = []);
      for (let f = first; f < last; f++) {
        if (shots !== "none") await raid.onlyCount(!shown(f));
        cost.push(await raid.step(f));
        if (!shown(f) || shots === "none") continue;
        if (shots !== "moments")
          await raid.shot(
            `${out}/${name}-${skill.id}-${String(f - first).padStart(4, "0")}.png`,
          );
        else
          await raid.shot(
            `${out}/${name}-${skill.id}-${telling.indexOf(f)}.png`,
          );
      }
    }
    const held = await raid.level();
    if (held !== level.replace("reduced", "high"))
      throw Error(`${name} was drawn at ${held}, not ${level}`);
  },
);
writeFileSync(`${out}/${name}-${level}-cost.json`, JSON.stringify(costs));
console.log(`${name} at ${level}: ${Object.keys(costs).join(", ")}`);
