import type Phaser from "phaser";
import {
  JOURNEY_ITEM_BY_ID,
  SEASON_THEMES,
  type SeasonTheme,
} from "../../../../packages/shared/src/journey";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { BATTLE_GROUND_FLAT } from "../ground";
import { groundHalfRing } from "./ground-arc";
import type { DrawnEntrance } from "./raid-entrance-fx";
import { sparkle } from "./skin-fx";

/**
 * A season's entrance (tier 20 of its road; it took the place of the
 * season's Colors, 16 Dec 2026): the season's stars fall round the fighter
 * in its two colours, each lands with a twinkle, and a ring of light opens
 * on the ground at the fighter's feet.
 *
 * All of it is drawn (no particles), frame by frame from the greeting's
 * start, at the ground point the rig hands it (`y` is the feet line's
 * origin; the ground is `WORLD_ART.fighterFeet` lower), so the ring stays
 * on the shadow while the fighter bobs. On the ground plane, a piece on the
 * far half goes behind the fighter (`under`) and one on the near half in
 * front (`front`), so the ring never crosses the body (owner, 16 Dec: rings
 * over bodies were turned down twice). Everything fades in and out.
 *
 * Readable on light courts as well as dark: each ring has a glow, a thin
 * edge in the season's dark under its colour and a hot core over it, and
 * each star a soft glow, an edge and the same core (SEASON_THEMES:
 * `entrance`, `entranceCore`, `dark`).
 */
type G = Phaser.GameObjects.Graphics;

/** The ring's widest, in entrance units: wider than the player marker
 * round the feet, so it reads outside it. */
const RING_WIDTH = 126;
/**
 * Where each star lands on the ground ellipse: its angle (0 at the right,
 * π/2 nearest the camera) and its distance as a share of the ring's widest
 * radius. Stars on the near half fall in front of the fighter, so they land
 * out past its sides (|cos| ≥ 0.8, 44 units or more from its middle) and
 * never fall across its face; the far half's fall behind it.
 */
const STAR_SPOTS: { a: number; r: number }[] = [
  { a: 0.2, r: 0.86 },
  { a: 0.62, r: 0.86 },
  { a: 2.52, r: 0.86 },
  { a: 2.94, r: 0.86 },
  { a: 3.45, r: 0.86 },
  { a: 3.95, r: 0.62 },
  { a: 4.45, r: 0.5 },
  { a: 4.98, r: 0.5 },
  { a: 5.48, r: 0.62 },
  { a: 5.98, r: 0.86 },
];
/** How long each star takes to fall. */
const FALL = 0.42;
/** When the last star lands, and how long its twinkle lasts. */
const LAST_LANDING = FALL + 0.2;
const TWINKLE = 0.32;
/** The ring opens with the first landing and is gone by the end. */
const RING = { open: FALL, wide: 1.0, fade: 1.05, gone: 1.45 };
const LENGTH = RING.gone;

const clamp01 = (k: number) => Math.max(0, Math.min(1, k));
const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const easeOut = (k: number) => 1 - (1 - k) ** 3;
/** In, held, then out: 0 → 1 → 0 over [a, b] … [c, d]. */
const life = (t: number, a: number, b: number, c: number, d: number) =>
  Math.min(span(t, a, b), 1 - span(t, c, d));
const hex = (c: string) => parseInt(c.slice(1), 16);

/** A season's colours for its entrance (shared data: SEASON_THEMES). */
function colours(id: string) {
  const item = JOURNEY_ITEM_BY_ID[id];
  const theme = id.slice("season-".length, -"-entrance".length);
  const season = SEASON_THEMES[theme as SeasonTheme];
  return {
    color: hex(item.color),
    accent: hex(item.accent),
    look: { ink: hex(season.dark), core: hex(season.entranceCore) },
  };
}
/** A ring's or star's edge (the season's dark) and light core. */
type Look = { ink: number; core: number };

/** Where star `i` lands, and when it starts to fall (in fives, near and
 * far stars mixed). */
function landing(i: number) {
  return { ...STAR_SPOTS[i], start: ((i * 3) % 5) * 0.05 };
}

/** A ring on the ground, its far half on `back` and its near half on `front`. */
function groundRing(
  back: G,
  front: G,
  x: number,
  gy: number,
  width: number,
  flat: number,
  line: number,
  color: number,
  look: Look,
  alpha: number,
) {
  const rx = width / 2,
    ry = rx * flat;
  for (const near of [false, true]) {
    const layer = near ? front : back;
    const pts = groundHalfRing(x, gy, rx, ry, near, 32);
    const stroke = (w: number, c: number, a: number) => {
      layer.lineStyle(w, c, a).beginPath();
      pts.forEach((p, i) =>
        i ? layer.lineTo(p.x, p.y) : layer.moveTo(p.x, p.y),
      );
      layer.strokePath();
    };
    // Glow, a thin edge so it reads on light courts, the colour, and a
    // hot core so it reads as light, not as a line drawn on the floor.
    stroke(line * 3, color, 0.3 * alpha);
    stroke(line * 1.5, look.ink, 0.45 * alpha);
    stroke(line, color, alpha);
    stroke(line * 0.5, look.core, alpha);
  }
}

/** One star: a soft glow, an ink edge, the star in its colour and a light
 * core. */
function star(
  g: G,
  x: number,
  y: number,
  s: number,
  color: number,
  look: Look,
  alpha: number,
) {
  if (alpha <= 0.01) return;
  g.fillStyle(color, 0.3 * alpha).fillCircle(x, y, s * 2.1);
  sparkle(g, x, y, s * 1.2, look.ink, 0.45 * alpha);
  sparkle(g, x, y, s, color, alpha);
  sparkle(g, x, y, s * 0.5, look.core, alpha);
}

/**
 * The entrance at `t` seconds. `y` is the feet line's origin; `front`
 * is the layer over the fighter (the match's rig passes it; a stage or the
 * Plaza without one draws everything behind). `flat`: the ground plane's
 * flatness (a match's, unless the caller's ground is seen otherwise).
 */
function drawSeasonEntrance(
  id: string,
  under: G,
  x: number,
  y: number,
  sc: number,
  t: number,
  front: G = under,
  flat = BATTLE_GROUND_FLAT,
) {
  const { color, accent, look } = colours(id);
  const gy = y + WORLD_ART.fighterFeet * sc;
  // The ring: opens from the first landing, then fades.
  const ringAlpha = life(t, RING.open, RING.open + 0.12, RING.fade, RING.gone);
  if (ringAlpha > 0.01) {
    const k = easeOut(span(t, RING.open, RING.wide));
    const width = (36 + (RING_WIDTH - 36) * k) * sc;
    groundRing(
      under,
      front,
      x,
      gy,
      width,
      flat,
      3.2 * sc,
      color,
      look,
      ringAlpha,
    );
    groundRing(
      under,
      front,
      x,
      gy,
      width * 0.7,
      flat,
      2 * sc,
      accent,
      look,
      0.85 * ringAlpha,
    );
  }
  // The stars: each falls onto its spot, twinkles as it lands, and fades.
  for (let i = 0; i < STAR_SPOTS.length; i++) {
    const { a, r, start } = landing(i);
    const near = Math.sin(a) > 0;
    const layer = near ? front : under;
    const lx = x + Math.cos(a) * r * (RING_WIDTH / 2) * sc,
      ly = gy + Math.sin(a) * r * (RING_WIDTH / 2) * flat * sc;
    const c = i % 2 ? color : accent;
    const k = span(t, start, start + FALL);
    if (t < start) continue;
    if (k < 1) {
      // Falling, faster as it comes: in from nothing over its first third.
      const height = (78 + (i % 3) * 12) * sc * (1 - k * k);
      const alpha = span(k, 0, 0.35);
      layer
        .lineStyle(2.6 * sc, c, 0.5 * alpha)
        .lineBetween(lx, ly - height - 16 * sc * k, lx, ly - height);
      star(layer, lx, ly - height, (i % 3 ? 6.5 : 8.5) * sc, c, look, alpha);
      continue;
    }
    // Landed: a twinkle that swells and fades out.
    const after = span(t, start + FALL, start + FALL + TWINKLE);
    if (after >= 1) continue;
    const swell = Math.sin(Math.PI * Math.min(1, after * 1.6));
    const s = (7 + 5 * swell) * sc;
    star(layer, lx, ly - 2 * sc, s, c, look, 1 - after * after);
  }
}

/** The four seasons' entrances, as entrances that draw. */
export const SEASON_DRAWN_ENTRANCES: Record<string, DrawnEntrance> =
  Object.fromEntries(
    (Object.keys(SEASON_THEMES) as SeasonTheme[]).map((theme) => {
      const id = `season-${theme}-entrance`;
      const entrance: DrawnEntrance = {
        length: LENGTH,
        // Across: the ring's widest and its glow, the outer stars' glow.
        // Up: stars fall from up to 102 units over the ground (21 under
        // the origin), with their streaks and glow. Down: the near stars'
        // twinkle and glow, past the ring's near edge.
        reach: { w: 160, h: 196, feet: 0.66 },
        still: LAST_LANDING + 0.1,
        draw: (under, x, y, sc, t, front, flat) =>
          drawSeasonEntrance(id, under, x, y, sc, t, front, flat),
      };
      return [id, entrance];
    }),
  );
