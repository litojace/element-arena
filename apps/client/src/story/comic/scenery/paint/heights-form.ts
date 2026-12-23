/**
 * How anything solid in Dozy Heights is painted: its colour, a little grain,
 * the sun on one side and shade on the other (heights-light.ts), and the
 * dens' pen round it. Every house, post and plank goes through here, so the
 * whole town turns to one sun.
 */
import {
  bloom,
  css,
  fbm,
  hash01,
  ink,
  mix,
  shadowLayer,
  texture,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { HEIGHTS, type HeightsLight } from "./heights-light";

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface FormLook {
  /** Grain: how strong (0..1), and its size in units. */
  grain?: number;
  cell?: number;
  /** Wood: its grain runs along this slope (rise over run); null, no wood. */
  wood?: number | "upright";
  /** How far the sun and the shade reach round it (1 a full round body). */
  round?: number;
  /** The outline's width in den units and its strength; 0 none. */
  line?: number;
  lineAlpha?: number;
  /** Distance: how far its colours pale into the haze. */
  far?: number;
  seed?: number;
  /** Painted inside the form after its body, before the light (a pattern). */
  pattern?: (c: Ctx) => void;
}

/** The grain at a point: mottled plaster and cloth, or wood's long fibres. */
function grainAt(x: number, y: number, seed: number, wood?: FormLook["wood"]) {
  if (wood === undefined) return fbm(x / 26, y / 22, seed, 3) - 0.5;
  const steep = wood === "upright" ? 0 : Math.hypot(1, wood);
  const [along, across] =
    wood === "upright"
      ? [y, x]
      : [(x + y * wood) / steep, (y - x * wood) / steep];
  const wander = fbm(along / 150, across / 40, seed + 1, 2) * 4;
  return (fbm(along / 190, (across + wander) / 3.2, seed, 3) - 0.5) * 0.9;
}

/** Paint the shape `path` traces: body, grain, pattern, light, outline. */
export function form(
  c: Ctx,
  path: (c: Ctx) => void,
  box: Box,
  col: RGB,
  light: HeightsLight,
  look: FormLook = {},
) {
  const {
    grain = 0.5,
    cell = 2,
    wood,
    round = 1,
    line = 2.2,
    lineAlpha = 0.7,
    far = 0,
    seed = 1,
    pattern,
  } = look;
  c.save();
  path(c);
  c.fillStyle = css(mix(col, light.haze, far));
  c.fill();
  path(c);
  c.clip();
  if (grain > 0)
    texture(c, box.x, box.y, box.w, box.h, cell, (x, y) => {
      const n = grainAt(x, y, seed, wood);
      const f = hash01(Math.floor(x / cell), Math.floor(y / cell) + seed) - 0.5;
      const v = n * 1.5 + f * 0.35;
      const a = Math.min(255, Math.abs(v) * 190 * grain);
      const to = v > 0 ? light.key : HEIGHTS.rockDeep;
      return [to[0], to[1], to[2], a * (1 - far)];
    });
  pattern?.(c);
  // The sun's side and the side away, across the form.
  const west = light.side < 0;
  const g = c.createLinearGradient(box.x, 0, box.x + box.w, 0);
  const sunny = css(light.key, 0.42 * round * (1 - far * 0.6));
  const away = css(light.fill, 0.5 * round * (1 - far * 0.6));
  g.addColorStop(0, west ? sunny : away);
  g.addColorStop(0.42, css(west ? light.key : light.fill, 0));
  g.addColorStop(0.55, css(west ? light.fill : light.key, 0));
  g.addColorStop(1, west ? away : sunny);
  c.fillStyle = g;
  c.fillRect(box.x, box.y, box.w, box.h);
  c.restore();
  if (line > 0) {
    path(c);
    ink(c, line, lineAlpha * (1 - far * 0.7));
  }
}

/** The shade things cast, violet at this hour, one layer under them all. */
export const duskShade = (c: Ctx, draw: (s: Ctx) => void, blur = 7) =>
  shadowLayer(c, draw, 0.4, blur, "44,28,86");

/**
 * Night over what is painted so far: its own colours, but dim and violet.
 * What gives light (a lamp, the moon) is painted after it.
 */
export function nightfall(c: Ctx, w: number, h: number, a: number) {
  c.save();
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = css(HEIGHTS.rockDeep, a);
  c.fillRect(0, 0, w, h);
  c.restore();
}

/** Where a low sun throws a thing's shade: along the ground, away from it. */
export function groundShade(
  s: Ctx,
  x: number,
  y: number,
  w: number,
  reach: number,
  light: HeightsLight,
) {
  s.beginPath();
  s.ellipse(
    x - light.side * (reach * 0.5),
    y,
    w * 0.55 + reach * 0.5,
    Math.max(3, w * 0.09),
    0,
    0,
    Math.PI * 2,
  );
  s.fill();
}

/** A lit lamp's glass and its small glow (painted last, over any shade). */
export function lampLight(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  light: HeightsLight,
) {
  if (light.lamps <= 0) return;
  bloom(c, x, y, r * 5, r * 4.4, HEIGHTS.lamp, 0.3 * light.lamps);
  bloom(c, x, y, r * 2.2, r * 2.2, HEIGHTS.lamp, 0.55 * light.lamps);
}

const boxOf = (pts: readonly (readonly [number, number])[]): Box => {
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  const x = Math.min(...xs),
    y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
};
/** A flat-sided form through `pts` (a board, a face of a box). */
export const solid = (
  c: Ctx,
  pts: readonly (readonly [number, number])[],
  col: RGB,
  light: HeightsLight,
  look: FormLook,
) => form(c, (p) => trace(p, pts), boxOf(pts), col, light, look);
