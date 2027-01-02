import { mixColour } from "../animation/colour-cycle";
import type { G } from "../fx-kits";

/**
 * One arm of the kraken: heavy at the root and drawn out to a tip, with a
 * wet lit back, a dark belly and suckers along the side it curls to. It is
 * posed in space (how high, how far toward what it reaches for) and then
 * seen from the game's camera, so an arm bends the same whichever way it
 * faces.
 */
export const ARM = {
  ink: 0x140a28,
  belly: 0x35206e,
  body: 0x6243bd,
  back: 0x8f70ea,
  wet: 0xe6dcff,
  sucker: 0xf3c9ea,
};
type Pt = { x: number; y: number };

export interface ArmPose {
  /** Its root on the floor, and the way it reaches (radians on the floor). */
  x: number;
  y: number;
  toward: number;
  /** Its length, and half its width at the root. */
  long: number;
  wide: number;
  /** How steep it leaves the floor, and how far it has bent over at its tip
   * (radians; 0 is level, a quarter turn is straight up). */
  rise: number;
  bend: number;
  /** It sways sideways by this much at its tip. */
  sway: number;
  /** How far its heading has turned at its tip (radians): most of the turn is
   * near the tip, and the arm keeps its length. */
  curl?: number;
  /** The edge its suckers keep to, as it swings (1: the way angles grow).
   * Left out, they are on the side it bends to. */
  suckers?: 1 | -1;
  /** How deep its root is under the floor: it comes up and goes down so. */
  sunk: number;
  /** It grows from a body, not out of the floor: its root is a round end. */
  shoulder?: boolean;
}
/** The same arm as it is seen, told as reaching the other way. */
const turnedRound = (p: ArmPose): ArmPose => ({
  ...p,
  toward: p.toward + Math.PI,
  rise: Math.PI - p.rise,
  bend: -p.bend,
  sway: -p.sway,
});
/** An arm on its way from one pose to another, `k` 0 to 1: it never jumps. */
export function betweenPoses(from: ArmPose, to: ArmPose, k: number): ArmPose {
  if (k >= 1) return to;
  const a = Math.cos(to.toward - from.toward) < 0 ? turnedRound(from) : from,
    turn = to.toward - a.toward,
    mix = (
      key: "x" | "y" | "long" | "wide" | "rise" | "bend" | "sway" | "sunk",
    ) => a[key] + (to[key] - a[key]) * k;
  return {
    ...to,
    x: mix("x"),
    y: mix("y"),
    // The short way round.
    toward: a.toward + Math.atan2(Math.sin(turn), Math.cos(turn)) * k,
    long: mix("long"),
    wide: mix("wide"),
    rise: mix("rise"),
    bend: mix("bend"),
    sway: mix("sway"),
    sunk: mix("sunk"),
  };
}
const JOINTS = 15;
/** How far round its shoulder each joint added there is (radians). */
const SHOULDER = [1.45, 1, 0.5];
export type Joint = Pt & { half: number };

/** How far out an arm's root is round where it comes through the floor: the
 * floor's cut across it, seen from the camera. */
const FLOOR_CUT = 0.45;

/** How much of a bend (its two halves' sine) turns its suckers all the way to
 * the inner side: nearly straight, they are on the way over, so as it swings
 * from one bend to the other it rolls and never flips. */
const ROLLS = 0.2;
/** The side its suckers are on as seen, -1 to 1: `ribbon`'s positive side is
 * the inner one when it bends that way. */
function suckerSide(root: Pt, mid: Pt, tip: Pt) {
  const low = { x: mid.x - root.x, y: mid.y - root.y },
    high = { x: tip.x - mid.x, y: tip.y - mid.y },
    long = Math.hypot(low.x, low.y) * Math.hypot(high.x, high.y) || 1,
    turn = (low.x * high.y - low.y * high.x) / long;
  return Math.max(-1, Math.min(1, turn / ROLLS));
}

/** The joints that round its root off, from the very end to the arm; `out`
 * 1 is as round as it is wide. */
function shoulderOf([root, next]: Joint[], out: number): Joint[] {
  const l = Math.hypot(root.x - next.x, root.y - next.y) || 1,
    x = (root.x - next.x) / l,
    y = (root.y - next.y) / l;
  return SHOULDER.map((round) => ({
    x: root.x + x * root.half * out * Math.sin(round),
    y: root.y + y * root.half * out * Math.sin(round),
    half: root.half * Math.cos(round),
  }));
}

/** Its middle line as seen, from the floor to its tip, with widths. */
function spine(pose: ArmPose) {
  const c = Math.cos(pose.toward),
    s = Math.sin(pose.toward),
    step = pose.long / JOINTS,
    all: Joint[] = [];
  let out = 0,
    up = -pose.sunk,
    side = 0,
    through: { out: number; side: number } | undefined;
  for (let i = 0; i <= JOINTS; i++) {
    const k = i / JOINTS,
      lean = pose.rise - pose.bend * k ** 1.25,
      turned = (pose.curl ?? 0) * k ** 1.5;
    if (up >= -0.5) {
      // It always comes through the floor at its root, however deep it is.
      through ??= { out, side };
      const o = out - through.out,
        w = side - through.side;
      all.push({
        x: pose.x + c * o - s * w,
        y: pose.y + s * o + c * w - up,
        half: Math.max(1.2, pose.wide * (1 - k) ** 0.78),
      });
    }
    out += Math.cos(lean) * Math.cos(turned) * step;
    up += Math.sin(lean) * step;
    side +=
      pose.sway * step * k * 2 * 0.02 +
      Math.cos(lean) * Math.sin(turned) * step;
  }
  return all;
}

/** How high it reaches over the floor where it is rooted (px). */
export const armHigh = (pose: ArmPose) =>
  pose.y - Math.min(pose.y, ...spine(pose).map((p) => p.y));

/** A ribbon along the line between two shares of its half width. */
export function ribbon(line: Joint[], from: number, to: number, grow = 0) {
  const over: Pt[] = [],
    under: Pt[] = [];
  line.forEach((p, i) => {
    const a = line[Math.max(0, i - 1)],
      b = line[Math.min(line.length - 1, i + 1)],
      l = Math.hypot(b.x - a.x, b.y - a.y) || 1,
      nx = -(b.y - a.y) / l,
      ny = (b.x - a.x) / l,
      f = p.half * from - grow,
      t = p.half * to + grow;
    over.push({ x: p.x + nx * f, y: p.y + ny * f });
    under.push({ x: p.x + nx * t, y: p.y + ny * t });
  });
  return [...over, ...under.reverse()];
}

export function krakenArm(
  g: G,
  pose: ArmPose,
  color: number,
  alpha: number,
  rich: boolean,
) {
  const arm = spine(pose);
  if (arm.length < 3 || alpha <= 0) return;
  const shoulder = shoulderOf(arm, pose.shoulder ? 1 : FLOOR_CUT),
    line = [...shoulder, ...arm],
    /** Where the arm itself begins along the line. */
    start = shoulder.length,
    tip = arm[arm.length - 1],
    // It curls to one side as seen; its suckers are on that side.
    mid = arm[Math.floor(arm.length / 2)],
    root = arm[0],
    inner = pose.suckers ?? suckerSide(root, mid, tip),
    tint = (c: number) => mixColour(c, color, 0.16),
    band = (c: number, from: number, to: number) =>
      g.fillStyle(c, alpha).fillPoints(ribbon(line, from, to), true),
    // Rolling over, its belly comes across the front as wide as it was, and
    // its back goes round behind: a strip from its far edge, down to nothing.
    belly = 0.67 * inner,
    far = inner < 0 ? 0.94 : -0.94,
    onBack = (share: number) => far * (1 - share * Math.abs(inner));
  g.fillStyle(ARM.ink, alpha).fillPoints(ribbon(line, -1, 1, 3), true);
  g.fillStyle(ARM.ink, alpha).fillEllipse(
    tip.x,
    tip.y,
    tip.half * 2 + 5,
    tip.half * 2 + 5,
    10,
  );
  band(tint(ARM.body), -1, 1);
  band(ARM.belly, belly - 0.33, belly + 0.33);
  band(tint(ARM.back), far, onBack(0.68));
  // Light caught on wet skin: short dashes along its back.
  const wet = ribbon(line, onBack(0.235), onBack(0.45)),
    n = line.length;
  g.fillStyle(ARM.wet, 0.85 * alpha);
  for (const joint of rich ? [2, 5, 9] : [4]) {
    const at = start + joint;
    if (at + 2 >= n) continue;
    const quad = [
      wet[at],
      wet[at + 1],
      wet[at + 2],
      wet[2 * n - 1 - at - 2],
      wet[2 * n - 1 - at - 1],
      wet[2 * n - 1 - at],
    ];
    g.fillPoints(quad, true);
  }
  // Suckers in pairs, smaller toward the tip.
  const cups = ribbon(line, 0.62 * inner, 0.62 * inner);
  for (let i = start + 1; i < n - 2; i += rich ? 1 : 2) {
    const r = line[i].half * 0.27;
    if (r < 1) break;
    g.fillStyle(ARM.ink, 0.8 * alpha).fillEllipse(
      cups[i].x,
      cups[i].y,
      r * 2 + 2.4,
      r * 2 + 2.4,
      10,
    );
    g.fillStyle(ARM.sucker, alpha).fillEllipse(
      cups[i].x,
      cups[i].y,
      r * 2,
      r * 2,
      10,
    );
    if (rich && r > 2)
      g.fillStyle(ARM.belly, alpha).fillEllipse(
        cups[i].x,
        cups[i].y,
        r * 0.9,
        r * 0.9,
        8,
      );
  }
}
