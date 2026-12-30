/** Shadopus' arm on the floor toward our eye. It gets thinner evenly from its
 *  root to its end, and two rows of suckers run along its underside all the
 *  way. That side is down while it slides out; then the end turns over: a soft
 *  open palm that asks. In frame pixels. */
import { mixHex } from "../../../../../apps/client/src/champion-markings";
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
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
  /** Half its thickness at the shoulder, at its end, and across the leaf that
   *  the end opens into. (As wide as the end itself: no leaf.) */
  half: { arm: number; end: number; leaf: number };
}
/** How much of the arm is out of the dark, and how far its palm is up; both
 *  from 0 to 1. */
export interface PalmMoment {
  out: number;
  /** It opens into a palm as it turns. */
  turned: number;
}
const POINTS = 260,
  /** Its line, in pixels. */
  OUTLINE = 7,
  /** Over how much of its thickness at the root it comes out of the ink. */
  MELTS = { from: 0.75, to: 1.5 } as const,
  DARK_TO = 2.6,
  /** Below 1 it gets thinner sooner. */
  TAPERS = 0.7;
/** Shares of its length: where the leaf begins, where it is widest. */
const LEAF = { from: 0.74, widest: 0.87 } as const;
/** Which way its underside looks, round the arm, from us: 0 is at us, a quarter
 *  turn is straight down. Over which share of it the end turns over. */
const DOWN = 1.42,
  AT_ROOT = 1.12,
  TURNS_OVER = [0.22, 0.8] as const;
/** The two rows: so far round the arm from the middle of its underside, in
 *  radians, so large and so far apart, of its half. */
const ROWS = [-0.44, 0.44] as const,
  SUCKER = { size: 0.2, apart: 0.52, from: 0.05, to: 0.965 } as const,
  /** Turned away further than this, none is seen. */
  SEEN = 0.14,
  /** Clear of the arm's own line. */
  WITHIN = 0.88;
/** The light side, of the arm's half: how broad while it looks away from us and
 *  at us, and how soft its edge. */
const LIGHT = { away: 0.42, atUs: 0.74, soft: 0.2 } as const;

const smooth = ([from, to]: readonly [number, number], at: number) => {
  const s = Math.min(1, Math.max(0, (at - from) / (to - from)));
  return s * s * (3 - 2 * s);
};
/** Its half at a share of its length, its leaf so far open. */
function halfOf({ arm, end, leaf }: PalmArm["half"], open: number) {
  return (at: number) => {
    const evenly = mix(arm, end, at ** TAPERS);
    if (at < LEAF.from || leaf <= end) return evenly;
    const wide = mix(evenly, leaf, smooth([LEAF.from, LEAF.widest], at)),
      past = Math.max(0, (at - LEAF.widest) / (1 - LEAF.widest)),
      round = Math.max(0, 1 - past ** 1.9) ** 0.7;
    return mix(evenly, Math.max(end * 0.35, wide * round), open);
  };
}
/** Along it at a spot, and to the side its underside is on while it is down;
 *  each one long. */
function waysAt(spine: readonly Pt[], i: number) {
  const [ax, ay] = spine[Math.max(0, i - 3)],
    [bx, by] = spine[Math.min(spine.length - 1, i + 3)],
    long = Math.hypot(bx - ax, by - ay) || 1,
    along: Pt = [(bx - ax) / long, (by - ay) / long];
  return { along, down: [-along[1], along[0]] as Pt };
}
/** Dark, with light along its top and a shadow on the floor under it. */
function drawBack(c: CanvasRenderingContext2D, tube: Tube, wide: number) {
  c.save();
  c.filter = `blur(${wide * 0.16}px)`;
  c.translate(wide * 0.05, wide * 0.24);
  c.fillStyle = "rgba(14, 8, 34, 0.5)";
  c.fill(tubePath(tube, { share: 0.92 }));
  c.restore();
  c.fillStyle = TUBE_COLORS.line;
  c.fill(tubePath(tube, { more: OUTLINE }));
  const whole = tubePath(tube);
  c.save();
  c.clip(whole);
  c.fillStyle = mixHex(TUBE_COLORS.skin, TUBE_COLORS.line, 0.3);
  c.fill(whole);
  for (const [color, up, share, soft, alpha] of [
    [TUBE_COLORS.skin, 0.12, 0.8, 0.12, 0.8],
    [TUBE_COLORS.lit, 0.4, 0.38, 0.12, 0.7],
  ] as const) {
    c.save();
    c.filter = `blur(${soft * wide}px)`;
    c.globalAlpha = alpha;
    c.fillStyle = color;
    const { spine, half } = tube,
      last = spine.length - 1;
    c.fill(
      tubePath(
        {
          ...tube,
          spine: spine.map(([x, y], i) => [x, y - up * half(i / last)]),
        },
        { share },
      ),
    );
    c.restore();
  }
  c.restore();
}
/** The light side, softly: the skin gets lighter toward the palm, with no edge.
 *  (`looks`: which way it is turned, spot by spot.) */
function drawLightSide(
  c: CanvasRenderingContext2D,
  { spine, half }: Tube,
  looks: (i: number) => number,
) {
  const last = spine.length - 1,
    side = new Path2D();
  spine.forEach(([x, y], i) => {
    const r = half(i / last),
      turn = looks(i),
      { down } = waysAt(spine, i),
      by = r * Math.sin(turn),
      size = r * mix(LIGHT.away, LIGHT.atUs, Math.cos(turn)),
      [sx, sy] = [x + down[0] * by, y + down[1] * by];
    side.moveTo(sx + size, sy);
    side.arc(sx, sy, size, 0, Math.PI * 2);
  });
  const skin = c.createLinearGradient(...spine[0], ...spine[last]);
  skin.addColorStop(0, `${TUBE_COLORS.underDeep}00`);
  skin.addColorStop(0.45, `${TUBE_COLORS.underDeep}70`);
  skin.addColorStop(1, TUBE_COLORS.under);
  c.save();
  c.filter = `blur(${half(0.5) * LIGHT.soft}px)`;
  c.fillStyle = skin;
  c.fill(side);
  c.restore();
}
/** The two rows, each sucker as round as its side is turned to us. */
function drawRows(
  c: CanvasRenderingContext2D,
  { spine, half }: Tube,
  looks: (i: number) => number,
  along: (i: number) => number,
) {
  const last = spine.length - 1;
  let since = 0;
  // (From its tip back, so that they come along as it slides out.)
  for (let i = last; i > 0; i--) {
    const at = along(i),
      [x, y] = spine[i],
      r = half(i / last);
    since += Math.hypot(x - spine[i - 1][0], y - spine[i - 1][1]);
    if (at < SUCKER.from || at > SUCKER.to || since < r * SUCKER.apart)
      continue;
    since = 0;
    const { along: ahead, down } = waysAt(spine, i);
    for (const row of ROWS) {
      const round = looks(i) + row,
        flat = Math.cos(round);
      if (flat < SEEN) continue;
      const by = r * Math.sin(round) * WITHIN;
      c.save();
      c.translate(x + down[0] * by, y + down[1] * by);
      c.rotate(Math.atan2(ahead[1], ahead[0]));
      drawSucker(c, [0, 0], r * SUCKER.size, { flat, deep: true });
      c.restore();
    }
  }
}
/** Its root comes out of the ink: dark there, and without an edge of its own. */
function meltRoot(c: CanvasRenderingContext2D, [x, y]: Pt, arm: number) {
  c.save();
  c.globalCompositeOperation = "source-atop";
  sinkInLump(c, [x, y], arm * DARK_TO);
  c.globalCompositeOperation = "destination-out";
  const gone = c.createRadialGradient(
    ...([x, y, arm * MELTS.from] as const),
    ...([x, y, arm * MELTS.to] as const),
  );
  gone.addColorStop(0, "#000");
  gone.addColorStop(1, "#0000");
  c.fillStyle = gone;
  c.fillRect(0, 0, c.canvas.width, c.canvas.height);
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
    along = (i: number) => 1 - out * (1 - i / last),
    wideAt = halfOf(half, turned),
    tube: Tube = { spine, half: (k) => wideAt(along(k * last)) },
    looks = (i: number) =>
      mix(
        mix(AT_ROOT, DOWN, along(i)),
        0,
        turned * smooth(TURNS_OVER, along(i)),
      ),
    // (By itself first, so that its root can melt and the floor stays.)
    layer = newCanvas(FRAME.width, FRAME.height);
  drawBack(layer.c, tube, half.arm * 0.6);
  layer.c.save();
  layer.c.clip(tubePath(tube));
  drawLightSide(layer.c, tube, looks);
  drawRows(layer.c, tube, looks, along);
  layer.c.restore();
  meltRoot(layer.c, spine[0], half.arm);
  c.drawImage(layer.canvas, 0, 0);
}
