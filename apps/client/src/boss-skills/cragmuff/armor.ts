// Cragmuff's armor: thick plates of stone that lift off it and lock again as
// a chapter turns, break off its breast on a pillar, and pile up in a cairn
// once it is beaten.
import { CRAGMUFF_FEET } from "../../boss-cragmuff";
import {
  clamp,
  easeOut,
  hash,
  mix,
  overshoot,
  smooth,
  TAU,
} from "../kit/motion";
import type { Stage } from "../kit/stage";
import type { Breast } from "./body";

/** The Ascendant's stone is the night's. */
const tintOf = (stage: Stage) =>
  stage.state.raid!.variant === "ascendant" ? 0x8c8fc4 : 0xffffff;
interface Spot {
  x: number;
  y: number;
}

/** The new chapter's plates: they are off it, hang, and are back (s). */
const OFF = 0.26,
  LOCKS = 0.14;
/**
 * They spring off all round, hang while it holds its breath, and are back on
 * it at `locks`.
 */
export function drawPlatesLift(
  stage: Stage,
  { x, y }: Spot,
  age: number,
  locks: number,
  seed: number,
) {
  const count = stage.low ? 5 : 8,
    home = clamp((age - locks + LOCKS) / LOCKS);
  if (home >= 1) return;
  const out = easeOut(age / OFF) * (1 - home ** 2);
  for (let i = 0; i < count; i++) {
    const s = seed + i * 11,
      a = ((i + 0.5) / count) * TAU + stage.sway * 0.25,
      far = mix(34, 128 + 16 * hash(s), out),
      up = mix(62, 52 + 34 * hash(s + 1), out) + Math.sin(age * 5 + i) * 3;
    const px = x + Math.cos(a) * far,
      py = y + Math.sin(a) * far * 0.8;
    stage.fx.floorSolid
      .fillStyle(0x1c0f08, 0.26 * out)
      .fillEllipse(px + up * 0.2, py + 4, 58, 26);
    stage.put(
      `plate-${((Math.round((a / TAU) * 6) % 6) + 6) % 6}`,
      px,
      py,
      up,
      {
        scale: 0.95 + 0.2 * hash(s + 2),
        alpha: smooth(age / 0.08) * smooth((1 - home) / 0.4),
        tint: tintOf(stage),
      },
    );
  }
}

/** Where each plate of the cairn comes to lie: [across, down, up] (px). */
const CAIRN: [number, number, number][] = [
  [-42, 0, 0],
  [40, 4, 0],
  [-2, 14, 0],
  [-20, 8, 20],
  [22, 9, 20],
  [1, 10, 40],
];
/** Between one plate and the next, and how long each falls (s). */
const EACH = 0.13,
  FALLS = 0.3;
export const CAIRN_STANDS = CAIRN.length * EACH + FALLS;
/** Its plates slide off one by one and stack up in front of it. */
export function drawCairn(
  stage: Stage,
  { x, y }: Spot,
  age: number,
  alpha: number,
  seed: number,
) {
  const foot = y + CRAGMUFF_FEET + 30;
  stage.fx.floorSolid
    .fillStyle(0x1c0f08, 0.34 * alpha * smooth(age / (EACH * 3 + FALLS)))
    .fillEllipse(x + 6, foot + 14, 170, 66);
  for (const [i, [across, down, high]] of CAIRN.entries()) {
    const u = (age - i * EACH) / FALLS;
    if (u <= 0) continue;
    const fell = Math.min(1, u) ** 2,
      // It gives a little as the next one lands on it.
      rocks = Math.sin(age * 24 + i) * 0.07 * smooth((2.2 - u) / 1.2);
    stage.put(
      `laid-${(seed + i) % 3}`,
      x + mix(across * 0.5, across, fell),
      foot + down,
      mix(118, high, fell),
      {
        scale: 1,
        turn: mix(across < 0 ? -0.7 : 0.7, 0, fell) + rocks,
        alpha: alpha * smooth(u / 0.25),
        tint: tintOf(stage),
        // The pile is one thing: each lies on the last.
        depth: stage.fx.standDepth(foot + 14) + i * 2e-6,
      },
    );
  }
}

/** Its breastplate, broken on a pillar: two pieces drop off its breast and open on the floor. */
export function drawBreastplate(
  stage: Stage,
  { x, y, up, hidden }: Breast,
  since: number,
  alpha: number,
) {
  const u = clamp(since / FALLS),
    settled = overshoot(clamp((since - FALLS) / 0.2));
  for (const side of [-1, 1]) {
    const px = x + side * mix(16, 62, easeOut(u));
    stage.fx.floorSolid
      .fillStyle(0x1c0f08, 0.34 * alpha * u)
      .fillEllipse(px + 4, y + 6, 78, 34);
    stage.put(`laid-${side < 0 ? 0 : 2}`, px, y, up * (1 - u * u), {
      scale: 0.95,
      turn: side * mix(1.1, 0.12, u) * (u < 1 ? 1 : settled),
      alpha: alpha * smooth(since / 0.06),
      tint: tintOf(stage),
      body: hidden ? "behind" : undefined,
    });
  }
}
