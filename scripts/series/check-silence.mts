/**
 * Looks for a hole in the sound, and for the one silence that is meant:
 *   npx tsx scripts/series/check-silence.mts <work folder>
 * While the picture moves something is always heard, however faint: sound that
 * stops altogether is taken for a fault of the phone. Only right before a
 * knock may the birds leave nothing: that is the breath it is held for. When the picture freezes
 * there is nothing at all, until the breath before the first word. Fails if
 * either is not so.
 */
import { join } from "node:path";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { EYE } from "./episodes/ep1/the-eye";
import { windows } from "./sound/heard";
import { readWav } from "./sound/wav";

const [work] = process.argv.slice(2);
if (!work) throw new Error("Say the folder render-sound.mts wrote to");
/** Fainter than the first is nothing heard, and a hole if it lasts (a short
 *  one is a breath, at a cut); louder than the second is no silence. */
const HOLE_DB = -72,
  NOTHING_DB = -84;
const LASTS_S = 0.5;
/** A window that lies half on either side of the freeze tells nothing. */
const EDGE_S = 0.1;

const last = EPISODE_1.parts.find((it) => it.scene.name === "ep1-the-eye")!;
const freeze = last.start - last.from + EYE.freeze;
const { music, sounds } = EPISODE_1.script;
const starts = [...music.map((it) => it.from), ...sounds.map((it) => it.at)],
  next = Math.min(...starts.filter((at) => at > freeze));

const sound = readWav(join(work, "raw.wav"));
const moving = windows(sound, 0, freeze - EDGE_S),
  frozen = windows(sound, freeze + EDGE_S, next - EDGE_S);
/** Stretches of windows with nothing in them, one after the other. */
const holes: { from: number; to: number }[] = [];
for (const { t } of moving.filter(({ db }) => db < HOLE_DB)) {
  const open = holes.at(-1);
  if (open && t - open.to < 0.05) open.to = t + 0.1;
  else holes.push({ from: t, to: t + 0.1 });
}
const knocks = sounds.filter((it) => it.kind.endsWith("-knock"));
const beforeKnock = (to: number) =>
  knocks.some(({ at }) => Math.abs(at - to) < 2 * EDGE_S);
const wrong = holes.filter(
    ({ from, to }) => to - from > LASTS_S && !beforeKnock(to),
  ),
  noises = frozen.filter(({ db }) => db > NOTHING_DB);
for (const { from, to } of wrong)
  console.log(
    `BROKEN ${from.toFixed(1)} s: nothing for ${(to - from).toFixed(1)} s`,
  );
for (const { t, db } of noises)
  console.log(`BROKEN ${t.toFixed(1)} s: not silent, ${db.toFixed(0)} dB`);
console.log(
  `${wrong.length} holes until the freeze at ${freeze.toFixed(1)} s (and ${holes.length - wrong.length} short breaths); silent from there to ${next.toFixed(1)} s but for ${noises.length} of ${frozen.length} windows`,
);
process.exit(wrong.length || noises.length || !frozen.length ? 1 : 0);
