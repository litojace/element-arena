/**
 * A ground panel's backdrop in layers, painted once when the comic opens
 * (CLAUDE.md: pictures, never drawn again in a frame): far mesas on the
 * horizon and a near rise of hills with the Plaza's own pines and bushes
 * (hub-art/gfx.ts). The sky and the ground band are the panel's CSS
 * (story.css). The camera moves the far layer least (parallax).
 */
import { GFX } from "../../hub-art/gfx";

/** The panel's colours, resolved to RGB (a token can be any CSS colour). */
export interface BackdropColours {
  el: [number, number, number];
  paper: [number, number, number];
  ink: [number, number, number];
}

/** A CSS colour as RGB, through a canvas (works for oklch() too). */
export function rgbOf(css: string): [number, number, number] {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return [0, 0, 0];
  g.fillStyle = css;
  g.fillRect(0, 0, 1, 1);
  const [r, gr, b] = g.getImageData(0, 0, 1, 1).data;
  return [r, gr, b];
}

const mixed = (a: number[], b: number[], k: number) =>
  `rgb(${a.map((v, i) => Math.round(v * k + b[i] * (1 - k))).join(",")})`;

/** A small seeded random, so a panel paints the same every time. */
function seeded(seed: number) {
  let s = seed * 9301 + 49297;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/** Where the horizon and the ground's edge sit, as parts of the height. */
export const HORIZON = 0.6;
export const GROUND_TOP = 0.78;

function canvasOf(width: number, height: number) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(width));
  c.height = Math.max(1, Math.round(height));
  const g = c.getContext("2d");
  if (!g)
    throw new Error(
      `comic-backdrops: no 2D context for a ${c.width}×${c.height} layer`,
    );
  return { c, g };
}

/** Far: a line of flat-topped mesas, pale with distance. */
function far(w: number, h: number, col: BackdropColours, seed: number) {
  const { c, g } = canvasOf(w, h);
  const rnd = seeded(seed);
  const base = h * HORIZON + h * 0.04;
  g.fillStyle = mixed(col.el, col.paper, 0.5);
  g.strokeStyle = mixed(col.el, col.ink, 0.55);
  g.lineWidth = Math.max(1, h / 260);
  g.lineJoin = "round";
  for (let x = -w * 0.05; x < w * 1.05;) {
    const width = w * (0.14 + rnd() * 0.16);
    const top = base - h * (0.07 + rnd() * 0.09);
    const lean = width * 0.12;
    g.beginPath();
    g.moveTo(x, base);
    g.lineTo(x + lean, top + h * 0.01);
    g.lineTo(x + lean * 1.4, top);
    g.lineTo(x + width - lean * 1.4, top);
    g.lineTo(x + width - lean, top + h * 0.012);
    g.lineTo(x + width, base);
    g.closePath();
    g.fill();
    g.stroke();
    x += width * (0.7 + rnd() * 0.5);
  }
  return c;
}

/** How near (part of the width) a tree may stand to where an actor stands. */
const TREE_CLEARANCE = 0.12;

/**
 * Near: rolling hills down to the ground, with pines and bushes on them,
 * none right behind an actor (`clear`: where actors stand, parts of the
 * width), so no tree pokes out of a champion's outline.
 */
function mid(
  w: number,
  h: number,
  col: BackdropColours,
  seed: number,
  clear: readonly number[],
) {
  const { c, g } = canvasOf(w, h);
  const rnd = seeded(seed + 7);
  const foot = h * GROUND_TOP + 2;
  const crest = (x: number) =>
    h * (HORIZON + 0.06) +
    Math.sin(x / (w * 0.21) + seed) * h * 0.025 +
    Math.sin(x / (w * 0.08) + seed * 2) * h * 0.012;
  g.beginPath();
  g.moveTo(0, foot);
  for (let x = 0; x <= w; x += w / 40) g.lineTo(x, crest(x));
  g.lineTo(w, foot);
  g.closePath();
  g.fillStyle = mixed(col.el, col.paper, 0.68);
  g.fill();
  g.strokeStyle = mixed(col.el, col.ink, 0.5);
  g.lineWidth = Math.max(1, h / 220);
  g.stroke();
  // The Plaza's pines and bushes along the crest, a few, at its scale.
  const treeH = h * 0.2;
  for (let i = 0; i < 5; i++) {
    const at = 0.08 + i * 0.21 + (rnd() - 0.5) * 0.08;
    const pick = rnd();
    if (clear.some((c) => Math.abs(c - at) < TREE_CLEARANCE)) continue;
    const x = w * at;
    const y = crest(x) + h * 0.02;
    const sprite =
      pick < 0.55
        ? GFX.tree("pine", 1 + i, 1).pine
        : GFX.bush(pick < 0.8 ? "green" : "mint", 3 + i, 70);
    if (!sprite) continue;
    const scale = (pick < 0.55 ? treeH : treeH * 0.45) / sprite.h;
    g.drawImage(
      sprite.c,
      x - sprite.ax * scale,
      y - sprite.ay * scale,
      sprite.w * scale,
      sprite.h * scale,
    );
  }
  return c;
}

/**
 * Both layers for a panel of `width` × `height` canvas pixels; `clear`
 * lists where its actors stand (parts of the width).
 */
export function paintGroundLayers(
  width: number,
  height: number,
  colours: BackdropColours,
  seed: number,
  clear: readonly number[] = [],
) {
  return {
    far: far(width, height, colours, seed),
    mid: mid(width, height, colours, seed, clear),
  };
}
