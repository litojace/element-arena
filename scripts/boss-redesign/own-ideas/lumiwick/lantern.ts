// What both ideas for Lumiwick share: a sky lantern of paper on bamboo ribs,
// its face, its streamers for arms and the heart that hangs at its hem.
import {
  edgesOf,
  inside,
  line,
  linear,
  radial,
  ribbon,
  through,
  type Ctx,
  type Node,
} from "../../../../apps/client/src/boss-redesign/kit/brush";
import {
  clamp,
  smooth,
  tone,
  type Rgb,
} from "../../../../apps/client/src/boss-redesign/kit/color";
import { rough } from "../../../../apps/client/src/boss-redesign/kit/noise";
import {
  blend,
  tones,
} from "../../../../apps/client/src/boss-redesign/kit/solid";
import type {
  Pt,
  Vec,
} from "../../../../apps/client/src/boss-redesign/kit/view";
import type { Field } from "../../inkpurr-ideas/field";
import type { Hit } from "../../inkpurr-ideas/march";
import type { EyeColors } from "../shared/face";
import { added, type Lit } from "../shared/light";
import { heartOf, sparkle } from "../shared/paint";

export const LINE = "#3d0f0a";
export const BRASS = tones([
  "#5a2a08",
  "#a4600f",
  "#e2a02a",
  "#ffd766",
  "#fff6cc",
]);
export const EYES: EyeColors = {
  line: LINE,
  iris: ["#7a3206", "#d9780f", "#ffe26a"],
  pupil: "#2a0a04",
  lid: "#c4421a",
  crease: "#ffb060",
};

/** A lantern's skin: how wide it is at each height, puffed between its ribs. */
export interface Skin {
  foot: number;
  top: number;
  radius(y: number): number;
  /** Upright seams round it, or level hoops up it. */
  ribs: number;
  level?: boolean;
}
const roundRib = (x: number, z: number, ribs: number) =>
  // One rib to each side of the face, none through it.
  Math.abs(Math.cos((Math.atan2(x, z) * ribs) / 2));
/** How far from the nearest rib, 0 on it and 1 between two. */
const between = (skin: Skin, x: number, y: number, z: number) =>
  skin.level
    ? Math.abs(
        Math.sin(
          ((y - skin.foot) / (skin.top - skin.foot)) * skin.ribs * Math.PI,
        ),
      )
    : roundRib(x, z, skin.ribs);
export const lanternOf = (skin: Skin): Field => {
  const { foot, top, radius } = skin;
  return (x, y, z) => {
    const h = clamp(y, foot, top),
      puff =
        0.97 + (skin.level ? 0.075 : 0.045) * between(skin, x, h, z) ** 0.6,
      side = Math.hypot(x, z) - radius(h) * puff;
    return Math.max(side * 0.62, foot - y, y - top);
  };
};
export interface Paper {
  /** Its colors from shade to light. */
  tone: (light: number) => Rgb;
  /** Where the fire is, how far its light carries, and how strong it is. */
  fire: Vec;
  carries: number;
  strong: number;
}
const GLOW: Rgb = [255, 232, 150];
/** Paper with a fire near it: creased, thin, lit through. */
export function paperAt(hit: Hit, lit: Lit, skin: Skin, paper: Paper): Rgb {
  const { x, y, z } = hit.p,
    crease = rough({ x: x * 0.07, y: y * 0.1, z: z * 0.07 }, 3) - 0.5,
    fold = Math.abs(
      rough({ x: x * 0.045, y: y * 0.06, z: z * 0.045 }, 9) - 0.5,
    ),
    far = Math.hypot(x - paper.fire.x, y - paper.fire.y, z - paper.fire.z),
    through =
      Math.exp(-Math.max(0, far - 40) / paper.carries) *
      paper.strong *
      (0.45 + 0.55 * clamp(hit.seen.z)),
    rib = smooth(0.3, 0.05, between(skin, x, y, z));
  let c = paper.tone(0.2 + lit.light * 0.66 + through * 0.42 + crease * 0.22);
  c = added(c, GLOW, through * 0.55);
  // A sharp fold here and there catches the light on one side.
  c = added(c, [255, 236, 190], smooth(0.03, 0, fold) * 0.08);
  // The bamboo shows through as a shadow.
  return blend(c, paper.tone(0), rib * 0.42);
}

const STREAMER = ["#7c120e", "#b3201a", "#e23c22", "#ff7a3c", "#ffb765"];
/** One flat paper streamer along a curve, its cut end forked. */
export function paintStreamer(
  ctx: Ctx,
  points: (Pt & { w: number })[],
  { forked = true } = {},
) {
  // Smooth the run.
  const nodes: Node[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const pick = (j: number) => points[clamp(j, 0, points.length - 1)],
      [a, b, c, d] = [pick(i - 1), pick(i), pick(i + 1), pick(i + 2)];
    for (let s = 0; s < 12; s++) {
      const t = s / 12,
        of = (key: "x" | "y" | "w") =>
          0.5 *
          (2 * b[key] +
            (c[key] - a[key]) * t +
            (2 * a[key] - 5 * b[key] + 4 * c[key] - d[key]) * t * t +
            (3 * b[key] - a[key] - 3 * c[key] + d[key]) * t ** 3);
      nodes.push({ x: of("x"), y: of("y"), w: of("w") });
    }
  }
  nodes.push(points[points.length - 1]);
  const [left, right] = edgesOf(nodes),
    shape = new Path2D(),
    end = nodes[nodes.length - 1],
    before = nodes[nodes.length - 5];
  for (const p of left) shape.lineTo(p.x, p.y);
  if (forked) shape.lineTo(before.x, before.y);
  else shape.lineTo(end.x, end.y);
  for (const p of [...right].reverse()) shape.lineTo(p.x, p.y);
  shape.closePath();
  line(ctx, shape, LINE, 4.2);
  inside(ctx, shape, () => {
    // Lit where it lies back to the light, dark where it turns under.
    for (let i = 0; i < nodes.length - 1; i++) {
      const a = nodes[i],
        b = nodes[i + 1],
        way = Math.atan2(b.y - a.y, b.x - a.x),
        color = tone(
          STREAMER,
          0.52 + 0.3 * Math.cos(way * 2 - 0.5) + 0.12 * Math.sin(i * 0.35),
        );
      // Wider than the paper, so no gap opens round the outside of a bend.
      line(ctx, through([a, b]), color, a.w * 3);
    }
  });
  // Gold along both hems.
  inside(ctx, shape, () => {
    for (const side of [left, right]) line(ctx, through(side), "#ffcf5a", 3.4);
  });
}
/** One brow, thick at its inner end. */
export function paintBrow(ctx: Ctx, from: Pt, mid: Pt, to: Pt, thick = 3.4) {
  const nodes = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12,
      u = 1 - t;
    return {
      x: u * u * from.x + 2 * u * t * mid.x + t * t * to.x,
      y: u * u * from.y + 2 * u * t * mid.y + t * t * to.y,
      w: thick * (1 - t * 0.75) * Math.min(1, 0.55 + t * 4),
    };
  });
  const brow = ribbon(nodes);
  ctx.fillStyle = LINE;
  ctx.fill(brow);
  line(ctx, brow, LINE, 1.2);
}
/** Its heart, a hot glass charm on a cord, with a tassel under it. */
export function paintCharm(ctx: Ctx, spot: Pt, tassel = true) {
  ctx.save();
  ctx.translate(spot.x, spot.y);
  if (tassel) {
    const threads = new Path2D();
    threads.moveTo(-4.5, 16);
    threads.bezierCurveTo(-9, 24, -10, 32, -11, 40);
    threads.quadraticCurveTo(0, 45, 11, 39);
    threads.bezierCurveTo(9, 30, 8, 24, 4.5, 16);
    threads.closePath();
    line(ctx, threads, LINE, 4.2);
    ctx.fillStyle = linear(ctx, { x: -10, y: 0 }, { x: 11, y: 0 }, [
      [0, "#ff8a4a"],
      [0.4, "#e23c22"],
      [1, "#8f1712"],
    ]);
    ctx.fill(threads);
    inside(ctx, threads, () => {
      for (const x of [-6, -2, 2, 6]) {
        const thread = new Path2D();
        thread.moveTo(x * 0.5, 16);
        thread.quadraticCurveTo(x, 28, x * 1.35, 46);
        line(ctx, thread, "rgba(94,12,10,0.6)", 1.1);
      }
      ctx.fillStyle = "#ffcf5a";
      ctx.fillRect(-12, 19.5, 24, 3);
    });
  }
  const setting = heartOf(16.5),
    glass = heartOf(11.5);
  line(ctx, setting, LINE, 4.2);
  ctx.fillStyle = linear(ctx, { x: -12, y: -14 }, { x: 10, y: 16 }, [
    [0, "#fff2ae"],
    [0.5, "#eba62c"],
    [1, "#9a560c"],
  ]);
  ctx.fill(setting);
  line(ctx, glass, "#7a3206", 2);
  ctx.fillStyle = radial(ctx, { x: 0, y: 2 }, 14, [
    [0, "#fffbe2"],
    [0.45, "#ffd45e"],
    [1, "#ff7a2a"],
  ]);
  ctx.fill(glass);
  sparkle(ctx, { x: -4.5, y: -4.5 }, 4.6);
  ctx.restore();
}
