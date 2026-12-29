/**
 * What the kitchen is made of, painted flat in cm: boards, tiles, limewash,
 * marble, iron, brick. Thin warm pen, light from above and the left.
 */
import {
  css,
  fbm,
  hex,
  mix,
  rng,
  texture,
  valueNoise,
  type RGB,
} from "../../../../../apps/client/src/lobby-dens/paint-kit";

export type Pen = CanvasRenderingContext2D;
export interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}
export const INK = "#4a2e1c";
/** The pen's width for an edge and for a seam, in cm. */
export const EDGE = 0.9,
  SEAM = 0.55;

/** Grain laid over what is there: darker and lighter by `depth`. */
export function grain(
  c: Pen,
  { x, y, w, h }: Area,
  depth: number,
  at: (x: number, y: number) => number,
  cell = 0.8,
) {
  texture(c, x, y, w, h, cell, (px, py) => {
    const k = at(px, py) - 0.5;
    return k > 0
      ? [255, 246, 226, Math.min(1, k * 2) * depth * 255]
      : [70, 34, 14, Math.min(1, -k * 2) * depth * 255];
  });
}

export interface Boards {
  colors: readonly string[];
  wide: number;
  long: number;
  seed: number;
  /** How worn and uneven they are. */
  worn: number;
}
/** Floor or wall boards running left to right. */
export function boards(c: Pen, area: Area, b: Boards) {
  const r = rng(b.seed);
  c.save();
  c.beginPath();
  c.rect(area.x, area.y, area.w, area.h);
  c.clip();
  for (let y = area.y, row = 0; y < area.y + area.h; y += b.wide, row++) {
    let x = area.x - r() * b.long;
    while (x < area.x + area.w) {
      const long = b.long * (0.7 + r() * 0.6);
      const color = b.colors[Math.floor(r() * b.colors.length)];
      c.fillStyle = css(mix(hex(color), hex("#fff3dc"), r() * 0.12));
      c.fillRect(x, y, long, b.wide);
      // A knot here and there, with its rings.
      if (r() < 0.3) {
        const kx = x + long * (0.2 + r() * 0.6),
          ky = y + b.wide * (0.35 + r() * 0.3);
        for (let i = 3; i > 0; i--) {
          c.fillStyle = `rgba(86,44,18,${0.1 + (3 - i) * 0.1})`;
          c.beginPath();
          c.ellipse(kx, ky, i * 2.2, i * 0.95, 0, 0, 7);
          c.fill();
        }
      }
      // Lit upper edge, shaded lower one, the butt joint and its two nails.
      c.fillStyle = "rgba(255,240,208,.3)";
      c.fillRect(x, y + 0.4, long, 0.8);
      c.fillStyle = "rgba(60,28,10,.24)";
      c.fillRect(x, y + b.wide - 1.1, long, 1.1);
      c.fillStyle = "rgba(52,26,12,.75)";
      c.fillRect(x, y, SEAM, b.wide);
      for (const nail of [0.28, 0.72])
        c.fillRect(x + 3, y + b.wide * nail, 0.9, 0.9);
      x += long;
    }
    c.fillStyle = "rgba(52,26,12,.72)";
    c.fillRect(area.x, y - SEAM / 2, area.w, SEAM);
  }
  grain(c, area, 0.13 + b.worn * 0.1, (x, y) =>
    fbm(x / 34, y / 1.7 + Math.floor(y / b.wide) * 9, b.seed, 3),
  );
  if (b.worn)
    grain(
      c,
      area,
      b.worn * 0.35,
      (x, y) => fbm(x / 90, y / 60, b.seed + 4, 3),
      2,
    );
  c.restore();
}

export interface Tiling {
  colors: readonly string[];
  grout: string;
  w: number;
  h: number;
  seed: number;
}
/** Glazed tiles, every other row half a tile over. */
export function tiles(c: Pen, area: Area, t: Tiling) {
  const r = rng(t.seed);
  c.save();
  c.beginPath();
  c.rect(area.x, area.y, area.w, area.h);
  c.clip();
  c.fillStyle = t.grout;
  c.fillRect(area.x, area.y, area.w, area.h);
  const gap = 0.7;
  for (let row = 0; row * t.h < area.h; row++) {
    const y = area.y + row * t.h;
    for (
      let x = area.x - (row % 2) * (t.w / 2);
      x < area.x + area.w;
      x += t.w
    ) {
      const w = t.w - gap,
        h = t.h - gap;
      c.fillStyle = css(
        mix(
          hex(t.colors[Math.floor(r() * t.colors.length)]),
          hex(r() < 0.5 ? "#ffffff" : "#7fa89b"),
          r() * 0.13,
        ),
      );
      c.beginPath();
      c.roundRect(x, y, w, h, 1.2);
      c.fill();
      c.fillStyle = "rgba(255,255,255,.42)";
      c.fillRect(x + 1.2, y + 0.8, w - 2.4, 0.8);
      c.fillStyle = "rgba(38,70,62,.16)";
      c.fillRect(x + 1, y + h - 1.2, w - 2, 1.2);
      // A soft streak of glaze on some.
      if (r() < 0.35) {
        c.fillStyle = "rgba(255,255,255,.2)";
        c.beginPath();
        c.ellipse(x + w * 0.3, y + h * 0.42, w * 0.16, h * 0.12, -0.3, 0, 7);
        c.fill();
      }
    }
  }
  grain(c, area, 0.12, (x, y) => fbm(x / 70, y / 60, t.seed, 3), 2);
  c.restore();
}

/** Limewash on an old wall: clouds, trowel marks, hairline cracks. */
export function limewash(c: Pen, area: Area, color: string, seed: number) {
  const base = hex(color),
    low = mix(base, hex("#a8835e"), 0.4),
    high = mix(base, hex("#fffdf4"), 0.6);
  texture(c, area.x, area.y, area.w, area.h, 1, (x, y): RGB => {
    const cloud = fbm(x / 85, y / 65, seed, 4),
      stroke = valueNoise(x / 14 + y / 50, y / 4, seed + 7);
    return mix(
      low,
      high,
      Math.min(1, Math.max(0, 0.18 + cloud * 0.72 + (stroke - 0.5) * 0.14)),
    );
  });
  const r = rng(seed);
  c.save();
  c.beginPath();
  c.rect(area.x, area.y, area.w, area.h);
  c.clip();
  c.strokeStyle = "rgba(108,72,44,.32)";
  c.lineWidth = 0.35;
  for (let i = 0; i < area.w / 130; i++) {
    let x = area.x + r() * area.w,
      y = area.y + r() * area.h * 0.7;
    c.beginPath();
    c.moveTo(x, y);
    for (let k = 0; k < 7; k++) {
      x += (r() - 0.5) * 12;
      y += r() * 9;
      c.lineTo(x, y);
    }
    c.stroke();
  }
  c.restore();
}

/** Cream marble with warm grey veins. */
export function marble(c: Pen, area: Area, seed: number) {
  const pale = hex("#f8f1e8"),
    warm = hex("#e2d4c6"),
    vein = hex("#a68f8b");
  texture(c, area.x, area.y, area.w, area.h, 0.45, (x, y): RGB => {
    const cloud = fbm(x / 90, y / 60, seed, 3);
    const warp = valueNoise(x / 48, y / 48, seed + 3) * 0.7 + cloud * 0.4;
    const stripe = (k: number, wide: number) =>
      Math.max(0, 1 - Math.abs(Math.sin(k)) / wide);
    const lines =
      stripe((x * 0.55 + y) / 36 + warp * 7, 0.03) * 0.55 +
      stripe((x * 0.55 + y) / 36 + warp * 7, 0.2) * 0.13 +
      stripe((x - y * 0.5) / 22 + warp * 5, 0.02) * 0.25;
    const body = mix(warm, pale, Math.min(1, 0.25 + cloud * 0.95));
    return mix(
      body,
      vein,
      Math.min(0.8, lines * valueNoise(x / 60, y / 60, seed + 9) * 1.5),
    );
  });
}

/** Hand-made bricks with pale joints. */
export function bricks(c: Pen, area: Area, seed: number) {
  const r = rng(seed);
  const colors = ["#b4593c", "#a54d35", "#c06a47", "#94432f", "#b9654d"];
  c.save();
  c.beginPath();
  c.rect(area.x, area.y, area.w, area.h);
  c.clip();
  c.fillStyle = "#cdb596";
  c.fillRect(area.x, area.y, area.w, area.h);
  for (let row = 0; row * 9 < area.h; row++)
    for (let x = area.x - (row % 2) * 10; x < area.x + area.w; x += 20) {
      const y = area.y + row * 9,
        w = 18.4 + r() * 0.8;
      c.fillStyle = css(
        mix(hex(colors[Math.floor(r() * 5)]), hex("#5c2a20"), r() * 0.25),
      );
      c.beginPath();
      c.roundRect(x + r() * 0.5, y + r() * 0.4, w, 7.7, 1.1);
      c.fill();
      c.fillStyle = "rgba(255,214,170,.28)";
      c.fillRect(x + 1.4, y + 0.6, w - 3, 0.8);
      c.fillStyle = "rgba(40,14,8,.28)";
      c.fillRect(x + 1.2, y + 6.6, w - 2.4, 1.1);
    }
  grain(c, area, 0.3, (x, y) => fbm(x / 5, y / 4, seed, 3), 0.7);
  c.restore();
}

/** Cast iron: nearly black, blue where the light grazes it. */
export function iron(c: Pen, area: Area, seed: number, color = "#3f3d47") {
  const base = hex(color);
  texture(c, area.x, area.y, area.w, area.h, 0.6, (x, y): RGB => {
    const lift = 0.2 * (1 - (y - area.y) / area.h);
    const speck = valueNoise(x / 1.1, y / 1.1, seed) - 0.5;
    const rust = Math.max(0, fbm(x / 26, y / 34, seed + 5, 3) - 0.6);
    return mix(
      mix(base, hex("#8c90a6"), Math.max(0, lift + speck * 0.1)),
      hex("#7a4630"),
      rust * 1.1,
    );
  });
}

export function rivet(c: Pen, x: number, y: number, r = 1.5) {
  const g = c.createRadialGradient(x - r * 0.4, y - r * 0.5, 0, x, y, r);
  g.addColorStop(0, "#a4a6b6");
  g.addColorStop(0.5, "#565560");
  g.addColorStop(1, "#201d24");
  c.fillStyle = "rgba(10,6,8,.45)";
  c.beginPath();
  c.arc(x + 0.4, y + 0.7, r * 1.1, 0, 7);
  c.fill();
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
}

/** A shaded, soft-edged dark: what a thing keeps from the light. */
export function shade(
  c: Pen,
  { x, y, w, h }: Area,
  dark: number,
  blur: number,
) {
  c.save();
  c.filter = `blur(${blur * c.getTransform().a}px)`;
  c.fillStyle = `rgba(44,20,14,${dark})`;
  c.fillRect(x, y, w, h);
  c.restore();
}
