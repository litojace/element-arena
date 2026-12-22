/**
 * The garden's lily pond from above (panel 6): the bank at the back where
 * you stand, still water in the full Glare, lilies, the glass roofs beyond.
 */
import { GARDEN_BOXES } from "../mirror-garden-places";
import { FRAME } from "../vale-frame";
import {
  castShade,
  clamp01,
  css,
  fbm,
  hash01,
  mix,
  pen,
  rng,
  texture,
  tone,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { gravelAt, lilyFlower, lilyPad, petals } from "./mirror-garden-parts";
import { marbleAt } from "./promenade-marble";
import { PROM } from "./promenade-palette";
import { flowerHeap, hedgeFill } from "./promenade-planting";
import { TAU, glint } from "./promenade-props";
import { inkAt } from "./promenade-view";
import { longRoof } from "./promenade-terrace";

const plain = (col: RGB) => col;
/** The water's edge, an ellipse seen from high up. */
const POND = { x: 1800, y: 640, rx: 1560, ry: 296, rim: 46 } as const;
/** How far inside the pond a point is: 0 at its middle, 1 at its edge. */
const inPond = (x: number, y: number, grow = 0) => {
  const { x: cx, y: cy, rx, ry } = POND;
  // A square-shouldered oval, as a garden's pool is cut.
  return (
    (Math.abs((x - cx) / (rx + grow)) ** 2.6 +
      Math.abs((y - cy) / (ry + grow * 0.62)) ** 2.6) **
    (1 / 2.6)
  );
};

export function gardenPond(c: Ctx) {
  // The roofs of the boulevard along the top, then a hedge.
  c.fillStyle = css(PROM.glareSkyLow);
  c.fillRect(0, 0, FRAME.w, 200);
  c.save();
  c.translate(0, -530);
  longRoof(c, () => {});
  c.restore();
  c.fillStyle = css(PROM.glareHaze, 0.4);
  c.fillRect(0, 0, FRAME.w, 130);
  texture(c, 0, 110, FRAME.w, FRAME.h - 110, 1.5, (x, y) => {
    const at = inPond(x, y),
      rim = inPond(x, y, POND.rim);
    if (at < 1) return [...waterAt(x, y, at), 255];
    if (rim < 1) return [...copingAt(x, y), 255];
    // A gravel walk hugs the coping; lawn past it.
    const walk = inPond(x, y, POND.rim + 96);
    if (walk < 1) return [...gravelAt(x, y * 1.7, 1), 255];
    let col = mix(PROM.hedge, PROM.hedgeLit, 0.34);
    col = tone(col, (fbm(x / 130, y / 80, 81, 3) - 0.5) * 0.42);
    col = tone(col, (valueNoise(x / 2.6, y / 5, 83) - 0.5) * 0.36);
    return [...col, 255];
  });
  outline(c, 0);
  outline(c, POND.rim);
  hedgeFill(c, 1, plain, {
    pts: [
      [-20, 178],
      [-20, 92],
      [FRAME.w + 20, 92],
      [FRAME.w + 20, 178],
    ],
    side: 1,
    seed: 85,
    tan: true,
    leaf: 10,
  });
  for (const x of [250, 620, 1010, 2620, 3010, 3380])
    flowerHeap(c, 1, plain, { x, y: 226, w: 250, h: 56, n: 60, seed: 460 + x });
  lilies(c);
  petals(c, { x: 500, y: 420, w: 2600, h: 400, n: 46, seed: 465 });
  for (const [x, y, r] of [
    [1290, 505, 22],
    [2330, 480, 26],
    [2060, 760, 20],
    [880, 640, 18],
  ])
    glint(c, x, y, r);
}
function outline(c: Ctx, grow: number) {
  c.beginPath();
  const n = 120;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU,
      cs = Math.cos(a),
      sn = Math.sin(a);
    const x =
        POND.x + Math.sign(cs) * Math.abs(cs) ** (2 / 2.6) * (POND.rx + grow),
      y =
        POND.y +
        Math.sign(sn) * Math.abs(sn) ** (2 / 2.6) * (POND.ry + grow * 0.62);
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  inkAt(c, 1, 2.6, 0.75);
}

/** Water by depth, the sky's glare on it, thin light nets under it. */
function waterAt(x: number, y: number, at: number): RGB {
  let col = mix(PROM.waterDeep, PROM.water, clamp01(0.3 + at * 0.45));
  const net = Math.abs(
    fbm(x / 64 + 0.4 * Math.sin(y / 40), y / 30, 91, 3) - 0.5,
  );
  col = mix(col, PROM.waterLit, clamp01(1 - net / 0.035) * 0.4);
  // The Glare comes from the east: long bright lanes across the ripples.
  const lane = fbm(x / 420, y / 13, 93, 3);
  const east = clamp01((x - 900) / 2400);
  col = mix(col, PROM.white, clamp01((lane - 0.52) * 5) * (0.22 + east * 0.5));
  // The coping's shade on the water at the back, its light at the front.
  if (y < POND.y)
    col = tone(
      col,
      -0.42 * clamp01((at - 0.86) / 0.14) * clamp01((POND.y - y) / 190),
    );
  return col;
}
/** The marble lip, in long blocks cut to the curve. */
function copingAt(x: number, y: number): RGB {
  const a = Math.atan2((y - POND.y) / POND.ry, (x - POND.x) / POND.rx);
  const block = (a / TAU) * 44,
    n = Math.floor(block),
    f = block - n;
  let col = tone(marbleAt(x, y, 95, hash01(n, 2)), 0.14);
  if (f < 0.03) col = mix(col, PROM.marbleDeep, 0.6);
  return y > POND.y ? tone(col, -0.05) : col;
}

function lilies(c: Ctx) {
  const r = rng(470);
  const pads: { x: number; y: number; r: number; k: number }[] = [];
  // In drifts round the edge: the middle is left clear for who floats there.
  for (const [cx, cy, n, wide] of [
    [640, 560, 9, 250],
    [900, 790, 8, 230],
    [2760, 540, 9, 260],
    [2900, 760, 9, 240],
    [1620, 440, 5, 200],
  ])
    for (let i = 0; i < n * 6 && pads.length < 60; i++) {
      const x = cx + (r() - 0.5) * wide * 2,
        y = cy + (r() - 0.5) * wide * 0.62,
        size = 34 + r() * 40;
      if (inPond(x, y) > 0.86) continue;
      if (pads.some((p) => Math.hypot(p.x - x, (p.y - y) * 2) < p.r + size))
        continue;
      pads.push({ x, y, r: size, k: r() });
    }
  pads.sort((a, b) => a.y - b.y);
  castShade(
    c,
    (g) => {
      for (const p of pads) {
        g.beginPath();
        g.ellipse(p.x - 6, p.y + 8, p.r, p.r * 0.5, 0, 0, TAU);
        g.fill();
      }
    },
    6,
  );
  pads.forEach((p, i) => {
    lilyPad(c, { ...p, k: 0.52, turn: p.k * TAU, seed: i });
    if (p.k > 0.6)
      lilyFlower(
        c,
        p.x + p.r * 0.1,
        p.y,
        p.r * 0.62,
        i % 3 ? PROM.petals[0] : PROM.petals[1],
      );
  });
}

/**
 * The water round whoever floats in the middle: it lies over them from the
 * waist down, clear enough to guess at, with slow rings going out from them.
 */
export function floatWater(c: Ctx) {
  const box = GARDEN_BOXES.float;
  const cx = box.w / 2,
    line = 74;
  const near = (x: number, y: number) =>
    Math.hypot((x - cx) / (box.w * 0.46), (y - line) / (box.h - line - 6));
  texture(c, 0, line - 26, box.w, box.h - line + 26, 1.5, (x, y) => {
    // The surface meets the body in a curve, lowest in front.
    const across = (x - cx) / 150,
      meets = line + 24 * Math.sqrt(Math.max(0, 1 - across * across)) - 8;
    const wx = x + box.x,
      wy = y + box.y;
    const under = clamp01((y - meets) / 3) * clamp01((1 - near(x, y)) * 9);
    return [...waterAt(wx, wy, inPond(wx, wy)), 252 * under];
  });
  const ring = (rx: number, a: number, wide: number, from = 0, to = TAU) => {
    for (const [dy, col] of [
      [2.5, tone(PROM.waterDeep, -0.2)],
      [0, PROM.waterLit],
    ] as const) {
      c.beginPath();
      c.ellipse(cx, line - 4 + dy, rx, rx * 0.24, 0, from, to);
      c.strokeStyle = css(col, a);
      c.lineWidth = pen(wide);
      c.lineCap = "round";
      c.stroke();
    }
  };
  // In front of the body only at the waist; whole rings farther out.
  ring(126, 0.95, 5.3, 0.06, Math.PI - 0.06);
  ring(190, 0.7, 4.5, -0.5, Math.PI + 0.35);
  ring(262, 0.46, 4, 0.2, Math.PI * 0.86);
  ring(262, 0.4, 4, Math.PI * 1.1, Math.PI * 1.34);
  ring(262, 0.4, 4, Math.PI * 1.7, Math.PI * 1.9);
}

/** Big lily pads across the foot of the shot, nearer than the pond. */
export function nearLilies(c: Ctx) {
  const { w, h } = GARDEN_BOXES.lilies;
  const pads: readonly (readonly [number, number, number])[] = [
    [150, 130, 128],
    [420, 176, 150],
    [w - 720, 188, 140],
    [w - 440, 142, 138],
    [w - 150, 170, 140],
  ];
  pads.forEach(([x, y, r], i) => {
    if (y + r * 0.4 > h + 80) return;
    lilyPad(c, { x, y, r, k: 0.42, turn: i * 2.1, seed: 80 + i });
    if (i % 2 === 0)
      lilyFlower(c, x + 14, y - 6, r * 0.52, PROM.petals[i % 4 ? 1 : 0]);
  });
}
