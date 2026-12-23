// How long an attack's frames take, with today's drawing and with the new one,
// by turns in one page: from one page to the next the machine's own time
// differs by more than most attacks do.
//   npx tsx scripts/boss-skills/frame-time.ts <recording.json> <skill> [level] [from-to] [--turns=2]
// `from-to` times only those seconds of the recording; the ones before are
// played once, so what they leave behind is there.
// More turns, less noise: with 2, its slowest frames differ by some 8 % from
// one run to the next.
// The numbers are this machine's: only the two of a pair can be compared, and
// only with nothing else running.
import { readFileSync } from "node:fs";
import { FPS, RaidPlayer, type Level, type Recording } from "./raid-player";

const SIZE = { width: 844, height: 390, scale: 1 };
/** Each frame is drawn so many times each way; its middle time counts. */
const TURNS = Number(
    process.argv.find((a) => a.startsWith("--turns="))?.split("=")[1] ?? 2,
  ),
  TIMES = 4;
/** One frame in so many is timed; those between are only played. */
const EVERY = 3;

const [file, skill, level = "low", seconds] = process.argv
  .slice(2)
  .filter((a) => !a.startsWith("--"));
if (!file || !skill)
  throw Error("frame-time.ts <recording.json> <skill> [level] [from-to]");
const recording = JSON.parse(readFileSync(file, "utf8")) as Recording,
  part = recording.skills.find((s) => s.id === skill);
if (!part) throw Error(`${file} has no "${skill}"`);
const from = Math.round(part.from * FPS),
  to = Math.min(recording.snaps.length, Math.round(part.to * FPS)),
  [timedFrom, timedTo] = seconds
    ? seconds.split("-").map((s) => Math.round(+s * FPS))
    : [from, to];
if (!(timedFrom >= from && timedTo <= to && timedFrom < timedTo))
  throw Error(
    `${seconds}: not seconds of "${skill}" (${part.from}-${part.to})`,
  );

const middle = (all: number[]) =>
  [...all].sort((a, b) => a - b)[all.length >> 1];
const today: number[] = [],
  drawnAnew: number[] = [];
await RaidPlayer.open(
  recording,
  level as Level,
  SIZE,
  false,
  true,
  async (raid) => {
    await raid.settle(from);
    for (let frame = from; frame < timedFrom; frame++) await raid.time(frame);
    for (let frame = timedFrom; frame < timedTo; frame++) {
      if ((frame - timedFrom) % EVERY) {
        await raid.time(frame);
        continue;
      }
      const taken: [number[], number[]] = [[], []];
      for (let turn = 0; turn < TURNS; turn++)
        for (const anew of [0, 1]) {
          await raid.redraw(anew === 1);
          // The first frame after a switch puts everything up again, which no
          // fight does: it is drawn and not counted.
          await raid.time(frame);
          for (let i = 0; i < TIMES; i++)
            taken[anew].push(await raid.time(frame));
        }
      today.push(middle(taken[0]));
      drawnAnew.push(middle(taken[1]));
    }
  },
);
/** How long a frame takes that only one in twenty is slower than. */
const slow = (all: number[]) =>
  [...all].sort((a, b) => a - b)[Math.floor(all.length * 0.95)];
/** The new one beside today's: its median, and where its slowest 5% begin. */
const beside = (name: string, of: (all: number[]) => number) => {
  const [before, after] = [of(today), of(drawnAnew)];
  return `${name} ${before.toFixed(1)} -> ${after.toFixed(1)} (${((after / before - 1) * 100).toFixed(1)}%)`;
};
const mean = (all: number[]) => all.reduce((a, b) => a + b, 0) / all.length,
  /** On average, and over its heaviest second (ms a frame). */
  said = (all: number[]) => {
    const second = Math.min(FPS / EVERY, all.length),
      heaviest = Math.max(
        ...Array.from({ length: all.length - second + 1 }, (_, i) =>
          mean(all.slice(i, i + second)),
        ),
      );
    return `${mean(all).toFixed(1)} (${heaviest.toFixed(1)})`;
  };
console.log(
  `${skill} at ${level}, ms a frame (heaviest second): today ${said(today)}, new ${said(drawnAnew)}`,
);
console.log(
  `  ${beside("median", middle)}, ${beside("slowest 5%", slow)}, ${today.length} frames timed`,
);
const HALF = FPS / 2 / EVERY;
/** Where the time goes: each half second's own mean. */
const halves = (all: number[]) =>
  Array.from({ length: Math.ceil(all.length / HALF) }, (_, i) =>
    mean(all.slice(i * HALF, (i + 1) * HALF)).toFixed(1),
  ).join(" ");
console.log(`  by half seconds: today ${halves(today)}`);
console.log(`                     new ${halves(drawnAnew)}`);
