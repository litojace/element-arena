// What makes the Flame Ring Lumiwick's great one, on High and Medium: it draws
// embers in before it goes, a crown of fire leaps up under it, and the wreath
// lights the floor and lets embers up behind it as it runs.
import { EMBERWING as E } from "../../../../../packages/shared/src/raid";
import { clamp, easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { thrownRound } from "../kit/thrown";
import { flamesTogether } from "../../fire/burning";
import { placesRound } from "../../fire/ring";
import { drawScraps, FOOT } from "./lantern";
import { LANTERN, LANTERN_FIRE } from "./palette";

interface Round {
  x: number;
  y: number;
  radius: number;
}
/** How many embers go in, and come up behind it. */
const IN = 14,
  BEHIND = 34;
/** How long an ember behind it is seen (s), and how high it gets (px). */
const EMBER = 0.8,
  RISES = 95;
/** The crown: its flames, how tall, and how long it stands (s). */
const CROWN = 10,
  TALL = 3,
  STANDS = 0.5;
export const CROWN_LIFE = 1.1;

/** Half as wide as a drop of hot wax is painted (px): an ember is a small one. */
const BEAD = 7;
/** One glowing crumb `up` px over (x, y). */
function ember(
  stage: Stage,
  x: number,
  y: number,
  up: number,
  size: number,
  alpha: number,
) {
  if (alpha < 0.02 || !stage.sees(x, y - up, 10)) return;
  stage.put("bead-0", x, y, up, {
    scale: (size + 1.8) / BEAD,
    alpha,
    // Fire, not wax: warmer than the drop it is painted as.
    tint: LANTERN.paper[3],
    clear: true,
  });
}
/** It draws breath: embers run in along the floor, and its foot grows bright. */
export function drawBreath(stage: Stage, x: number, y: number, k: number) {
  for (let i = 0; i < IN; i++) {
    const goes = clamp((k - 0.3 - 0.4 * hash(i * 3)) / 0.3),
      a = (i / IN) * TAU + 1.4 * goes,
      r = mix(210, 26, goes ** 2);
    ember(
      stage,
      x + Math.cos(a) * r,
      y + Math.sin(a) * r * 0.8,
      6 + 26 * goes,
      2.4 + 1.6 * hash(i),
      smooth(goes * 5) * smooth((1 - goes) * 5),
    );
  }
  const bright = smooth((k - 0.45) / 0.55);
  stage.glow(
    x,
    y + FOOT,
    60 + 70 * bright,
    LANTERN.flame[1],
    0.5 * bright,
    true,
  );
}
/** It breathes out: a crown of tall flames, thrown open. */
export function drawCrown(
  stage: Stage,
  { x, y, id }: { x: number; y: number; id: number },
  age: number,
) {
  const high =
      smooth(age / 0.08) * (1 - smooth((age - 0.16) / (STANDS - 0.16))),
    r = 46 + 95 * easeOut(age / STANDS);
  if (high > 0.02) {
    flamesTogether(
      stage.fx,
      Array.from({ length: CROWN }, (_, i) => {
        const a = ((i + 0.4 * hash(id + i)) / CROWN) * TAU,
          foot = y + FOOT + Math.sin(a) * r * 0.7;
        return {
          x: x + Math.cos(a) * r,
          y: foot,
          wide: 120 * (0.8 + 0.4 * hash(id + i * 7)),
          tall: 58 * TALL * (0.55 + 0.5 * hash(id + i * 3)) * high,
          seed: id + i,
          time: stage.sway * 1000,
          tones: LANTERN_FIRE,
          turn: Math.cos(a) * 0.3,
          alpha: smooth(high / 0.4),
          depth: stage.depthOf(foot),
        };
      }).sort((p, q) => p.y - q.y),
      stage.fx.standDepth(32) - stage.fx.standDepth(0),
    );
    stage.glow(x, y + FOOT, 165, LANTERN.flame[1], 0.78 * high, true);
  }
  drawScraps(
    stage,
    thrownRound(x, y + FOOT, 40, 14, [150, 380], [140, 330], id),
    age,
    CROWN_LIFE,
    20,
  );
}
/**
 * How far its fire has spread, 0 to 1: the wider the ring, the lower its
 * flames and the smaller their light, so it covers no more of the screen.
 */
export const spreadOf = (radius: number) => smooth((radius - 170) / 230);
/** How far apart its lights lie on the floor, at least (px). */
const LIT = 130;
/** The light of its flames on the floor. */
export function lightWreath(
  stage: Stage,
  { x, y, radius }: Round,
  high: number,
  spread: number,
) {
  const r = mix(66, 42, spread);
  for (const { a, grown } of placesRound(radius, LIT).spots) {
    const at = { x: x + Math.cos(a) * radius, y: y + Math.sin(a) * radius };
    if (stage.sees(at.x, at.y, r))
      stage.glow(at.x, at.y, r, LANTERN.flame[1], 0.42 * grown * high, true);
  }
}
/** Embers let up where it ran, each staying where it was dropped. */
export function drawWake(stage: Stage, { x, y, radius }: Round) {
  for (let i = 0; i < BEHIND; i++) {
    const at = stage.time / EMBER + hash(i * 5),
      k = at % 1,
      a = hash(i * 11 + Math.floor(at) * 37) * TAU,
      r = radius - E.ring.speed * EMBER * k;
    if (r < 24) continue;
    ember(
      stage,
      x + Math.cos(a) * r + Math.sin(k * 7 + i) * 6,
      y + Math.sin(a) * r,
      10 + RISES * k,
      (3.6 - 1.8 * k) * (0.7 + 0.5 * hash(i)),
      smooth(k * 8) * (1 - smooth((k - 0.45) / 0.55)),
    );
  }
}
