/**
 * The Plaza's ground in the dens' look (docs/plaza-paint.md): the meadow
 * painted per texel (lush and drier patches as the land rolls, a mottle of
 * light and shade, blades seen at a slant), and the finish laid over the
 * whole ground once everything is on it (fine grain, a broad mottle and the
 * warm afternoon light), so stone, turf, rubber and boards read as one
 * painting. Build-time only (plaza-ground-paint.ts paintBg calls these).
 */
import type { StillShadow } from "../plaza-still-shadows";
import {
  castShade,
  clamp01,
  fbm,
  hex,
  mix,
  texture,
  valueNoise,
  type Ctx,
  type RGB,
  type RGBA,
} from "./brush";

/** The meadow's greens: a park's, natural, never neon. */
export const MEADOW = {
  deep: hex("#3d6a2d"),
  mid: hex("#6fa448"),
  lit: hex("#b2d070"),
  dry: hex("#9cae56"),
  /** Clover and the grass by the paths: a cooler, fresher green. */
  fresh: hex("#5f9a4c"),
};

/** The meadow's colour at a world point. */
export function meadowAt(x: number, y: number): RGB {
  // Lush and drier ground in broad patches, fresher in hollows.
  const patch = fbm(x / 430, y / 300, 21, 3);
  const hollow = fbm(x / 240, y / 170, 25, 2);
  let base = mix(MEADOW.mid, MEADOW.dry, clamp01((patch - 0.52) * 2.4));
  base = mix(base, MEADOW.fresh, clamp01((0.44 - hollow) * 2.5));
  // Light and shade in the grass: a mottle, then blades at a slant.
  const mottle = fbm(x / 60, y / 42, 22, 3) - 0.5;
  // Clumps of turf, lit on their sunward side.
  const here = fbm(x / 14, y / 10, 27, 2),
    sun = fbm((x - 3) / 14, (y - 3) / 10, 27, 2);
  const clump = (here - sun) * 1.6 + (here - 0.5) * 0.3;
  const blade = valueNoise(x / 1.6, y / 5.5, 23) - 0.5;
  const fine = valueNoise(x / 1.1, y / 1.1, 24) - 0.5;
  const light = mottle * 0.9 + clump + blade * 0.38 + fine * 0.14;
  return light > 0
    ? mix(base, MEADOW.lit, clamp01(light * 1.25))
    : mix(base, MEADOW.deep, clamp01(-light * 1.35));
}

/**
 * Blades of grass all over a rect: fine slivers leaning in the breeze,
 * darker ones low in the turf and lit ones over them, each the meadow's own
 * colour where it grows. Painted before anything lies on the grass.
 */
export function grassBlades(
  c: Ctx,
  r: () => number,
  x0: number,
  y0: number,
  w: number,
  h: number,
  perPx = 1 / 26,
) {
  const n = Math.round(w * h * perPx);
  for (const pass of [0, 1])
    for (let i = 0; i < n / 2; i++) {
      const x = x0 + r() * w,
        y = y0 + r() * h;
      const lean =
        (fbm(x / 300, y / 300, 26, 2) - 0.5) * 1.2 + (r() - 0.5) * 0.7;
      const l = (pass ? 3.5 : 5) + r() * 5;
      const base = meadowAt(x, y);
      const col = pass
        ? mix(base, MEADOW.lit, 0.35 + r() * 0.4)
        : mix(base, MEADOW.deep, 0.3 + r() * 0.35);
      const tx = x + lean * l * 0.6,
        ty = y - l;
      c.fillStyle = `rgb(${col[0] | 0},${col[1] | 0},${col[2] | 0})`;
      c.beginPath();
      c.moveTo(x - 0.7, y);
      c.quadraticCurveTo(x - 0.4 + lean * l * 0.15, y - l * 0.55, tx, ty);
      c.quadraticCurveTo(x + 0.5 + lean * l * 0.2, y - l * 0.5, x + 0.7, y);
      c.closePath();
      c.fill();
    }
}

/** The meadow over a rect (world px), painted per texel. */
export function paintMeadow(
  c: Ctx,
  x0: number,
  y0: number,
  w: number,
  h: number,
) {
  texture(c, x0, y0, w, h, 1.5, (x, y) => [...meadowAt(x, y), 255] as RGBA);
}

/**
 * The finish over everything already painted in a rect (only where there
 * is paint: the river's hole stays open). A fine grain, light and dark; a
 * broad, soft mottle; and the light warmer toward the top left of the map,
 * where the sun is, a touch cooler toward the bottom right.
 */
export function finish(
  c: Ctx,
  x0: number,
  y0: number,
  w: number,
  h: number,
  mapW: number,
  mapH: number,
) {
  c.save();
  c.globalCompositeOperation = "source-atop";
  texture(c, x0, y0, w, h, 1, (x, y) => {
    const grain = valueNoise(x / 1.3, y / 1.3, 31) - 0.5;
    const pores = valueNoise(x / 3.2, y / 2.6, 32) - 0.5;
    const v = grain * 0.7 + pores * 0.5;
    return v > 0
      ? ([255, 246, 220, v * 28] as RGBA)
      : ([40, 30, 18, -v * 22] as RGBA);
  });
  texture(c, x0, y0, w, h, 6, (x, y) => {
    const m = fbm(x / 180, y / 130, 33, 3) - 0.5;
    const sun = clamp01(1 - (x / mapW) * 0.6 - (y / mapH) * 0.6);
    return m > 0
      ? ([255, 240, 200, m * 46 + sun * 16] as RGBA)
      : ([30, 36, 22, -m * 30] as RGBA);
  });
  c.restore();
}

/**
 * The square's stone, weathered (after its pavers and inlays are laid): a
 * mottle of stains, darker and greener toward the kerb where feet rarely
 * go, and moss and grass coming up in the joints there.
 */
export function weatherSquare(
  c: Ctx,
  r: () => number,
  sq: { x: number; y: number; rx: number; ry: number },
) {
  c.save();
  c.beginPath();
  c.ellipse(
    sq.x,
    sq.y,
    sq.rx + 10,
    sq.ry + 10 * (sq.ry / sq.rx),
    0,
    0,
    Math.PI * 2,
  );
  c.clip();
  texture(
    c,
    sq.x - sq.rx - 12,
    sq.y - sq.ry - 12,
    sq.rx * 2 + 24,
    sq.ry * 2 + 24,
    2,
    (x, y) => {
      const edge = Math.hypot((x - sq.x) / sq.rx, (y - sq.y) / sq.ry);
      const stain = fbm(x / 46, y / 32, 41, 3) - 0.5;
      const out = clamp01((edge - 0.72) / 0.3);
      const a = clamp01(stain * 1.4 + out * 0.5) * 64 + out * 18;
      return stain > -0.05
        ? ([118, 98, 60, a] as RGBA)
        : ([255, 248, 230, -stain * 50] as RGBA);
    },
  );
  // Moss and grass in the joints toward the kerb.
  // (Half as many, half as strong as first painted: they read as dirt
  // on the stone, LEAD's review, 21 Dec.)
  for (let i = 0; i < 700; i++) {
    const a = r() * Math.PI * 2,
      d = 0.78 + Math.sqrt(r()) * 0.24;
    const x = sq.x + Math.cos(a) * sq.rx * d,
      y = sq.y + Math.sin(a) * sq.ry * d;
    const col = mix(MEADOW.deep, MEADOW.fresh, r());
    c.fillStyle = `rgba(${col[0] | 0},${col[1] | 0},${col[2] | 0},${0.18 + r() * 0.2})`;
    c.beginPath();
    c.ellipse(
      x,
      y,
      1 + r() * 2.2,
      0.7 + r() * 1.1,
      a + Math.PI / 2,
      0,
      Math.PI * 2,
    );
    c.fill();
  }
  c.restore();
}

/** The current path: every ellipse `each` gives for each still thing. */
function ellipses(
  s: Ctx,
  list: readonly StillShadow[],
  each: (o: StillShadow) => [number, number, number, number, number][],
) {
  s.beginPath();
  for (const o of list)
    for (const [x, y, rx, ry, rot] of each(o)) {
      s.moveTo(x + rx * Math.cos(rot), y + rx * Math.sin(rot));
      s.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
    }
  s.fill();
}

/**
 * The contact shade of everything standing still (plaza-still-shadows.ts),
 * baked into the ground as the dens bake their props' (owner's style notes:
 * one sun, shade that obeys it): soft, where each meets the ground. It
 * stays by night. One blur over the union, so where two meet they don't
 * darken each other.
 */
export function stillContact(c: Ctx, list: readonly StillShadow[]) {
  c.save();
  // Only on what is painted: the river's hole stays open.
  c.globalCompositeOperation = "source-atop";
  castShade(
    c,
    (s) => ellipses(s, list, (o) => [[o.x, o.y, o.rx * 0.8, o.ry * 0.85, 0]]),
    4,
    0.48,
  );
  c.restore();
}

/**
 * Their cast shade, on a picture of its own (the game lays it over the
 * ground as strong as the sun is: plaza-cast-shade.ts): falling down and to
 * the right, away from the sun at the top left, longer the taller each
 * stands; a pole's is a narrow streak with its head at the end, crisper.
 */
export function stillCast(c: Ctx, list: readonly StillShadow[]) {
  castShade(
    c,
    (s) =>
      ellipses(s, list, (o) =>
        o.pole
          ? []
          : [
              [
                o.x + o.h * 0.14,
                o.y + o.h * 0.045,
                o.rx * 0.9 + o.h * 0.16,
                o.ry * 1.15,
                0.12,
              ],
            ],
      ),
    9,
    0.38,
  );
  castShade(
    c,
    (s) =>
      ellipses(s, list, (o) =>
        o.pole
          ? [
              [o.x + o.h * 0.22, o.y + o.h * 0.07, o.h * 0.25, 5.5, 0.3],
              [o.x + o.h * 0.44, o.y + o.h * 0.14, 11, 7, 0.3],
            ]
          : [],
      ),
    3,
    0.5,
  );
}
