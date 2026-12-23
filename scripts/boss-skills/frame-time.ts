// How long an attack's frames take, with today's drawing and with the new one,
// in turn on the same recorded fight.
//   npx tsx scripts/boss-skills/frame-time.ts <recording.json> <skill> [level]
// The numbers are this machine's: only the two of a pair can be compared, and
// only with nothing else running.
import { readFileSync } from "node:fs";
import { FPS, RaidPlayer, type Level, type Recording } from "./raid-player";

const SIZE = { width: 844, height: 390, scale: 1 };
/** Each frame's time is its best of so many: the rest is the machine's own. */
const PASSES = 4;

const [file, skill, level = "low"] = process.argv.slice(2);
if (!file || !skill)
  throw Error("frame-time.ts <recording.json> <skill> [level]");
const recording = JSON.parse(readFileSync(file, "utf8")) as Recording,
  part = recording.skills.find((s) => s.id === skill);
if (!part) throw Error(`${file} has no "${skill}"`);
const from = Math.round(part.from * FPS),
  to = Math.min(recording.snaps.length, Math.round(part.to * FPS));

async function played(redrawn: boolean) {
  const ms: number[] = [];
  await RaidPlayer.open(
    recording,
    level as Level,
    SIZE,
    false,
    redrawn,
    async (raid) => {
      await raid.settle(from);
      for (let frame = from; frame < to; frame++)
        ms.push((await raid.step(frame)).ms);
    },
  );
  return ms;
}
const best = { today: [] as number[], new: [] as number[] };
for (let pass = 0; pass < PASSES; pass++)
  for (const who of ["today", "new"] as const)
    (await played(who === "new")).forEach((ms, i) => {
      best[who][i] = Math.min(best[who][i] ?? Infinity, ms);
    });
const mean = (all: number[]) => all.reduce((a, b) => a + b, 0) / all.length,
  /** On average, and over its heaviest second (ms a frame). */
  said = (all: number[]) => {
    const second = Math.min(FPS, all.length),
      heaviest = Math.max(
        ...Array.from({ length: all.length - second + 1 }, (_, i) =>
          mean(all.slice(i, i + second)),
        ),
      );
    return `${mean(all).toFixed(1)} (${heaviest.toFixed(1)})`;
  };
console.log(
  `${skill} at ${level}, ms a frame (heaviest second): today ${said(best.today)}, new ${said(best.new)}`,
);
