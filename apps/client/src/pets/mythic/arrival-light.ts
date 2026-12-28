/**
 * The light two Mythicals arrive in (pets/mythic-entrance.ts), on a canvas in
 * the art's units (mythic-fx-canvas.ts): Aurora Bloom's curtain sweeping up
 * from the floor (`sweep`) and the warp Nebula Shell comes out of (`warp`).
 * Filled with gradients made once a colour.
 */
import { easeIn, mix, span } from "../../skins/fx-timing";
import type { MythicSprite } from "../mythic-fx";
import { hex, light } from "../pet-colour";

const TAU = Math.PI * 2;
const rgba = (color: string, alpha: number) => {
  const [r, g, b] = hex(color);
  return `rgba(${r},${g},${b},${alpha})`;
};

/** A gradient along a unit line, by its colour, made once and kept. */
function gradientBook(
  from: readonly [number, number],
  to: readonly [number, number],
  stops: readonly (readonly [at: number, alpha: number, whiten: number])[],
) {
  const made = new Map<string, CanvasGradient>();
  return (g: CanvasRenderingContext2D, color: string) => {
    let grad = made.get(color);
    if (!grad) {
      grad = g.createLinearGradient(...from, ...to);
      for (const [at, alpha, whiten] of stops)
        grad.addColorStop(at, rgba(light(color, whiten), alpha));
      made.set(color, grad);
    }
    return grad;
  };
}

/* ------------------------------------------------- Aurora Bloom's curtain */

/** Half the curtain's width (art units): wider than its pet's box. */
export const SWEEP_HALF = 62;
/**
 * The cloth it is woven on, a strip a pixel, and drawn from scaled up: side
 * by side at full size, soft strips show a hairline at every seam and steps
 * along the hem (25 Dec).
 */
const CLOTH_W = 96;
const CLOTH_H = 128;
/** Room for the hem's wave, above and below its line (art units). */
const HEM_ROOM = 5;
let cloth: CanvasRenderingContext2D | null = null;
function emptyCloth() {
  if (!cloth) {
    const c = document.createElement("canvas");
    c.width = CLOTH_W;
    c.height = CLOTH_H;
    cloth = c.getContext("2d");
  }
  cloth?.setTransform(1, 0, 0, 1, 0, 0);
  cloth?.clearRect(0, 0, CLOTH_W, CLOTH_H);
  return cloth;
}
/** Its light from the hem (0) up to nothing (1): a bright hem, a long fade. */
const sweepLight = gradientBook(
  [0, 0],
  [0, -1],
  [
    [0, 0, 0.5],
    [0.03, 0.95, 0.45],
    [0.12, 0.95, 0.1],
    [0.5, 0.85, 0],
    [0.78, 0.45, 0],
    [1, 0, 0],
  ],
);
/** The hem's height off its line at `u` (-1 its left end, 1 its right). */
const hem = (u: number, s: MythicSprite, t: number) =>
  4.5 * Math.sin(u * 4.4 + s.a + t * 1.3);

/** `r` its height, `a` its folds' turn, its hem waving about (x, y). */
export function drawSweep(
  g: CanvasRenderingContext2D,
  s: MythicSprite,
  t: number,
) {
  const c = emptyCloth();
  if (!c) return;
  c.fillStyle = sweepLight(c, s.color);
  // Cloth pixels an art unit, up and down.
  const tall = s.r + 2 * HEM_ROOM,
    k = CLOTH_H / tall;
  for (let i = 0; i < CLOTH_W; i++) {
    const u = (2 * i + 1) / CLOTH_W - 1;
    const fold = 0.8 + 0.2 * Math.sin(u * 11 + s.a * 2 + t * 1.6);
    // Soft down both its sides, no straight edge.
    c.globalAlpha =
      fold * Math.sin(span(Math.abs(u), 1, 0.6) * (Math.PI / 2)) ** 2;
    // A strip of the cloth: 1 wide and 1 tall, its foot on the hem.
    c.setTransform(
      1,
      0,
      0,
      k * s.r * (0.84 + 0.16 * Math.sin(u * 7 + s.a)),
      i,
      k * (s.r + HEM_ROOM + hem(u, s, t)),
    );
    c.fillRect(0, -1, 1, 1);
  }
  g.globalAlpha = s.alpha;
  g.drawImage(
    c.canvas,
    s.x - SWEEP_HALF,
    s.y - s.r - HEM_ROOM,
    2 * SWEEP_HALF,
    tall,
  );
}

/* ---------------------------------------------------- Nebula Shell's warp */

/** Streaks rushing in to the point it comes out of. */
const WARP_STREAKS = 15;
/** A streak from its head (0, nearest the pet) out to its tail (1). */
const warpLight = gradientBook(
  [0, 0],
  [1, 0],
  [
    [0, 0, 0.7],
    [0.1, 1, 0.75],
    [0.35, 1, 0.2],
    [0.7, 0.7, 0],
    [1, 0, 0],
  ],
);
/**
 * Long streaks of light rushing in to (x, y) from all round, one after
 * another, each shortening as it nears and gone behind the pet: `r` how far
 * out they start, `a` the first one's angle, `sx` how far through the rush
 * it is (0 to 1). Those below lie on the floor, seen from the camera.
 */
export function drawWarp(g: CanvasRenderingContext2D, s: MythicSprite) {
  const rush = s.sx ?? 0;
  g.fillStyle = warpLight(g, s.color);
  for (let i = 0; i < WARP_STREAKS; i++) {
    // Its turn to come in, spread so no two neighbours are level.
    const wait = ((i * 7) % WARP_STREAKS) / WARP_STREAKS;
    const p = span(rush, 0.34 * wait, 0.34 * wait + 0.66);
    if (p <= 0 || p >= 1) continue;
    const a = s.a + (i * TAU) / WARP_STREAKS;
    const dx = Math.cos(a),
      dy = Math.sin(a) * (Math.sin(a) > 0 ? 0.42 : 1);
    const head = mix(s.r * 0.38, 4, easeIn(p)),
      long = mix(s.r * (0.52 + 0.28 * wait), 16, easeIn(p));
    g.globalAlpha = s.alpha * Math.min(1, p * 6);
    g.save();
    g.transform(dx, dy, -dy, dx, s.x + dx * head, s.y + dy * head);
    g.scale(long, mix(2, 1.6, p));
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(0.12, -1.3, 1, 0);
    g.quadraticCurveTo(0.12, 1.3, 0, 0);
    g.fill();
    g.restore();
  }
}
