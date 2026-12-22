/**
 * The Sheep Field (chapter 4): a flock of sheep clouds on the turf, asleep
 * until the morning, inside a low fence. A sheep here is a cloud with a dusky face, as over the
 * Cloud Deck (world-art/cloud-deck-parts.ts sleepingSheep), without its
 * lettered Zs: no words in a picture.
 */
import { blob, css, ink, mix, pen, rng, type Ctx } from "./brush";
import { form } from "./heights-form";
import { HEIGHTS, lit, type HeightsLight } from "./heights-light";
import { on, type Stone } from "./heights-stones";

/** An awake sheep stands this much of its length over its feet. */
const LEGS = 0.17;

/**
 * A sheep cloud, `s` long, at (x, y); `dir` is where it faces. It lies
 * asleep, or `awake` it is up on its feet.
 */
export function sheepCloud(
  c: Ctx,
  x: number,
  foot: number,
  s: number,
  seed: number,
  light: HeightsLight,
  dir: -1 | 1 = 1,
  far = 0,
  awake = false,
) {
  const y = awake ? foot - s * LEGS : foot;
  if (awake) sheepLegs(c, x, foot, s, light, far);
  const r = rng(seed);
  // A heap of puffs, small round the edge, the big ones on its back.
  const puffs: [number, number, number][] = [];
  const ring = 13;
  for (let i = 0; i < ring; i++) {
    const a = Math.PI + (i / (ring - 1)) * Math.PI;
    puffs.push([
      x + Math.cos(a) * s * 0.41,
      y - s * 0.17 + Math.sin(a) * s * (0.27 + r() * 0.05),
      s * (0.095 + r() * 0.04),
    ]);
  }
  for (let i = 0; i < 7; i++)
    puffs.push([
      x + (i / 6 - 0.5) * s * 0.86,
      y - s * 0.1,
      s * (0.1 + r() * 0.025),
    ]);
  const inner: [number, number, number][] = Array.from(
    { length: 12 },
    (_, i) => [
      x + (((i % 4) + 0.5) / 4 - 0.5 + (r() - 0.5) * 0.12) * s * 0.74,
      y - s * (0.36 - Math.floor(i / 4) * 0.12 + (r() - 0.5) * 0.04),
      s * (0.12 + r() * 0.03),
    ],
  );
  const wool = mix(HEIGHTS.cream, light.haze, far);
  const outline = (grow: number) => {
    c.beginPath();
    for (const [px, py, pr] of puffs) {
      c.moveTo(px + pr + grow, py);
      c.arc(px, py, pr + grow, 0, Math.PI * 2);
    }
    c.rect(x - s * 0.38, y - s * 0.36, s * 0.76, s * 0.3);
    // Solid under the crown's puffs, or ink shows between two of them.
    c.moveTo(x + s * 0.41, y - s * 0.17);
    c.ellipse(x, y - s * 0.17, s * 0.41, s * 0.28, 0, 0, Math.PI * 2);
  };
  // Ink under the fleece's outline, then the fleece in one mass.
  outline(pen(2) / 2 + 0.7);
  c.fillStyle = css([78, 56, 92], 0.8 * (1 - far * 0.6));
  c.fill();
  outline(0);
  c.fillStyle = css(lit(wool, -0.75, light));
  c.fill();
  c.save();
  outline(0);
  c.clip();
  for (const [px, py, pr] of [
    ...puffs.slice(0, ring),
    ...inner,
    ...puffs.slice(ring),
  ]) {
    // Each puff a ball: shade round its foot, then its lit crown.
    const low = Math.max(0, 1 - (y - py) / (s * 0.42));
    const t = 0.5 + (light.side * (px - x) * 1.7) / s - low * 0.8;
    const g = c.createRadialGradient(
      px + light.side * pr * 0.35,
      py - pr * 0.4,
      pr * 0.1,
      px,
      py,
      pr * 1.12,
    );
    g.addColorStop(0, css(lit(wool, t * 0.8 + 0.2, light)));
    g.addColorStop(0.55, css(lit(wool, t * 0.5 - 0.1, light)));
    g.addColorStop(0.9, css(lit(wool, -0.75, light), 0.9));
    g.addColorStop(1, css(lit(wool, -0.75, light), 0));
    c.fillStyle = g;
    c.fillRect(px - pr * 1.2, py - pr * 1.2, pr * 2.4, pr * 2.4);
  }
  c.restore();
  // The head, on the turf in its sleep, an ear either side.
  const hx = x + dir * s * 0.45,
    hy = y - s * 0.15,
    hr = s * 0.13;
  for (const k of [-1, 1])
    form(
      c,
      (p) => {
        p.beginPath();
        p.ellipse(
          hx + k * hr * 1.05,
          hy - hr * 0.35,
          hr * 0.55,
          hr * 0.28,
          k * 0.5,
          0,
          Math.PI * 2,
        );
      },
      { x: hx - hr * 1.8, y: hy - hr, w: hr * 3.6, h: hr * 1.4 },
      HEIGHTS.face,
      light,
      { far, line: 1.5, grain: 0 },
    );
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(hx, hy, hr, hr * 1.08, 0, 0, Math.PI * 2);
    },
    { x: hx - hr, y: hy - hr * 1.1, w: hr * 2, h: hr * 2.2 },
    HEIGHTS.face,
    light,
    { far, line: 1.6, grain: 0.2 },
  );
  for (const [k, d] of [
    [-0.5, 0.36],
    [0, 0.44],
    [0.5, 0.36],
  ]) {
    c.beginPath();
    c.arc(hx + k * hr, hy - hr * 0.92, d * hr, 0, Math.PI * 2);
    c.fillStyle = css(lit(wool, 0.3, light));
    c.fill();
  }
  c.strokeStyle = css(HEIGHTS.cream, 0.95);
  c.lineWidth = pen(Math.max(1.6, s * 0.018));
  c.lineCap = "round";
  for (const k of [-1, 1]) {
    if (awake) {
      const ex = hx + k * hr * 0.42,
        ey = hy - hr * 0.04;
      c.beginPath();
      c.arc(ex, ey, hr * 0.25, 0, Math.PI * 2);
      c.fillStyle = css(HEIGHTS.cream);
      c.fill();
      c.beginPath();
      c.arc(ex + dir * hr * 0.06, ey + hr * 0.03, hr * 0.14, 0, Math.PI * 2);
      c.fillStyle = css(HEIGHTS.rockDeep);
      c.fill();
    } else {
      c.beginPath();
      c.arc(
        hx + k * hr * 0.42,
        hy - hr * 0.02,
        hr * 0.24,
        Math.PI * 0.12,
        Math.PI * 0.88,
      );
      c.stroke();
    }
    blob(
      c,
      hx + k * hr * 0.6,
      hy + hr * 0.42,
      hr * 0.3,
      hr * 0.2,
      [255, 170, 200],
      0.6,
    );
  }
}

/** Four short legs, the far pair a step in. */
function sheepLegs(
  c: Ctx,
  x: number,
  foot: number,
  s: number,
  light: HeightsLight,
  far: number,
) {
  const w = s * 0.075,
    top = foot - s * (LEGS + 0.12);
  for (const [at, up] of [
    [-0.18, 0.025],
    [0.24, 0.025],
    [-0.28, 0],
    [0.14, 0],
  ]) {
    const left = x + at * s,
      base = foot - up * s;
    form(
      c,
      (p) => {
        p.beginPath();
        p.roundRect(left, top, w, base - top, w * 0.35);
      },
      { x: left, y: top, w, h: base - top },
      HEIGHTS.face,
      light,
      { far, line: 1.5, grain: 0.1 },
    );
  }
}

/** A post-and-rail fence along spots on a stone (its back edge, mostly). */
export function fence(
  c: Ctx,
  s: Stone,
  spots: readonly (readonly [number, number])[],
  h: number,
  light: HeightsLight,
) {
  const pts = spots.map(([u, v]) => on(s, u, v));
  for (const k of [0.42, 0.82]) {
    c.beginPath();
    pts.forEach(([x, y], i) =>
      i ? c.lineTo(x, y - h * k) : c.moveTo(x, y - h * k),
    );
    ink(c, 5, 0.6);
    c.lineWidth = pen(3.4);
    c.strokeStyle = css(lit(HEIGHTS.woodLit, 0, light));
    c.stroke();
  }
  for (const [x, y] of pts)
    form(
      c,
      (p) => {
        p.beginPath();
        p.roundRect(x - h * 0.08, y - h, h * 0.16, h, [
          h * 0.08,
          h * 0.08,
          0,
          0,
        ]);
      },
      { x: x - h * 0.08, y: y - h, w: h * 0.16, h },
      HEIGHTS.wood,
      light,
      { line: 1.6 },
    );
}
