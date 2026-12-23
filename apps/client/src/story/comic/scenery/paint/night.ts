/**
 * Night light over a painting (docs/story-scenery.md, "Night, and lamps
 * that catch"). A painter draws a scene once, by plain daylight; here it is
 * lit twice: by the moon alone (the unlit picture), and by the moon and its
 * lanterns. The second ships as an overlay holding only what the lanterns
 * change, so the comic fades it in over the first and a lantern catches.
 * Opacity 1 of the overlay is the lit scene, to the pixel; anything between
 * is an honest mix of the two. Build-time only.
 */
import { clamp01, css, type Ctx, type RGB } from "./brush";
import { GARDEN } from "./gardens-palette";

/** A flame: where it burns and what it throws light on. */
export interface Lamp {
  /** The flame, in the picture's units. */
  x: number;
  y: number;
  /** How far its light reaches on what stands round it. */
  reach: number;
  /** Its pool on the ground, an ellipse; none for a window high up. */
  pool?: { x: number; y: number; rx: number; ry: number };
  /** 1: a stone lantern. Less for a small paper one. */
  power: number;
  /** The radius of the glow in the air round it. */
  halo: number;
  /** Draws what shines by itself (paper, a flame) in its final colours. */
  shine(c: Ctx): void;
}

type Light = readonly [number, number, number];
/** What the moon leaves of a colour: cool and violet, never black. */
const MOON: Light = [0.5, 0.5, 0.84];
/** A colour by the moon alone, for what is painted straight to a picture. */
export const moonlit = (col: RGB): RGB => [
  col[0] * MOON[0],
  col[1] * MOON[1],
  col[2] * MOON[2],
];
/** What a lantern adds, times how near it is: amber. */
const LAMP: Light = [1.2, 0.86, 0.36];
/**
 * How much of the moon a lamp at full strength drowns: near it a surface is
 * amber, and only at its light's edge does it turn violet. The two simply
 * added came out pink.
 */
const DROWNED = 0.8;

/**
 * The lamps of a scene, as its painter comes to them. The painter calls
 * `add` where the lamp stands in the paint order; when that lamp's group is
 * the one being lit it shines there and then, so what is painted after it
 * stands in front of its light.
 */
export class Lamps<Group extends string> {
  readonly lit: Lamp[] = [];
  constructor(
    private readonly c: Ctx,
    private readonly shining: ReadonlySet<Group>,
  ) {}
  /** Whether a group burns now: for a painter that lights a sheet of its own. */
  burns(group: Group) {
    return this.shining.has(group);
  }
  add(group: Group, ...lamps: Lamp[]) {
    if (!this.burns(group)) return;
    for (const lamp of lamps) lamp.shine(this.c);
    this.lit.push(...lamps);
  }
}

export interface NightScene<Group extends string = string> {
  w: number;
  h: number;
  /** The scene by daylight, see-through where the layer behind shows. */
  daylight(c: Ctx, lamps: Lamps<Group>): void;
  /** Lamps that burn in the unlit picture too (cats' eyes, a last flame). */
  always?: readonly Group[];
  /** How bright the moon is at a point, 1 = plain; for a shaded corner. */
  moon?(x: number, y: number): number;
}

function canvasLike(c: Ctx, k: number, w: number, h: number) {
  const canvas = c.canvas.ownerDocument.createElement("canvas");
  canvas.width = Math.round(w * k);
  canvas.height = Math.round(h * k);
  const g = canvas.getContext("2d", { willReadFrequently: true });
  if (!g) throw new Error(`night: no 2D context for ${w}×${h}`);
  g.setTransform(k, 0, 0, k, 0, 0);
  return g;
}
const pixels = (g: Ctx) =>
  g.getImageData(0, 0, g.canvas.width, g.canvas.height);
const free = (g: Ctx) => {
  g.canvas.width = g.canvas.height = 0;
};

/** The scene painted with some groups shining in place. */
function painting<G extends string>(
  c: Ctx,
  scene: NightScene<G>,
  k: number,
  groups: readonly G[],
) {
  const g = canvasLike(c, k, scene.w, scene.h);
  const lamps = new Lamps<G>(g, new Set(groups));
  scene.daylight(g, lamps);
  const data = pixels(g);
  free(g);
  return { data, lamps: lamps.lit };
}

/** The daylight painting is slow and every picture starts from it: keep it. */
const plain = new WeakMap<object, Map<number, ImageData>>();
function daylight<G extends string>(c: Ctx, scene: NightScene<G>, k: number) {
  const kept = plain.get(scene) ?? new Map<number, ImageData>();
  plain.set(scene, kept);
  const data = kept.get(k) ?? painting(c, scene, k, []).data;
  kept.set(k, data);
  return data;
}

/** How strongly the lamps light each pixel, 0 to 255 for 0 to `LAMP_MAX`. */
const LAMP_MAX = 1.6;
function lampMap(
  c: Ctx,
  scene: { w: number; h: number },
  lamps: readonly Lamp[],
  k: number,
) {
  const g = canvasLike(c, k, scene.w, scene.h);
  g.fillStyle = "#000";
  g.fillRect(0, 0, scene.w, scene.h);
  g.globalCompositeOperation = "lighter";
  const spill = (
    x: number,
    y: number,
    rx: number,
    ry: number,
    strength: number,
  ) => {
    if (rx <= 0 || ry <= 0) return;
    g.save();
    g.translate(x, y);
    g.scale(1, ry / rx);
    const fall = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    // Falls off fast near the flame, then trails away to nothing.
    for (const [at, a] of [
      [0, 1],
      [0.12, 0.8],
      [0.3, 0.48],
      [0.55, 0.2],
      [0.8, 0.05],
      [1, 0],
    ] as const) {
      const v = Math.round((255 * strength * a) / LAMP_MAX);
      fall.addColorStop(at, `rgb(${v},${v},${v})`);
    }
    g.fillStyle = fall;
    g.fillRect(-rx, -rx, rx * 2, rx * 2);
    g.restore();
  };
  for (const { x, y, reach, pool, power } of lamps) {
    spill(x, y, reach, reach, power * 0.75);
    if (pool) spill(pool.x, pool.y, pool.rx, pool.ry, power);
  }
  const map = pixels(g);
  free(g);
  return map;
}

/** The scene under the moon and the lamps of `groups`, as pixels. */
function lightScene<G extends string>(
  c: Ctx,
  scene: NightScene<G>,
  k: number,
  groups: readonly G[],
) {
  const day = daylight(c, scene, k);
  const { data: shining, lamps } = groups.length
    ? painting(c, scene, k, groups)
    : { data: day, lamps: [] };
  const lamp = lamps.length ? lampMap(c, scene, lamps, k) : undefined;
  const out = new ImageData(day.width, day.height);
  const d = day.data,
    s = shining.data,
    o = out.data;
  for (let y = 0, i = 0; y < out.height; y++)
    for (let x = 0; x < out.width; x++, i += 4) {
      const m = scene.moon?.(x / k, y / k) ?? 1;
      const near = lamp ? (lamp.data[i] / 255) * LAMP_MAX : 0;
      // Where a lamp shines and nothing covers it, its own colours show.
      const own = clamp01(
        Math.max(
          Math.abs(s[i] - d[i]),
          Math.abs(s[i + 1] - d[i + 1]),
          Math.abs(s[i + 2] - d[i + 2]),
          Math.abs(s[i + 3] - d[i + 3]),
        ) / 30,
      );
      for (let ch = 0; ch < 3; ch++) {
        const moon = MOON[ch] * m * (1 - DROWNED * clamp01(near * 1.3));
        const under = d[i + ch] * (moon + LAMP[ch] * near);
        o[i + ch] = under + (s[i + ch] - under) * own;
      }
      o[i + 3] = s[i + 3];
    }
  return { data: out, lamps };
}

/** Paint the scene by moonlight, only its `always` lamps burning. */
export function paintMoonlit<G extends string>(c: Ctx, scene: NightScene<G>) {
  const k = c.getTransform().a;
  const g = canvasLike(c, k, scene.w, scene.h);
  g.putImageData(lightScene(c, scene, k, scene.always ?? []).data, 0, 0);
  c.drawImage(g.canvas, 0, 0, scene.w, scene.h);
  free(g);
}

/**
 * Paint only what one group of lamps adds to the moonlit scene: laid over
 * it, it is the scene with those lamps lit. Returns the lamps it lit.
 */
export function paintLamplight<G extends string>(
  c: Ctx,
  scene: NightScene<G>,
  group: G,
): readonly Lamp[] {
  const k = c.getTransform().a;
  const always = scene.always ?? [];
  const dark = lightScene(c, scene, k, always).data;
  const { data: lit, lamps } = lightScene(c, scene, k, [...always, group]);
  // The overlay: the least paint that turns the dark pixel into the lit one.
  const over = new ImageData(dark.width, dark.height);
  for (let i = 0; i < lit.data.length; i += 4) {
    const solid = lit.data[i + 3] / 255;
    if (!solid) continue;
    let a = 0;
    for (let ch = 0; ch < 3; ch++) {
      const from = dark.data[i + ch],
        to = lit.data[i + ch];
      const need = to > from ? (to - from) / (255 - from) : (from - to) / from;
      if (need > a) a = need;
    }
    if (a < 0.012) continue;
    for (let ch = 0; ch < 3; ch++) {
      const from = dark.data[i + ch];
      over.data[i + ch] = from + (lit.data[i + ch] - from) / a;
    }
    over.data[i + 3] = 255 * a * solid;
  }
  const g = canvasLike(c, k, scene.w, scene.h);
  g.putImageData(over, 0, 0);
  // The glow in the damp night air, over whatever is behind.
  for (const { x, y, halo, power } of lamps) {
    if (halo <= 0) continue;
    const glow = g.createRadialGradient(x, y, 0, x, y, halo);
    const p = clamp01(power);
    glow.addColorStop(0, css(GARDEN.amber, 0.42 * p));
    glow.addColorStop(0.35, css(GARDEN.amber, 0.15 * p));
    glow.addColorStop(1, css(GARDEN.amberDeep, 0));
    g.fillStyle = glow;
    g.fillRect(x - halo, y - halo, halo * 2, halo * 2);
  }
  c.drawImage(g.canvas, 0, 0, scene.w, scene.h);
  free(g);
  return lamps;
}
