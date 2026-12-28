// Cragmuff's stern features, laid on his poster head: gold eyes cut by heavy
// tufted brows, a small flat nose, and a short mouth pulled down. Drawn from
// the look of his old painting (owner, 28 December).
import {
  dot,
  inside,
  line,
  through,
  wash,
  type Ctx,
} from "../../../apps/client/src/boss-redesign/kit/brush";
import { alpha } from "../../../apps/client/src/boss-redesign/kit/color";
import {
  openEye,
  type Eye,
} from "../../../apps/client/src/boss-redesign/kit/eye";
import type { Pt } from "../../../apps/client/src/boss-redesign/kit/view";
import { RAID } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/palette";
import { onStern } from "./stern-head";

const VIEW = 1,
  INK = RAID.line,
  BLUSH = "#ee6a62",
  EYE = { x: 22.5, y: 0.5, w: 17, h: 15.5 };
const on = (x: number, y: number) => onStern(VIEW, x, y);
/** The far one is narrower, so all of it is on his face. */
const eyes = (): Eye[] =>
  ([1, -1] as const).map((side) => {
    const { x, y, wide } = on(EYE.x * side, EYE.y);
    return {
      at: { x, y },
      w: EYE.w * (0.25 + 0.75 * wide) * (side === 1 ? 0.86 : 1),
      h: EYE.h,
      out: side,
      iris: 13.2,
      fine: 0.9,
      lashes: [[0, 0.3, -0.24, 1.8]],
    };
  });

/** A lock of a brow, in its eye's own sizes: along it from the nose outward, and up. */
interface Tuft {
  from: Pt;
  bend: Pt;
  to: Pt;
  /** How thick at its root, its middle, and its tip. */
  thick: [number, number, number];
}
/** The furthest back first. */
const BROW: Tuft[] = [
  {
    from: { x: 0, y: 1.05 },
    bend: { x: 0.75, y: 1.7 },
    to: { x: 1.02, y: 2.5 },
    thick: [0.2, 0.24, 0.01],
  },
  {
    from: { x: 0, y: 0.92 },
    bend: { x: 0.95, y: 1.3 },
    to: { x: 1.58, y: 1.74 },
    thick: [0.22, 0.22, 0.01],
  },
  {
    from: { x: -1.08, y: 0.22 },
    bend: { x: 0.05, y: 1.18 },
    to: { x: 1.42, y: 2.2 },
    thick: [0.26, 0.4, 0.01],
  },
  // The end by his nose turns up.
  {
    from: { x: -0.8, y: 0.34 },
    bend: { x: -1.3, y: 0.1 },
    to: { x: -1.5, y: 0.7 },
    thick: [0.24, 0.17, 0.01],
  },
];
/** The far one stops where his face turns away. */
const SHORT = 0.72;
function tuftShape(eye: Eye, { from, bend, to, thick }: Tuft) {
  const { at, w, h, out } = eye,
    STEPS = 22,
    reach = out === 1 ? SHORT : 1,
    mix = (a: number, b: number, c: number, t: number) =>
      a * (1 - t) ** 2 + 2 * b * t * (1 - t) + c * t * t,
    spine = Array.from({ length: STEPS + 1 }, (_, i) => {
      const t = i / STEPS;
      return {
        x: at.x + mix(from.x, bend.x, to.x, t * reach) * w * out,
        y: at.y - mix(from.y, bend.y, to.y, t * reach) * h,
        r: mix(thick[0], thick[1] * 1.3, thick[2], t) * h,
      };
    }),
    edge = (side: 1 | -1) =>
      spine.map(({ x, y, r }, i) => {
        const a = spine[Math.max(0, i - 1)],
          b = spine[Math.min(STEPS, i + 1)],
          l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        return {
          x: x - ((b.y - a.y) / l) * r * side,
          y: y + ((b.x - a.x) / l) * r * side,
        };
      }),
    shape = new Path2D();
  // Its root is round.
  const { x, y, r } = spine[0],
    [first] = edge(1),
    start = Math.atan2(first.y - y, first.x - x),
    root = Array.from({ length: 9 }, (_, i) => {
      const a = start + (Math.PI * (9 - i)) / 9;
      return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r };
    });
  [...edge(1), ...edge(-1).reverse(), ...root].forEach((p, i) =>
    i ? shape.lineTo(p.x, p.y) : shape.moveTo(p.x, p.y),
  );
  shape.closePath();
  return { shape, spine };
}
function brow(ctx: Ctx, eye: Eye) {
  const tufts = BROW.map((tuft) => tuftShape(eye, tuft));
  ctx.lineJoin = "round";
  for (const { shape } of tufts) line(ctx, shape, INK, 3.4);
  for (const { shape, spine } of tufts) {
    ctx.fillStyle = RAID.cream[4];
    ctx.fill(shape);
    inside(ctx, shape, () => {
      // Shaded under, and combed along.
      const lay = (off: number, color: string, wide: number) =>
        line(
          ctx,
          through(spine.map(({ x, y, r }) => ({ x, y: y + r * off }))),
          color,
          wide,
        );
      lay(1, alpha(RAID.cream[1], 0.75), 3.4);
      lay(0.35, alpha(RAID.cream[2], 0.9), 0.9);
      lay(-0.25, alpha(RAID.cream[2], 0.8), 0.8);
      lay(-0.75, RAID.cream[5], 1.8);
    });
  }
}
/** The nose, and the short lines under it. */
export function paintSternMouth(ctx: Ctx) {
  const { x, y, wide } = on(0, -10.5),
    nose = new Path2D();
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(0.3 + 0.7 * wide, 1);
  nose.moveTo(0, 4.6);
  nose.bezierCurveTo(-3.4, 3.8, -9.6, 0.8, -8.4, -2.4);
  nose.bezierCurveTo(-7, -4.6, 7, -4.6, 8.4, -2.4);
  nose.bezierCurveTo(9.6, 0.8, 3.4, 3.8, 0, 4.6);
  line(ctx, nose, INK, 2.2);
  ctx.fillStyle = "#e08d84";
  ctx.fill(nose);
  dot(ctx, -2.6, -2.2, 3.2, 1.1, "#ffdcd2", -0.1);
  dot(ctx, -4.6, 0.6, 1.5, 0.95, "#5a231d", 0.45);
  dot(ctx, 4.6, 0.6, 1.5, 0.95, "#5a231d", -0.45);
  ctx.restore();
  const drawn = (places: [number, number][], thick: number, color = INK) =>
    line(ctx, through(places.map(([u, v]) => on(u, v))), color, thick);
  drawn(
    [
      [0, -15],
      [0, -21.5],
    ],
    1.9,
  );
  drawn(
    [
      [-10.5, -28.2],
      [-8, -24.6],
      [-4, -22.2],
      [0, -21.5],
      [4, -22.2],
      [8, -24.6],
      [10.5, -28.2],
    ],
    2.6,
  );
  // The lip pushed up under it.
  drawn(
    [
      [-4, -29.6],
      [0, -28.6],
      [4, -29.6],
    ],
    1.3,
    alpha(INK, 0.45),
  );
}
function cheeks(ctx: Ctx) {
  for (const side of [-1, 1]) {
    const { x, y, wide } = on(33 * side, -17),
      rx = 5 + 11 * wide;
    wash(ctx, x, y, rx, 11, alpha(BLUSH, 0.72), alpha(BLUSH, 0));
    if (side > 0) continue;
    for (const [u, v] of [
      [-4, -3],
      [0.5, -4],
      [5, -3],
    ])
      line(
        ctx,
        through([
          { x: x + u, y: y + v },
          { x: x + u - 1.6, y: y + v + 3.4 },
        ]),
        alpha("#ffd3c4", 0.75),
        1.1,
      );
  }
}
export function paintSternEyes(ctx: Ctx) {
  cheeks(ctx);
  for (const eye of eyes()) {
    openEye(
      ctx,
      eye,
      {
        lid: 0.44,
        tilt: 0.66,
        lower: 0.06,
        pupil: 0.86,
        glance: 0.06,
        drop: 0.12,
      },
      {
        skin: RAID.face,
        iris: RAID.iris,
        gleam: "#fffdf4",
        dark: "#1b0d08",
        sky: "#bfe4ff",
      },
    );
    brow(ctx, eye);
  }
}
