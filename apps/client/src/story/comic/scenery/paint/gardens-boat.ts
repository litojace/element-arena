/**
 * Tidefin's rowboat at Inkwell Gardens' jetty (chapter 3, panels 1 and 13),
 * from a little above, by moonlight. Two pictures of one size, one laid over
 * the other: its far side with the benches, and its near side, so whoever
 * sits in it is between the two.
 */
import {
  blob,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  tone,
  type Ctx,
} from "./brush";
import { GARDEN } from "./gardens-palette";
import { paintMoonlit } from "./night";
import type { ScenePicture } from "./scene-picture";

const W = 520,
  H = 190;
/** The gunwale: an ellipse pulled to a point at the bow (the right). */
const RIM = { x: 248, y: 62, rx: 226, ry: 34 };
/** How deep the hull shows, amidships, under its near gunwale. */
const DEPTH = 74;
const STRAKES = 4;

/** Round the gunwale, `a` from 0 at the bow; `out` px outside it. */
function rim(a: number, out = 0): [number, number] {
  const bow = Math.max(0, Math.cos(a)) ** 6;
  return [
    RIM.x + Math.cos(a) * (RIM.rx + out) + bow * 26,
    RIM.y + Math.sin(a) * (RIM.ry + out * 0.5) - bow * 24,
  ];
}
const HALF = 40;
/** The near half of the gunwale, stern to bow. */
const near = (out = 0) =>
  Array.from({ length: HALF + 1 }, (_, i) =>
    rim(Math.PI * (1 - i / HALF), out),
  );
/** The far half, stern to bow. */
const far = (out = 0) =>
  Array.from({ length: HALF + 1 }, (_, i) =>
    rim(Math.PI * (1 + i / HALF), out),
  );

/** The bow rakes: the hull's side at `t` and `down` px lies this far back. */
const rake = (t: number, down: number) =>
  clamp01((t - 0.8) * 5) * 30 * (down / DEPTH);

/** The hull's foot at `t`, stern to bow: it curves up at both ends. */
const foot = (t: number) => DEPTH * (1 - Math.abs(t * 2 - 1) ** 2.6) + 5;

function path(
  c: Ctx,
  pts: readonly (readonly [number, number])[],
  shut = true,
) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (shut) c.closePath();
}

/** Old pale paint worn to the wood along its grain: it shows on dark water. */
function planked(c: Ctx, y0: number, y1: number, light: number, seed: number) {
  grain(c, { x: 0, y: y0, w: W, h: y1 - y0 }, 1, (x, y) => {
    const board = Math.floor((y - y0) / 16);
    const worn = fbm(x / 40, y / 5, seed + board, 3);
    let col =
      worn > 0.6
        ? GARDEN.timberLit
        : mix(GARDEN.plasterShade, GARDEN.tileLit, 0.35);
    col = tone(col, light + (hash01(board, seed) - 0.5) * 0.1);
    col = tone(col, (fbm(x / 60, y / 2, seed + 5, 3) - 0.5) * 0.4);
    return [...col, 255];
  });
}

/** The gunwale's own rail, a strip of pale wood with an ink edge. */
function rail(c: Ctx, side: (out?: number) => [number, number][]) {
  path(c, [...side(5), ...side(-5).reverse()]);
  c.fillStyle = css(tone(GARDEN.barkLit, 0.22));
  c.fill();
  ink(c, 2, 0.85);
}

function farSide(c: Ctx) {
  // Its shade on the water.
  blob(c, RIM.x, RIM.y + DEPTH + 18, RIM.rx * 0.98, 24, GARDEN.waterDeep, 0.8);
  const hollow = [...far(), ...near().reverse()];
  path(c, hollow);
  c.save();
  c.clip();
  planked(c, 0, H, -0.42, 3);
  // The far wall catches the moon near its rail; the bottom is dark.
  const shade = c.createLinearGradient(0, RIM.y - RIM.ry, 0, RIM.y + RIM.ry);
  shade.addColorStop(0, css(GARDEN.timberDeep, 0));
  shade.addColorStop(1, css(GARDEN.timberDeep, 0.75));
  c.fillStyle = shade;
  c.fillRect(0, 0, W, H);
  // Two benches across it.
  for (const x of [128, 330]) {
    path(c, [
      [x, RIM.y - 26],
      [x + 44, RIM.y - 26],
      [x + 54, RIM.y + 26],
      [x - 6, RIM.y + 26],
    ]);
    c.fillStyle = css(tone(GARDEN.barkLit, 0.05));
    c.fill();
    ink(c, 1.8, 0.8);
  }
  c.restore();
  path(c, hollow);
  ink(c, 2.2, 0.85);
  rail(c, far);
}

function nearSide(c: Ctx) {
  const top = near();
  const hull = [
    ...top,
    ...top
      .map(([x, y], i): [number, number] => {
        const t = i / HALF;
        return [x - rake(t, foot(t)), y + foot(t)];
      })
      .reverse(),
  ];
  path(c, hull);
  c.save();
  c.clip();
  planked(c, 0, H, 0.02, 9);
  // The strakes' laps, following the hull.
  for (let k = 1; k < STRAKES; k++) {
    path(
      c,
      top.map(([x, y], i): [number, number] => {
        const down = (foot(i / HALF) * k) / STRAKES;
        return [x - rake(i / HALF, down), y + down];
      }),
      false,
    );
    ink(c, 1.5, 0.55);
  }
  // It turns under, away from the moon, and is wet at the waterline.
  const under = c.createLinearGradient(
    0,
    RIM.y + 10,
    0,
    RIM.y + RIM.ry + DEPTH,
  );
  under.addColorStop(0, css(GARDEN.waterDeep, 0));
  under.addColorStop(1, css(GARDEN.waterDeep, 0.7));
  c.fillStyle = under;
  c.fillRect(0, 0, W, H);
  c.restore();
  path(c, hull);
  ink(c, 2.4, 0.88);
  rail(c, near);
}

const moonlit = (daylight: (c: Ctx) => void): ScenePicture => {
  const scene = { w: W, h: H, daylight };
  return { w: W, h: H, paint: (c) => void paintMoonlit(c, scene) };
};

export const BOAT = {
  "gardens-boat-far": moonlit(farSide),
  "gardens-boat-near": moonlit(nearSide),
};
