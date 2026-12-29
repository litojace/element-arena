/** Shadopus' arm on the floor toward our eye: its dark back up, until at its
 *  last bend it turns its pale side with the suckers up, cupped, and asks. Its
 *  tip ends in a small curl. In frame pixels. */
import { mixHex } from "../../../../../apps/client/src/champion-markings";
import { mix } from "../../../engine/time";
import { sinkInLump } from "./ink-lump";
import {
  bezier,
  drawSucker,
  evenly,
  TUBE_COLORS,
  tubePath,
  type Pt,
  type Tube,
} from "./ink-tube";

export interface PalmArm {
  /** From its shoulder in the dark to its tip, curve after curve. */
  way: readonly (readonly [Pt, Pt, Pt, Pt])[];
  /** Half its thickness at the shoulder, across the palm and at the tip. */
  half: { arm: number; palm: number; tip: number };
}
/** How much of the arm is out of the dark, and how far its palm is up; both
 *  from 0 to 1. */
export interface PalmMoment {
  out: number;
  /** It broadens into a palm as it turns. */
  turned: number;
}
/** Shares of its whole length: where it broadens and where it narrows again,
 *  where its pale side begins, and where its suckers end. */
const BROADENS = [0.18, 0.48] as const,
  NARROWS = [0.52, 0.86] as const,
  LEAVES = [0.06, 0.4] as const,
  PALE = { from: 0.36, suckers: [0.38, 0.95] },
  POINTS = 220;
/** The pale side, in shares of the arm's half: how broad, how far off its
 *  middle, and its two rows of suckers, each so far off and so large. */
const PALM = { broad: 0.7, off: 0.44, rim: 0.06 } as const,
  ROWS = [
    { off: 0.02, size: 0.158 },
    { off: 0.72, size: 0.142 },
  ] as const,
  APART = 0.46;

/** Its line, a share of the palm's half; how far its root is dark, of the
 *  arm's. */
const OUTLINE = 0.07,
  MELTS = 2.7;

/** Over 1 it keeps its thickness longer from its root. */
const TAPERS = 1.25;

const smooth = ([from, to]: readonly [number, number], at: number) => {
  const s = Math.min(1, Math.max(0, (at - from) / (to - from)));
  return s * s * (3 - 2 * s);
};
/** To the inner side of its bend, one long. */
function inward(spine: readonly Pt[], i: number): Pt {
  const [ax, ay] = spine[Math.max(0, i - 1)],
    [bx, by] = spine[Math.min(spine.length - 1, i + 1)],
    long = Math.hypot(bx - ax, by - ay) || 1;
  return [(by - ay) / long, (ax - bx) / long];
}
/** Dark, with light along its top. */
function drawBack(c: CanvasRenderingContext2D, tube: Tube, wide: number) {
  c.save();
  c.filter = `blur(${wide * 0.12}px)`;
  c.translate(wide * 0.05, wide * 0.22);
  c.fillStyle = "rgba(14, 8, 34, 0.5)";
  c.fill(tubePath(tube, { share: 0.9 }));
  c.restore();
  c.fillStyle = TUBE_COLORS.line;
  c.fill(tubePath(tube, { more: wide * OUTLINE }));
  const whole = tubePath(tube);
  c.save();
  c.clip(whole);
  c.fillStyle = mixHex(TUBE_COLORS.skin, TUBE_COLORS.line, 0.25);
  c.fill(whole);
  for (const [color, down, share, soft, alpha] of [
    [TUBE_COLORS.lit, -0.19, 0.62, 0.043, 0.75],
    [TUBE_COLORS.skin, 0.017, 0.66, 0.078, 1],
  ] as const) {
    c.save();
    c.translate(0, down * wide);
    c.filter = `blur(${soft * wide}px)`;
    c.globalAlpha = alpha;
    c.fillStyle = color;
    c.fill(tubePath(tube, { share }));
    c.restore();
  }
  c.restore();
}
export function drawPalmArm(
  c: CanvasRenderingContext2D,
  { way, half }: PalmArm,
  { out, turned }: PalmMoment,
) {
  if (out <= 0.02) return;
  const whole = evenly(
      way.flatMap((curve) =>
        Array.from({ length: 60 }, (_, i) => bezier(...curve)(i / 59)),
      ),
      POINTS,
    ),
    spine = whole.slice(0, Math.max(3, Math.ceil(whole.length * out))),
    last = spine.length - 1,
    // (Its tip comes out first: what counts is how far from that a spot is.)
    along = (k: number) => 1 - out * (1 - k),
    // On its way out it only tapers.
    tapers = (k: number) => mix(half.arm, half.tip, k ** TAPERS),
    // (Where it leaves the ink it is never broader than its arm.)
    open = (k: number) =>
      Math.min(
        half.arm +
          (half.palm - half.arm) * smooth(BROADENS, along(k)) -
          (half.palm - half.tip) * smooth(NARROWS, along(k)),
        half.arm + (half.palm - half.arm) * smooth(LEAVES, k * out),
      ),
    halfAt = (k: number) => mix(tapers(k), open(k), turned),
    tube: Tube = { spine, half: halfAt };
  drawBack(c, tube, half.palm);
  // Its root melts into the ink: only the arm grows dark, not the floor.
  c.save();
  c.clip(tubePath(tube, { more: half.palm * OUTLINE }));
  sinkInLump(c, spine[0], half.arm * MELTS);
  c.restore();
  if (turned <= 0) return;
  // The pale side comes round from the inner edge as the arm turns.
  const off = mix(1.25, PALM.off, turned),
    pale = (more: number) => {
      const path = new Path2D();
      spine.forEach(([x, y], i) => {
        if (along(i / last) < PALE.from) return;
        const r = halfAt(i / last),
          [nx, ny] = inward(spine, i),
          size = r * (PALM.broad + more);
        path.moveTo(x + nx * r * off + size, y + ny * r * off);
        path.arc(x + nx * r * off, y + ny * r * off, size, 0, Math.PI * 2);
      });
      return path;
    };
  const [x0, y0] = whole[Math.round(POINTS * PALE.from)],
    [x1, y1] = whole[Math.round(POINTS * 0.78)],
    skin = c.createLinearGradient(x0, y0, x1, y1);
  skin.addColorStop(0, TUBE_COLORS.underDeep);
  skin.addColorStop(0.5, TUBE_COLORS.under);
  skin.addColorStop(1, TUBE_COLORS.underDeep);
  c.save();
  c.clip(tubePath(tube));
  c.globalAlpha = 0.55;
  c.fillStyle = TUBE_COLORS.line;
  c.fill(pale(PALM.rim));
  c.globalAlpha = 1;
  c.fillStyle = skin;
  const side = pale(0);
  c.fill(side);
  c.clip(side);
  let since = 0;
  // (From its tip back, so that they come along as it slides out.)
  for (let i = last; i > 0; i--) {
    const at = along(i / last);
    if (at < PALE.suckers[0] || at > PALE.suckers[1]) continue;
    const [x, y] = spine[i],
      r = halfAt(i / last),
      [nx, ny] = inward(spine, i);
    since += Math.hypot(x - spine[i - 1][0], y - spine[i - 1][1]);
    if (since < r * APART) continue;
    since = 0;
    for (const row of ROWS) {
      const by = r * (row.off + off - PALM.off);
      drawSucker(c, [x + nx * by, y + ny * by], r * row.size, { deep: true });
    }
  }
  c.restore();
}
