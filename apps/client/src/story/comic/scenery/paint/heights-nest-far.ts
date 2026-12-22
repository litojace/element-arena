/**
 * The Cloud Deck from the town, far off and higher than the eye (chapter 4,
 * panel 1): the belly of its stone, its carved plum face, the balustrade,
 * and over them the great nest of cushions under a gilded crescent, as
 * world-art/cloud-deck.ts paints it up close. Nobody is drawn in the nest.
 */
import { bloom, css, fbm, ink, mix, pen, trace, type Ctx } from "./brush";
import { crescentHeadboard, pillow } from "./heights-cushions";
import { form, lampLight } from "./heights-form";
import { rockFace } from "./heights-rock";
import { HEIGHTS, lit, type HeightsLight } from "./heights-light";

/** The deck's front edge is centred on (x, y) and `w` wide. */
export function nestFromAfar(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  light: HeightsLight,
  far = 0.24,
) {
  const k = w / 600; // its own units: a deck 600 wide
  nestHeap(c, x, y, k, light, far);
  belly(c, x, y, w, k, light, far);
  balustrade(c, x, y, w, k, light, far);
}

/** The nest itself: its cushions under the crescent, and its light. */
export function nestHeap(
  c: Ctx,
  x: number,
  y: number,
  k: number,
  light: HeightsLight,
  far: number,
) {
  // The crescent's light on the air behind it.
  bloom(c, x, y - 150 * k, 300 * k, 220 * k, HEIGHTS.goldLit, 0.4);
  crescentHeadboard(c, x, y - 165 * k, 122 * k, light, far);
  cushions(c, x, y - 34 * k, k, light, far);
}

/** Pillows heaped high, the biggest at the foot. */
function cushions(
  c: Ctx,
  x: number,
  y: number,
  k: number,
  light: HeightsLight,
  far: number,
) {
  const cloth = HEIGHTS.cloth;
  const heap: [number, number, number, number, number, keyof typeof cloth][] = [
    [-6, -98, 96, 62, 0.08, "sky"],
    [-84, -62, 112, 68, -0.22, "lilac"],
    [82, -60, 114, 68, 0.24, "butter"],
    [-2, -50, 124, 74, -0.04, "rose"],
    [-140, -14, 104, 62, -0.12, "butter"],
    [146, -12, 104, 62, 0.14, "sky"],
    [-58, -8, 122, 66, 0.08, "mint"],
    [62, -6, 124, 66, -0.07, "lilac"],
  ];
  for (const [dx, dy, pw, ph, rot, col] of heap) {
    c.save();
    c.translate(x + dx * k, y + dy * k);
    c.rotate(rot);
    pillow(c, pw * k, ph * k, cloth[col], light, far);
    c.restore();
  }
}

function belly(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  k: number,
  light: HeightsLight,
  far: number,
) {
  const N = 40;
  const y0 = y + 30 * k;
  const pts: [number, number][] = [
    [x - w * 0.47, y0],
    [x + w * 0.47, y0],
  ];
  for (let i = N; i >= 0; i--) {
    const t = i / N;
    const body = Math.sin(Math.PI * t) ** 0.8;
    const spike = Math.abs(((t * 7) % 1) - 0.5) * 2;
    pts.push([
      x + (t - 0.5) * w * 0.9,
      y0 + 175 * k * body * (0.42 + 0.35 * fbm(t * 6, 1, 77, 2) + 0.4 * spike),
    ]);
  }
  c.save();
  trace(c, pts);
  c.clip();
  rockFace(c, { x: x - w / 2, y: y0, w, h: 200 * k }, light, {
    seed: 71,
    k: 0.8 * k,
    far,
    // Its points are lost in the evening air.
    sink: { into: light.haze, from: 0.4, most: 0.6 },
  });
  c.restore();
  trace(c, pts);
  ink(c, 2, 0.35);
}

/** The deck's carved face and its rail, open for `gap` each side of its middle (steps come up there). */
export function balustrade(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  k: number,
  light: HeightsLight,
  far: number,
  gap = 0,
) {
  const open = (px: number) => Math.abs(px - x) < gap;
  const slab = (
    dy: number,
    h: number,
    half: number,
    col: typeof HEIGHTS.marble,
    line = 1.8,
  ) =>
    form(
      c,
      (p) => {
        p.beginPath();
        p.roundRect(x - half, y + dy * k, half * 2, h * k, 4 * k);
      },
      { x: x - half, y: y + dy * k, w: half * 2, h: h * k },
      col,
      light,
      { far, line, grain: 0.3, round: 0.9 },
    );
  // The carved face, its gold bands and studs.
  slab(4, 34, w / 2, HEIGHTS.plum);
  slab(-2, 9, w * 0.512, HEIGHTS.gold, 1.6);
  slab(34, 6, w * 0.49, HEIGHTS.gold, 1.4);
  for (let i = 0; i < 13; i++) {
    c.beginPath();
    c.arc(x + ((i - 6) / 6.6) * (w / 2), y + 21 * k, 4 * k, 0, Math.PI * 2);
    c.fillStyle = css(mix(HEIGHTS.goldLit, light.haze, far));
    c.fill();
  }
  // Balusters under the handrail, posts between, lanterns on some.
  const n = 48;
  for (let i = 0; i <= n; i++) {
    const px = x + (i / n - 0.5) * w * 0.97;
    if (open(px)) continue;
    c.beginPath();
    c.moveTo(px, y - 4 * k);
    c.lineTo(px, y - 34 * k);
    ink(c, 5.4 * k + 1, 0.4);
    c.lineWidth = pen(5.4 * k);
    c.strokeStyle = css(
      mix(
        lit(HEIGHTS.marble, light.side * (i / n - 0.5) * 1.6, light),
        light.haze,
        far,
      ),
    );
    c.stroke();
  }
  // The handrail, in two runs when it opens.
  c.save();
  if (gap) {
    c.beginPath();
    c.rect(x - w, y - 60 * k, w - gap, 120 * k);
    c.rect(x + gap, y - 60 * k, w - gap, 120 * k);
    c.clip();
  }
  slab(-42, 9, w * 0.5, HEIGHTS.marble, 1.6);
  c.restore();
  for (let i = 0; i <= 6; i++) {
    const px = x + (i / 6 - 0.5) * w * 0.97;
    if (open(px)) continue;
    form(
      c,
      (p) => {
        p.beginPath();
        p.rect(px - 8 * k, y - 50 * k, 16 * k, 50 * k);
      },
      { x: px - 8 * k, y: y - 50 * k, w: 16 * k, h: 50 * k },
      HEIGHTS.marble,
      light,
      { far, line: 1.7, grain: 0.3 },
    );
    if (i % 2) continue;
    c.beginPath();
    c.arc(px, y - 58 * k, 7 * k, 0, Math.PI * 2);
    c.fillStyle = css(mix(HEIGHTS.marbleShade, HEIGHTS.lampCore, light.lamps));
    c.fill();
    ink(c, 1.4, 0.5);
    lampLight(c, px, y - 58 * k, 7 * k, light);
  }
}
