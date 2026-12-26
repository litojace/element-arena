// Dive: Lumiwick folds itself into a paper dart, shoots down its lane and
// lands nose first in a crown of hot wax, which slumps and sets.
import {
  EMBERWING as E,
  type RaidWarning,
} from "../../../../../packages/shared/src/raid";
import { RULES } from "@arena/shared";
import type { BossCast } from "../../boss-performance";
import { clearsAt, leftOf } from "../kit/aftermath";
import { BURNT_DENT } from "../../floor-marks/looks/fire";
import { drawMark } from "../kit/floor-mark";
import type { Landing } from "../kit/landings";
import { clamp, hash, mix, smooth } from "../kit/motion";
import { LEFT_BEHIND, type Stage } from "../kit/stage";
import { type Throw, thrownRound } from "../kit/thrown";
import { drawBeads, drawScraps, hemOf } from "./lantern";

export const DIVE_LIFE = 1.7;
/** How fast it goes (px/s): the server's own. */
const SPEED = 2400;
/** How long after its cast it lands (s). */
export const diveLands = (c: BossCast) =>
  Math.min(0.4, Math.hypot(c.tx - c.x, c.ty - c.y) / SPEED);
/** How high off the floor the dart flies (px). */
const HIGH = 46;
/** How far out it breaks the floor (px): as far as it can hit a body. */
const BROKEN = E.dive.width + RULES.radius;
/** The crown as painted, half across at its foot (px), and as it lands. */
const CROWN = { painted: 74, lands: 58 };

/** The dart, pointing down its lane; `open` 0 to 1 as it folds. */
function drawDart(
  stage: Stage,
  at: { x: number; y: number },
  angle: number,
  up: number,
  look: { open: number; alpha: number },
) {
  const flip = Math.cos(angle) < 0,
    // From straight up the court (0) round to straight down (8).
    down = Math.asin(clamp(Math.sin(angle), -1, 1)),
    turns = (down / Math.PI + 0.5) * 8,
    frame = Math.round(turns),
    // What is left over is turned.
    rest = ((turns - frame) / 8) * Math.PI;
  stage.put(`dart-${frame}`, at.x, at.y, up, {
    scale: mix(0.55, 1, look.open),
    turn: flip ? -rest : rest,
    flip,
    alpha: look.alpha,
    depth: stage.beforeBoss(),
  });
}
export function diveWarning(stage: Stage, w: RaidWarning) {
  const k = stage.progress(w),
    hem = hemOf(stage),
    angle = Math.atan2(w.ty - w.y, w.tx - w.x),
    count = stage.low ? 4 : 8;
  // Sheets of paper come to it from behind...
  for (let i = 0; i < count; i++) {
    const s = w.id * 7 + i,
      u = clamp((k - 0.3 * hash(s)) / 0.55);
    if (u <= 0 || u >= 1) continue;
    const a = angle + Math.PI + (hash(s + 1) - 0.5) * 2.6 + u * 1.4,
      far = 130 * (1 - smooth(u));
    stage.put(
      `scrap-${i % 3}`,
      w.x + Math.cos(a) * far,
      w.y + Math.sin(a) * far * 0.7,
      mix(20, w.y - hem.y, u),
      {
        scale: 1.5,
        turn: u * 7 + i,
        alpha: smooth(u * 5) * smooth((1 - u) * 5),
        clear: true,
      },
    );
  }
  // ...and fold round it just before it goes, nose down the lane.
  const fold = smooth((k - 0.8) / 0.2);
  if (fold > 0)
    drawDart(stage, { x: w.x, y: w.y }, angle, mix(w.y - hem.y, HIGH, fold), {
      open: fold,
      alpha: fold,
    });
}
export function drawDive(
  stage: Stage,
  hit: Landing<{ beads: Throw[]; scraps: Throw[] }>,
) {
  const { cast: c, age, kept } = hit,
    lands = diveLands(c),
    k = clamp(age / lands),
    since = age - lands;
  // It opens out again once it is down.
  const gone = smooth(since / 0.16);
  if (gone < 1)
    drawDart(
      stage,
      { x: mix(c.x, c.tx, k), y: mix(c.y, c.ty, k) },
      c.angle,
      mix(HIGH, 26, k ** 3),
      { open: 1, alpha: 1 - gone },
    );
  if (since < 0) return;
  const left = leftOf(age, clearsAt(hit, stage.state, lands)),
    // Up at once, held, then slumping.
    frame = [0.05, 0.12, 0.3, 0.44, 0.58].filter((at) => since >= at).length;
  // What it broke, seen round its crown and as that slumps.
  drawMark(
    stage,
    hit,
    { look: BURNT_DENT, x: c.tx, y: c.ty, r: BROKEN },
    lands,
  );
  stage.put(`crown-${frame}`, c.tx, c.ty, 0, {
    scale: CROWN.lands / CROWN.painted,
    alpha: left,
    depth: LEFT_BEHIND,
  });
  kept.beads ??= thrownRound(
    c.tx,
    c.ty,
    40,
    stage.low ? 5 : 12,
    [70, 210],
    [190, 380],
    c.id,
  );
  kept.scraps ??= thrownRound(
    c.tx,
    c.ty,
    30,
    stage.low ? 3 : 7,
    [90, 260],
    [120, 300],
    c.id + 40,
  );
  drawBeads(stage, kept.beads, since, left);
  drawScraps(stage, kept.scraps, since, 1.1, 30);
}
