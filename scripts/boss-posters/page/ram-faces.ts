// Four angry faces for Cragmuff's poster, to choose one from: a cute animal in a
// rage, drawn as a cartoon with few lines. Each is laid on his own skull; the
// one picked goes into his rig, and this file goes.
import {
  dot,
  inside,
  line,
  through,
  wash,
  type Ctx,
} from "../../../apps/client/src/boss-redesign/kit/brush";
import { alpha, tone } from "../../../apps/client/src/boss-redesign/kit/color";
import {
  openEye,
  type Eye,
  type Look,
} from "../../../apps/client/src/boss-redesign/kit/eye";
import type { Pt } from "../../../apps/client/src/boss-redesign/kit/view";
import { eyesIn } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/features";
import { onSkull } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/on-skull";
import { RAID } from "../../../apps/client/src/boss-redesign/cragmuff-crowned/palette";

export type Face = "puffed" | "gritted" | "tantrum" | "glower";

/** The three-quarter view, and the side turned from us in it. */
const VIEW = 1,
  FAR = 1,
  INK = RAID.line,
  CREAM = "#fff6e6",
  MOUTH = "#5a1d1e",
  TONGUE = "#ef8d86",
  BLUSH = "#f0644e";
const on = (x: number, y: number) => onSkull(VIEW, x, y);

/** Along a brow from its nose end (0) to its outer end (1): over the eye's middle, of its size, and half how thick. */
type Brow = { from: Pt; bend: Pt; to: Pt; thick: number };
interface Set {
  /** The near eye, then the far one. */
  eyes: [Look, Look] | "shut";
  brow: Brow;
}
const LOOKS: Record<Face, Set> = {
  puffed: {
    eyes: [
      { lid: 0.16, tilt: 0.5, lower: 0.12, pupil: 0.92, drop: 0.02 },
      { lid: 0.16, tilt: 0.5, lower: 0.12, pupil: 0.92, drop: 0.02 },
    ],
    brow: {
      from: { x: -1.08, y: 0.42 },
      bend: { x: -0.1, y: 1.34 },
      to: { x: 0.9, y: 1.62 },
      thick: 0.27,
    },
  },
  gritted: {
    eyes: [
      { lid: 0.34, tilt: 0.34, lower: 0.42, pupil: 0.86, drop: -0.02 },
      { lid: 0.1, tilt: 0.36, lower: 0.08, pupil: 0.86, drop: 0.02 },
    ],
    brow: {
      from: { x: -1.08, y: 0.4 },
      bend: { x: -0.1, y: 1.28 },
      to: { x: 0.92, y: 1.5 },
      thick: 0.29,
    },
  },
  tantrum: {
    eyes: "shut",
    brow: {
      from: { x: -1.05, y: 0.34 },
      bend: { x: -0.1, y: 1.24 },
      to: { x: 0.9, y: 1.5 },
      thick: 0.27,
    },
  },
  glower: {
    eyes: [
      { lid: 0.46, tilt: 0.12, lower: 0.04, pupil: 0.62, drop: 0.12 },
      { lid: 0.46, tilt: 0.12, lower: 0.04, pupil: 0.62, drop: 0.12 },
    ],
    brow: {
      from: { x: -1.12, y: 0.3 },
      bend: { x: -0.1, y: 0.72 },
      to: { x: 1.0, y: 0.62 },
      thick: 0.34,
    },
  },
};

/** The far one narrower, its inner corner kept, so all of it is on his face. */
const eyes = (): Eye[] =>
  eyesIn(VIEW).map((eye) => {
    const k = eye.side === FAR ? 0.8 : 1.06,
      w = eye.w * k;
    return {
      ...eye,
      w,
      h: eye.h * 1.06,
      at: { ...eye.at, x: eye.at.x + (w - eye.w) * eye.out },
      lashes: [],
    };
  });
/** Thick and round-ended, one soft roll of wool. The far one stops on his face. */
function brow(ctx: Ctx, eye: Eye, { from, bend, to, thick }: Brow) {
  const { at, w, h, out } = eye,
    STEPS = 48,
    CURLS = 5,
    ends = out === FAR ? 0.8 : 1,
    spots = Array.from({ length: STEPS + 1 }, (_, i) => {
      const t = i / STEPS,
        k = t * ends,
        mix = (a: number, b: number, c: number) =>
          a * (1 - k) ** 2 + 2 * b * k * (1 - k) + c * k * k,
        curl = Math.abs(Math.sin(t * Math.PI * CURLS));
      return {
        x: at.x + mix(from.x, bend.x, to.x) * w * out,
        y: at.y - mix(from.y, bend.y, to.y) * h,
        r: thick * h * (1 - 0.5 * t ** 1.6) * (0.86 + 0.2 * curl),
      };
    });
  for (const { x, y, r } of spots) dot(ctx, x, y, r + 1.8, r + 1.8, INK);
  for (const { x, y, r } of spots) dot(ctx, x, y, r, r, RAID.cream[3]);
  for (const { x, y, r } of spots)
    dot(ctx, x, y - r * 0.22, r * 0.84, r * 0.74, RAID.cream[5]);
  for (let n = 0; n < CURLS - 1; n++) {
    const { x, y, r } = spots[Math.round(((n + 0.5) / CURLS) * STEPS)];
    line(
      ctx,
      through([
        { x: x - r * 0.45, y: y + r * 0.05 },
        { x, y: y + r * 0.42 },
        { x: x + r * 0.45, y: y + r * 0.05 },
      ]),
      RAID.cream[2],
      1.1,
    );
  }
}
/** Screwed shut, its point to the nose, and tears flying off its corner. */
function shutEye(ctx: Ctx, { at, w, h, out }: Eye) {
  const p = (u: number, up: number): Pt => ({
    x: at.x + u * w * out,
    y: at.y - up * h,
  });
  line(
    ctx,
    through([
      p(0.86, 0.34),
      p(0.3, 0.22),
      p(-0.35, 0.02),
      p(-0.74, -0.24),
      p(-0.25, -0.36),
      p(0.3, -0.46),
      p(0.8, -0.62),
    ]),
    INK,
    4.2,
  );
  for (const [u, up, big] of [
    [1.3, 0.1, 1],
    [1.42, -0.62, 0.72],
  ]) {
    const tear = p(u, up);
    if (out === FAR && big < 1) continue;
    dot(ctx, tear.x, tear.y, 5.6 * big, 4.2 * big, INK, 0.5 * out);
    dot(ctx, tear.x, tear.y, 4.1 * big, 2.8 * big, "#8fd8ff", 0.5 * out);
    dot(ctx, tear.x - 1, tear.y - 1, 1.3 * big, 0.9 * big, "#ffffff");
  }
}
export function paintFaceEyes(ctx: Ctx, face: Face) {
  const set = LOOKS[face],
    hot = face === "tantrum" ? 0.75 : 0.55;
  // The near cheek only: the far one is round the bend. Blown up, they have their own.
  if (face !== "puffed") {
    const cheek = on(-30, -19);
    wash(ctx, cheek.x, cheek.y, 14, 9.5, alpha(BLUSH, hot), alpha(BLUSH, 0));
  }
  eyes().forEach((eye) => {
    if (set.eyes === "shut") shutEye(ctx, eye);
    else
      openEye(ctx, eye, set.eyes[eye.out === FAR ? 1 : 0], {
        skin: RAID.face,
        iris: RAID.iris,
        gleam: "#fffdf4",
        dark: "#1b0d08",
        sky: "#a9e2ff",
      });
    brow(ctx, eye, set.brow);
  });
}

/** A closed shape through places on his skin. */
function patch(places: [number, number][]): Path2D {
  const shape = through(places.map(([x, y]) => on(x, y)));
  shape.closePath();
  return shape;
}
/** Round a middle on his skin: half as wide and as high as this, `square` for flatter sides, `sag` for corners pulled down. */
function round(
  x: number,
  y: number,
  w: number,
  h: number,
  square = 1,
  sag = 0,
) {
  return patch(
    Array.from({ length: 41 }, (_, i): [number, number] => {
      const a = (i / 40) * Math.PI * 2,
        c = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** square,
        s = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** square;
      return [x + w * c, y + h * s - sag * c * c];
    }),
  );
}
const across = (places: [number, number][], thick: number, ctx: Ctx) =>
  line(ctx, through(places.map(([x, y]) => on(x, y))), INK, thick);
/** From the nose to the lip. */
const cleft = (ctx: Ctx, lip: number) =>
  across(
    [
      [0, -19.5],
      [0, lip],
    ],
    1.9,
    ctx,
  );

/** Blown up out of his face: skin like the rest, drawn only where it stands out. */
function balloonCheek(ctx: Ctx, side: 1 | -1) {
  const { x, y } = on(side * (side === FAR ? 19 : 20), -27),
    [rx, ry] = side === FAR ? [12, 14] : [17, 15],
    ball = new Path2D(),
    edge = new Path2D();
  ball.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  // Open toward the eye, where it runs into his face.
  if (side === FAR) edge.ellipse(x, y, rx, ry, 0, -1.25, 2.3);
  else edge.ellipse(x, y, rx, ry, 0, -0.35, 3.3);
  inside(ctx, ball, () => {
    wash(
      ctx,
      x,
      y,
      rx * 1.25,
      ry * 1.25,
      tone(RAID.face, 0.68),
      tone(RAID.face, 0.68, 0),
      0,
      0.72,
    );
    wash(
      ctx,
      x,
      y + ry * 0.95,
      rx * 1.1,
      ry * 0.6,
      alpha(RAID.face[1], 0.65),
      alpha(RAID.face[1], 0),
    );
    wash(
      ctx,
      x,
      y + 1,
      rx * 0.9,
      ry * 0.75,
      alpha(BLUSH, 0.72),
      alpha(BLUSH, 0),
    );
    dot(
      ctx,
      x - rx * 0.36,
      y - ry * 0.42,
      rx * 0.24,
      ry * 0.15,
      "rgb(255 240 226 / 0.8)",
      -0.45,
    );
  });
  line(ctx, edge, INK, 2.4);
}
function openMouth(ctx: Ctx, shape: Path2D, fill: string, more: () => void) {
  ctx.fillStyle = fill;
  ctx.fill(shape);
  inside(ctx, shape, more);
  ctx.lineJoin = "round";
  line(ctx, shape, INK, 2.5);
}
const MOUTHS: Record<Face, (ctx: Ctx) => void> = {
  puffed(ctx) {
    balloonCheek(ctx, FAR);
    balloonCheek(ctx, -1);
    cleft(ctx, -24);
    across(
      [
        [-5, -29],
        [-2.8, -26.4],
        [-0.4, -28.8],
        [2, -26.4],
        [4.4, -29],
      ],
      2.6,
      ctx,
    );
  },
  gritted(ctx) {
    cleft(ctx, -22);
    openMouth(ctx, round(0, -26.5, 17, 7, 0.5, 4.5), CREAM, () => {
      // One white band: soft, thin gaps.
      for (const x of [-11, -5.5, 0, 5.5, 11])
        line(
          ctx,
          through([-16, -28, -40].map((y) => on(x, y))),
          alpha("#b98a6a", 0.75),
          1.2,
        );
    });
    for (const side of [-1, 1])
      across(
        [
          [side * 20, -26],
          [side * 21.8, -30],
          [side * 20.6, -34],
        ],
        1.9,
        ctx,
      );
  },
  tantrum(ctx) {
    cleft(ctx, -20.5);
    openMouth(ctx, round(0, -31.6, 15, 11.6, 0.8, 0.6), MOUTH, () => {
      const { x, y } = on(0, -42.5);
      dot(ctx, x, y, 12, 9, TONGUE);
      dot(ctx, x - 1.5, y - 3, 4.5, 1.6, "#ffb9ae", -0.1);
    });
  },
  glower(ctx) {
    cleft(ctx, -23.5);
    // Two flat teeth under the lip, by the corner pulled down.
    for (const x of [-9, -2.4]) {
      const tooth = round(x, -29.9 + (x + 9) * 0.24, 3.2, 4.2, 0.45);
      ctx.fillStyle = CREAM;
      ctx.fill(tooth);
      line(ctx, tooth, INK, 1.6);
    }
    across(
      [
        [-16, -31.5],
        [-12, -26.8],
        [-5, -23.8],
        [2, -23.6],
        [9, -25],
        [13, -25],
      ],
      2.7,
      ctx,
    );
  },
};
export const paintFaceMouth = (ctx: Ctx, face: Face) => MOUTHS[face](ctx);
