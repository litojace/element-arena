// Heat Mark: a seal of red wax stamped under a raider, with a candle at its
// edge that burns down as the time runs out. Then the candle's wax floods all
// of its circle round the stamped seal, and flames stand up along the rim. The
// flood is amber, never the seal's red: red wax run out would look like blood.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import type { BossCast } from "../../boss-performance";
import { digit } from "../../lumiwick-attack-fx";
import { clearsAt, leftOf } from "../kit/aftermath";
import type { Landing } from "../kit/landings";
import { blend, clamp, easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import { LEFT_BEHIND, type Stage } from "../kit/stage";
import { type Throw, thrownRound } from "../kit/thrown";
import { bow } from "../kit/round";
import { drawBand } from "../kit/band";
import { drawBeads, drawFlame } from "./lantern";
import { lanternRing } from "./lantern-fire";
import { LANTERN } from "./palette";

export const SEAL_LIFE = 1.5;
/** How long it takes to come down (s). */
const STAMPS = 0.16;
/** How big the seal is: on its way down, stamped, softened, and struck. */
const SEAL = {
  falls: { full: 1.7, low: 1.3 },
  stamped: { full: 1.12, low: 1.06 },
  struck: { full: 1.2, low: 1.12 },
};
/** It softens and spreads by this much before it goes. */
const SPREADS = { full: 0.1, low: 0.05 };
/** The fire along the rim: how far apart its flames rise, and how tall. They
 * stand on burning wax as gold as they are: that is their bed. */
const RIM = { full: { apart: 54, tall: 50 }, low: { apart: 90, tall: 46 } };
/** Drops of wax it throws up. */
const DROPS = { full: 6, low: 0 };
/** The candle's top as painted, tall and burnt down (px). */
const CANDLE = { tall: 68, burnt: 12 };

export function sealWarning(stage: Stage, w: RaidWarning) {
  const k = stage.progress(w),
    start = w.startedAt ?? w.at - 3,
    since = stage.time - start,
    down = smooth(since / STAMPS),
    // It softens and spreads a little before it goes.
    soft = smooth((k - 0.85) / 0.15),
    size = stage.low ? "low" : "full",
    stamped = SEAL.stamped[size],
    high = stage.calm ? stamped : SEAL.falls[size];
  stage.put("seal-0", w.x, w.y, 0, {
    scale: mix(high, stamped, down) * (1 + SPREADS[size] * soft),
    alpha: down,
    turn: hash(w.id) - 0.5,
    depth: LEFT_BEHIND,
  });
  // The candle, on the far edge where it hides nobody.
  const x = w.x,
    y = w.y - w.radius,
    grows = smooth((since - STAMPS) / 0.2),
    burnt = clamp(k) * 4,
    frame = Math.min(4, Math.round(burnt)),
    top = mix(CANDLE.tall, CANDLE.burnt, frame / 4) * 0.8 * grows;
  stage.put(`candle-${frame}`, x, y, 0, {
    scale: 0.8,
    tall: grows,
    alpha: grows,
  });
  drawFlame(stage, x, y + 0.5, top - 3, {
    size: (0.7 + 0.35 * soft) * smooth((since - 0.3) / 0.15),
    seed: w.id,
  });
  const left = Math.ceil(w.at - stage.time - 1e-3);
  if (left > 0 && left <= 3 && grows > 0.5)
    stage.fx.essential(() => digit(stage.fx.g, left, x + 36, y - 24, 28, 1));
}
/** Where light lies on it: how far out (of its radius), from and to (turns). */
const SHINES = [
  [0.92, 0.52, 0.72],
  [0.92, 0.75, 0.79],
];
/** Its dark edge and its round lip (px), and where the seal hides it (of R). */
const EDGE = 5,
  LIP = 7,
  UNDER_SEAL = 0.3;
/** Wax that has set: dull and cold. */
const COLD = 0x5d5149;
/**
 * The candle's wax over all of the circle, `set` from hot (0) to dull (1).
 * It hurts once: wax that still burns in it lies on top.
 */
function drawMelted(stage: Stage, c: BossCast, set: number, left: number) {
  const g = stage.fx.ground,
    { x, y, radius: R } = c,
    [deep, body, bright, light] = LANTERN.melt,
    cool = (color: number) => blend(color, COLD, set * 0.85);
  // Three rings side by side, each a hair over the next: what a frame of it
  // takes is the floor it covers, so nothing is painted twice, nor under the
  // seal. Low has no lip.
  const lip = stage.low ? 0 : LIP,
    ring = (from: number, to: number, color: number) =>
      drawBand(stage, x, y, (from + to) / 2, to - from, cool(color), left, g);
  ring(R * UNDER_SEAL, R - EDGE - lip + 0.6, body);
  if (lip) ring(R - EDGE - lip, R - EDGE + 0.6, bright);
  ring(R - EDGE, R, deep);
  for (const [r, from, to] of stage.low ? SHINES.slice(0, 1) : SHINES) {
    g.lineStyle(3.4, cool(light), 0.95 * left);
    bow(g, x, y, R * r, from * TAU, to * TAU);
  }
}
export function drawSealBreak(stage: Stage, hit: Landing<{ beads: Throw[] }>) {
  const { cast: c, age, kept } = hit,
    left = leftOf(age, clearsAt(hit, stage.state)),
    grade = stage.low ? "low" : "full";
  const set = smooth((age - 0.35) / 0.4);
  // All of its circle at once; the seal stays in it, its stamp still sharp.
  drawMelted(stage, c, set, left);
  stage.put("seal-0", c.x, c.y, 0, {
    scale: mix(
      // As wide as its warning left it.
      SEAL.stamped[grade] * (1 + SPREADS[grade]),
      SEAL.struck[grade],
      easeOut(age / 0.2),
    ),
    alpha: left,
    tint: blend(0xffffff, 0x7d7072, set),
    turn: hash(c.id) - 0.5,
    depth: LEFT_BEHIND,
  });
  lanternRing(stage, {
    ...{ x: c.x, y: c.y, r: c.radius, ...RIM[grade], seed: c.id },
    bare: true,
    high: smooth(age / 0.07) * (1 - smooth((age - 0.28) / 0.34)),
  });
  kept.beads ??= thrownRound(
    c.x,
    c.y,
    60,
    DROPS[grade],
    [60, 190],
    [190, 360],
    c.id,
  );
  drawBeads(stage, kept.beads, age, left);
}
