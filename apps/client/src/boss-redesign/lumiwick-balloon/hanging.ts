// The brazier under it: it hangs plumb on its chains and swings a little after
// the balloon; on the floor it stands, and the chains go slack.
import { clamp, lerp, smooth } from "../kit/color";
import type { LumiStage } from "../lumiwick/skeleton";
import { CHAIN, SLACK } from "./brazier";
import { BEATS, LEAP_BEATS, PACE } from "./flames";
import { BOWL, CHAINS, CHAIN_LONG, HOOP, SIZE, around, seated } from "./shape";
import { TEMPERS } from "./temper";

type Spot = { x: number; y: number };
/** From the middle of its rim to the floor it stands on. */
const STANDS = (BOWL.rim + 3) * SIZE;
/** How much of its rim's depth shows, for we look down on it a little. */
const DEEP = 0.26;
/** Chains nearer than this share of their length are slack. */
const TAUT = 0.74;

export interface Hung {
  hoop: Spot;
  /** The middle of its rim, and how the brazier leans. */
  rim: Spot;
  rot: number;
}
/** On three chains a bowl swings nearly level with the hoop it hangs from. */
const SWUNG = 0.35;
/** How much of its lean towards us tips its frame sideways, view by view. */
const TIPS = [0, 0.7, 1, 0.7, 0];
/** Where it hangs in its own frame; `sideways`: how its frame is tipped. */
export function hungAt({ P, view, sy, hemY }: LumiStage): Hung {
  const from = seated({ x: 0, y: -HOOP.y }),
    hoop = { x: 0, y: hemY + (from.y - hemY) * sy },
    // Its frame turns by these; a weight on chains doesn't.
    tipped = P.brot + P.lean + P.pitch * TIPS[view],
    swing = clamp(-tipped * 0.8 + P.wickRot * 0.45, -0.5, 0.5) * (1 - P.dive),
    // A hoop spread wider pulls its chains out, and the bowl up: they never stretch.
    long = (CHAIN_LONG * SIZE) / Math.max(1, P.sx),
    floor = P.h - P.bdy - STANDS,
    y = hoop.y + Math.cos(swing) * long,
    stands = smooth(-6, 2, y - floor);
  return {
    hoop,
    rim: {
      x: -Math.sin(swing) * long * (1 - stands),
      y: Math.min(y, floor),
    },
    rot: lerp(swing * SWUNG, -tipped, stands),
  };
}
const about = (at: Spot, x: number, y: number, rot: number): Spot => ({
  x: at.x + x * Math.cos(rot) - y * Math.sin(rot),
  y: at.y + x * Math.sin(rot) + y * Math.cos(rot),
});
/** The chains on our side of it, or those on the far side. */
export function layChains(stage: LumiStage, near: boolean) {
  const { P, view, upright, live, place } = stage,
    hung = hungAt(stage);
  CHAINS.forEach((deg, i) => {
    const { across, front } = around(view, deg);
    if (front > 0 !== near) return;
    const top = {
        x: hung.hoop.x + across * (HOOP.r - 2) * SIZE * P.sx,
        y: hung.hoop.y + (4 + front * HOOP.dips) * SIZE,
      },
      foot = about(
        hung.rim,
        across * BOWL.r * SIZE,
        front * BOWL.r * DEEP * SIZE,
        hung.rot,
      ),
      dx = foot.x - top.x,
      dy = foot.y - top.y,
      far = Math.hypot(dx, dy),
      slack = far < CHAIN * SIZE * TAUT;
    place(
      `chain${i}`,
      slack ? "chain_slack" : "chain",
      upright,
      top.x,
      top.y,
      Math.atan2(-dx, dy),
      live,
      slack && across < 0 ? -1 : 1,
      far / ((slack ? SLACK : CHAIN) * SIZE),
    );
  });
}
/** How big its fire burns at rest: small enough for its tips to show. */
const AT_REST = 0.88;
/** Its fire's size this moment. */
const burning = ({ P }: LumiStage) => {
  const out = smooth(0.35, 0.8, P.dim);
  return {
    size:
      AT_REST *
      clamp(P.fl * (1 + 0.5 * P.flare), 0.3, 2.6) ** 0.42 *
      (1 - out * 0.6),
    alight: 1 - smooth(0.5, 0.9, P.dim),
    burst: smooth(1.2, 2.2, P.fl * (1 + 0.5 * P.flare)),
  };
};
/** Tongues thrown over its rim, in the order its temper raises them. */
const LEAPS = [
  { x: 34, way: 1, late: 0, size: 1 },
  { x: -34, way: -1, late: 2, size: 1.05 },
  { x: 41, way: 1, late: 1, size: 0.72 },
  { x: -42, way: -1, late: 3, size: 0.7 },
];
/** What burns in its mouth. */
export function layFire(stage: LumiStage) {
  const { P, phase, live, upright, place } = stage,
    hung = hungAt(stage),
    { size, alight, burst } = burning(stage),
    turned = P.turned ?? 1,
    of = (key: "wide" | "leaps") =>
      lerp(
        TEMPERS[Math.max(0, phase - 2)][key],
        TEMPERS[phase - 1][key],
        turned,
      ),
    beat = Math.floor(P.clock * PACE),
    { x, y } = hung.rim;
  place("coals", "coals", upright, x, y, hung.rot, live);
  const thrown = Math.max(of("leaps"), burst * LEAPS.length);
  LEAPS.forEach((leap, i) => {
    const up = clamp(thrown - i);
    if (up < 0.03) return;
    const at = about(hung.rim, leap.x * SIZE, 2, hung.rot);
    place(
      `leap${i}`,
      `leap_${(beat + leap.late) % LEAP_BEATS}`,
      upright,
      at.x,
      at.y,
      P.curlRot * leap.way,
      live * alight * Math.min(1, up * 3),
      leap.way * leap.size * size,
      leap.size * size * lerp(0.5, 1, up),
    );
  });
  place(
    "fire",
    `fire_${beat % BEATS}`,
    upright,
    x,
    y,
    hung.rot + P.curlRot * 0.5,
    live * alight,
    of("wide") * size * (0.99 + 0.01 * P.flick),
    size * (0.97 + 0.03 * P.flick),
  );
}
/** The dark where it touches the floor: under its foot, or all along its hem. */
export function layContact(stage: LumiStage) {
  const { P, hemY, upright, live, place } = stage,
    { rim } = hungAt(stage),
    floor = P.h - P.bdy,
    stands = smooth(8, 0, floor - STANDS - rim.y);
  place("contact", "contact", upright, rim.x, floor, 0, stands * live, 0.5);
  if (P.crumple > 0.01)
    place("touches", "touches", upright, 0, hemY + 5, 0, P.crumple);
}
/** What stands in front of its fire. */
export function layBowl(stage: LumiStage) {
  const { upright, live, place } = stage,
    hung = hungAt(stage);
  place("bowl", "bowl", upright, hung.rim.x, hung.rim.y, hung.rot, live);
}
