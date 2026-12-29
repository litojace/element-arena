/**
 * How anything solid in Coilworks is painted: its colour with a little
 * grain, the storm's blue on its left edge and yellow on its right
 * (coilworks-palette.ts), night between them and under it, and the dens' pen
 * round it. Every wall, roof, post and rail goes through here, so the whole
 * town stands in one light.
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
import { COIL, STORM, type StormLight } from "./coilworks-palette";

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export type Path = (c: Ctx) => void;

export interface FormLook {
  /** Grain: how strong (0..1), and its cell in units. */
  grain?: number;
  cell?: number;
  /** Brushed metal and planks: the grain runs along x ("along") or y. */
  brushed?: "along" | "upright";
  /** How far the two lights reach round it (1 a full round body). */
  round?: number;
  /** Shade toward its foot, 0..1. */
  foot?: number;
  /** The outline's width in den units (0: none). */
  line?: number;
  /** Distance: how far its colours sink into the haze. */
  far?: number;
  seed?: number;
  storm?: StormLight;
  /** Painted inside the form after its body, before the light. */
  pattern?: Path;
}

function grainAt(x: number, y: number, seed: number, b?: FormLook["brushed"]) {
  if (!b) return fbm(x / 24, y / 20, seed, 3) - 0.5;
  const [along, across] = b === "along" ? [x, y] : [y, x];
  return (fbm(along / 170, across / 3, seed, 3) - 0.5) * 0.9;
}

/** Paint the shape `path` traces: body, grain, pattern, lights, outline. */
export function form(
  c: Ctx,
  path: Path,
  box: Box,
  col: RGB,
  look: FormLook = {},
) {
  const {
    grain = 0.5,
    cell = 2,
    brushed,
    round = 1,
    foot = 0.35,
    line = 2.2,
    far = 0,
    seed = 1,
    storm = STORM,
    pattern,
  } = look;
  c.save();
  path(c);
  c.fillStyle = css(mix(col, COIL.haze, far));
  c.fill();
  path(c);
  c.clip();
  if (grain > 0)
    texture(c, box.x, box.y, box.w, box.h, cell, (x, y) => {
      const f = hash01(Math.floor(x / cell), Math.floor(y / cell) + seed) - 0.5;
      const v = grainAt(x, y, seed, brushed) * 1.5 + f * 0.3;
      const to = v > 0 ? COIL.steelLit : COIL.night;
      const a = Math.min(255, Math.abs(v) * 170 * grain) * (1 - far);
      return [to[0], to[1], to[2], a];
    });
  pattern?.(c);
  const near = 1 - far * 0.6;
  const g = c.createLinearGradient(box.x, 0, box.x + box.w, 0);
  g.addColorStop(0, css(COIL.west, 0.4 * round * storm.west * near));
  g.addColorStop(0.3, css(COIL.night, 0.12 * round));
  g.addColorStop(0.68, css(COIL.night, 0.16 * round));
  g.addColorStop(1, css(COIL.east, 0.34 * round * storm.east * near));
  c.fillStyle = g;
  c.fillRect(box.x, box.y, box.w, box.h);
  if (foot > 0) {
    const d = c.createLinearGradient(0, box.y, 0, box.y + box.h);
    d.addColorStop(0.25, css(COIL.night, 0));
    d.addColorStop(1, css(COIL.night, foot * near));
    c.fillStyle = d;
    c.fillRect(box.x, box.y, box.w, box.h);
  }
  c.restore();
  if (line > 0) {
    path(c);
    ink(c, line, 0.85 * (1 - far * 0.6));
  }
}

/** A rectangle, its corners rounded by `r`. */
export function slab(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  col: RGB,
  look: FormLook & { r?: number } = {},
) {
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(x, y, w, h, look.r ?? 0);
    },
    { x, y, w, h },
    col,
    look,
  );
}

/** A closed polygon. */
export function plate(
  c: Ctx,
  pts: readonly (readonly [number, number])[],
  col: RGB,
  look: FormLook = {},
) {
  const xs = pts.map(([x]) => x),
    ys = pts.map(([, y]) => y);
  const x = Math.min(...xs),
    y = Math.min(...ys);
  const box = { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
  form(c, (p) => trace(p, pts), box, col, look);
}

/**
 * The thickness behind a flat face: `path` swept back by (dx, dy), in the
 * face's color with less light on it. Paint it first, the face over it.
 */
export function thickness(
  c: Ctx,
  path: Path,
  col: RGB,
  [dx, dy]: readonly [number, number],
  line = 2.6,
) {
  const steps = Math.ceil(Math.hypot(dx, dy));
  const sweep = (each: () => void) => {
    for (let i = 0; i <= steps; i++) {
      c.save();
      c.translate((dx * i) / steps, (dy * i) / steps);
      path(c);
      each();
      c.restore();
    }
  };
  sweep(() => ink(c, line * 2, 1));
  c.fillStyle = css(col);
  sweep(() => c.fill());
}

/** The storm's shade on the ground: deep blue, one layer under everything. */
export const stormShade = (c: Ctx, draw: (s: Ctx) => void, blur = 9) =>
  shadowLayer(c, draw, 0.55, blur, "6,8,24");

/** A flat shade under a thing `w` wide whose foot is at (x, y). */
export function underfoot(s: Ctx, x: number, y: number, w: number) {
  s.beginPath();
  s.ellipse(x, y, w * 0.6, Math.max(3, w * 0.09), 0, 0, Math.PI * 2);
  s.fill();
}

/** The shade under something long or square: `w` wide, `d` deep, centered. */
export function footprint(s: Ctx, x: number, y: number, w: number, d: number) {
  trace(s, [
    [x - w * 0.5, y - d],
    [x + w * 0.5, y - d],
    [x + w * 0.5 + d * 0.5, y],
    [x - w * 0.5 - d * 0.5, y],
  ]);
  s.fill();
}

/** A lamp's or a coil's light round a point (painted over any shade). */
export function glowAt(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  col: RGB,
  a = 1,
) {
  bloom(c, x, y, r * 4.6, r * 4.2, col, 0.26 * a);
  bloom(c, x, y, r * 1.9, r * 1.9, col, 0.5 * a);
}

/** Light lying on wet ground: a flat pool, and its streak toward the eye. */
export function lightPool(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  col: RGB,
  a: number,
) {
  bloom(c, x, y, w, w * 0.2, col, a);
  bloom(c, x, y + w * 0.16, w * 0.22, w * 0.4, col, a * 0.6);
}

/** A puddle `w` wide: a flat wet shape holding the light of its half. */
export function puddle(c: Ctx, x: number, y: number, w: number, col: RGB) {
  const path = () => {
    c.beginPath();
    for (let k = 0; k <= 40; k++) {
      const a = (k / 40) * Math.PI * 2;
      const r =
        0.25 + 1.3 * fbm(Math.cos(a) * 1.9 + x, Math.sin(a) * 1.9, 4, 2);
      const px = x + Math.cos(a) * w * r,
        py = y + Math.sin(a) * w * 0.15 * r;
      if (k) c.lineTo(px, py);
      else c.moveTo(px, py);
    }
    c.closePath();
  };
  c.save();
  path();
  c.clip();
  const g = c.createLinearGradient(0, y - w * 0.16, 0, y + w * 0.16);
  g.addColorStop(0, css(mix(COIL.night, col, 0.42)));
  g.addColorStop(1, css(mix(COIL.night, COIL.haze, 0.4)));
  c.fillStyle = g;
  c.fillRect(x - w * 1.2, y - w * 0.2, w * 2.4, w * 0.4);
  bloom(c, x - w * 0.2, y - w * 0.05, w * 0.5, w * 0.05, COIL.steelLit, 0.6);
  c.restore();
  path();
  ink(c, 1.4, 0.4);
}
