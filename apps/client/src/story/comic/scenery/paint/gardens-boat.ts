/**
 * The rings on the water as Tidefin's rowboat stops at Inkwell Gardens' jetty
 * (chapter 3), by moonlight, as tall as the boat's two pictures, which are
 * modeled (scripts/comic-blender/gardens_props).
 */
import { css, mix, type Ctx } from "./brush";
import { rod } from "./gardens-build";
import { GARDEN } from "./gardens-palette";
import { paintMoonlit } from "./night";
import type { ScenePicture } from "./scene-picture";

const W = 520,
  H = 190;
/** The gunwale: an ellipse pulled to a point at the bow (the right). */
const RIM = { x: 248, y: 62, rx: 226, ry: 34 };
/**
 * Where the lake cuts the hull: a smaller ellipse, `FREE` below the rim. The
 * rest of the hull is under water and never drawn.
 */
const FREE = 44;
const WATER = { x: 240, y: RIM.y + FREE, rx: 200, ry: 25 };
const HALF = 40;

/** The near half of the waterline, stern to bow. */
const waterline = (out = 0) =>
  Array.from({ length: HALF + 1 }, (_, i): [number, number] => {
    const a = Math.PI * (1 - i / HALF);
    return [
      WATER.x + Math.cos(a) * (WATER.rx + out),
      WATER.y + Math.sin(a) * (WATER.ry + out * 0.5),
    ];
  });

function path(
  c: Ctx,
  pts: readonly (readonly [number, number])[],
  shut = true,
) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (shut) c.closePath();
}

/** How far past the boat, on each side, its wake's picture reaches. */
const WAKE = 130;
/**
 * The rings a boat sends out as it stops, wide of the hull and broken where
 * the lake is dark: a picture of its own, there and gone.
 */
function wake(c: Ctx) {
  c.save();
  c.translate(WAKE, 0);
  c.lineCap = "round";
  for (const [out, from, to, a, wide] of [
    [44, 0.02, 0.3, 0.55, 2.4],
    [48, 0.42, 0.8, 0.5, 2.4],
    [70, 0.1, 0.46, 0.42, 2.2],
    [74, 0.66, 0.97, 0.4, 2.2],
    [100, 0.04, 0.22, 0.28, 2],
    [104, 0.36, 0.7, 0.26, 2],
  ] as const) {
    const ring = waterline(out).slice(
      Math.round(from * HALF),
      Math.round(to * HALF) + 1,
    );
    path(c, ring, false);
    rod(c, wide, css(mix(GARDEN.moonGlow, GARDEN.moon, 0.5), a));
  }
  c.restore();
}

const moonlit = (daylight: (c: Ctx) => void, w = W): ScenePicture => {
  const scene = { w, h: H, daylight };
  return { w, h: H, paint: (c) => void paintMoonlit(c, scene) };
};

export const BOAT = {
  "gardens-boat-wake": moonlit(wake, W + WAKE * 2),
};
