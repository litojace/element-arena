import { mix } from "../fx-timing";
import {
  drawsTriangles,
  glow,
  hop,
  layerAt,
  nearness,
  PASSER,
  shape,
  SHADE,
  spot,
  spread,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import { bar, mark } from "./critter";
import { bead } from "./round";

/**
 * Ember Festival, direction C: four little ember sprites, sooty and round
 * with a flame for hair, dance round the fighter with one long paper streamer
 * in their hands; one beats a drum.
 */
const SOOT = { ink: 0x150d14, base: 0x4a333c, lit: 0x7d5a5e, glow: 0xff8a2a },
  FLAME = { ink: 0xb8430f, base: 0xff8a1f, mid: 0xffc23a, core: 0xfff3b0 },
  PAPER = { ink: 0x6a2410, base: 0xff8a2b, lit: 0xffd35c, back: 0xd9581b },
  DRUM = { ink: 0x3e1016, side: 0xd8372b, skin: 0xfff0d0, gold: 0xffc83d };
const COUNT = 4,
  R = 54;

const lift = (s: AuraStage, i: number) => 3.6 * hop(s, 900, (i % 2) * 0.5, 0.5);
const size = (a: number) => mix(1.05, 1.16, (nearness(a) + 1) / 2) * PASSER;

/** Where a sprite's hand is, to one side of it. */
function hand(s: AuraStage, i: number, a: number, side: number): Pt {
  const k = size(a),
    p = spot(s, a + side * 0.23, R, (13.5 + lift(s, i)) * k);
  return p;
}

function streamer(s: AuraStage, turn: number) {
  const SEGS = drawsTriangles(s.back) ? 6 : 12,
    W = 3.5;
  for (const { i, a } of spread(COUNT, turn)) {
    const next = a + TAU / COUNT,
      j = (i + 1) % COUNT,
      // The drummer has its hands full: it wears the end like a belt.
      from = a + (i ? 0.23 : 0.06),
      to = next - (j ? 0.23 : 0.06),
      at = (k: number): Pt => {
        const b = mix(from, to, k),
          up = mix(
            (13.5 + lift(s, i)) * size(a),
            (13.5 + lift(s, j)) * size(next),
            k,
          ),
          sag = 4.6 * 4 * k * (1 - k);
        return spot(
          s,
          b,
          R,
          up - sag * 0.75 + 1.5 * Math.sin(k * 9 - s.t / 380 + i),
        );
      };
    for (const pass of [0, 1])
      for (let n = 0; n < SEGS; n++) {
        const [k0, k1] = [n / SEGS, (n + 1) / SEGS],
          [p, q] = [at(k0), at(k1)],
          // Its ends go behind the sprites that hold them.
          k = (k0 + k1) / 2,
          g = layerAt(s, k < 0.35 ? a : k > 0.65 ? next : mix(from, to, k)),
          // Square to the way it goes.
          out = (b: number) => {
            const [x, y] = [Math.cos(b) * s.flat, Math.sin(b)],
              long = Math.hypot(x, y);
            return { x: x / long, y: y / long };
          },
          [o, w] = [out(mix(from, to, k0)), out(mix(from, to, k1))],
          edge = (y: number) => [
            { x: p.x + o.x * (y - 1), y: p.y + o.y * (y - 1) },
            { x: q.x + w.x * (y - 1), y: q.y + w.y * (y - 1) },
          ];
        if (!pass) strip(g, edge(-1.3), edge(W + 1.3), PAPER.ink);
        else strip(g, edge(0), edge(W), n % 2 ? PAPER.lit : PAPER.base);
      }
  }
}

function hair(g: G, s: AuraStage, p: Pt, k: number, i: number) {
  const tongue = (
    x: number,
    high: number,
    w: number,
    color: number,
    grow: number,
  ) => {
    const lean = 2.2 * swing(s, 1100, i * 0.31 + x * 0.05),
      c = { x: p.x + x * k, y: p.y - 5.5 * k };
    shape(
      g,
      [
        { x: c.x - (w + grow) * k, y: c.y },
        { x: c.x - (w * 0.8 + grow) * k, y: c.y - high * 0.36 * k },
        { x: c.x + (lean + x * 0.45) * k, y: c.y - (high + grow * 1.7) * k },
        { x: c.x + (w * 0.8 + grow) * k, y: c.y - high * 0.36 * k },
        { x: c.x + (w + grow) * k, y: c.y },
      ],
      color,
    );
  };
  const TONGUES = [
    [-5.4, 9, 3.4],
    [5.4, 9, 3.4],
    [0, 15, 4.8],
  ];
  for (const [x, h, w] of TONGUES) tongue(x, h, w, FLAME.ink, 1.3);
  for (const [x, h, w] of TONGUES) tongue(x, h, w, FLAME.base, 0);
  tongue(0, 9.6, 3.2, FLAME.mid, 0);
  if (!drawsTriangles(g)) tongue(0, 5, 1.7, FLAME.core, 0);
}

/** Its drum, held in front of it. */
function drum(g: G, c: Pt, k: number) {
  const d = { x: c.x, y: c.y + 7.4 * k };
  bead(g, { x: d.x, y: d.y + 3.4 * k }, 7.6 * k, DRUM.ink, {
    few: 5,
    high: 4 * k,
  });
  bar(g, d, { x: d.x, y: d.y + 3.4 * k }, [7.6 * k, 7.6 * k], DRUM.ink);
  bead(g, d, 7.6 * k, DRUM.ink, { few: 5, high: 4 * k });
  bead(g, { x: d.x, y: d.y + 3.2 * k }, 6.4 * k, DRUM.side, {
    few: 5,
    high: 2.9 * k,
  });
  bar(g, d, { x: d.x, y: d.y + 3.2 * k }, [6.4 * k, 6.4 * k], DRUM.side);
  bead(g, d, 6.4 * k, DRUM.gold, { few: 5, high: 2.9 * k });
  bead(g, d, 5.2 * k, DRUM.skin, { few: 5, high: 2.1 * k });
}

function sprite(s: AuraStage, i: number, a: number) {
  const g = layerAt(s, a),
    k = size(a),
    up = lift(s, i),
    foot = spot(s, a, R),
    c = { x: foot.x, y: foot.y - (12.4 + up) * k },
    drums = i === 0,
    // It looks away from the fighter: those behind show their backs.
    seen = 0.62 + nearness(a) * 1.4;
  if (drums && seen <= 0.3) drum(g, c, k);
  // Feet, arms, then the round of soot with its fuzzy edge.
  for (const side of [-1, 1]) {
    const f = {
      x: c.x + side * 4 * k,
      y: c.y + 10.6 * k + (side > 0 ? up * 0.3 * k : 0),
    };
    bead(g, f, 3.4 * k, SOOT.ink, { few: 5, high: 2.4 * k });
    bead(g, f, 2.2 * k, SOOT.glow, { few: 4, high: 1.3 * k });
    const to = drums
      ? {
          x: c.x + side * 11 * k,
          y: c.y + (2 - 5 * Math.max(0, side * swing(s, 450))) * k,
        }
      : hand(s, i, a, side);
    bar(
      g,
      { x: c.x + side * 7 * k, y: c.y + 2 * k },
      to,
      [2 * k, 1.8 * k],
      SOOT.ink,
      0.6,
    );
    bead(g, to, 2.6 * k, SOOT.ink, { few: 5 });
    bead(g, to, 1.5 * k, SOOT.glow, { few: 4 });
  }
  hair(g, s, c, k, i);
  const FUZZ = drawsTriangles(g) ? 9 : 14;
  for (let n = 0; n < FUZZ; n += 1) {
    const b = (n / FUZZ) * TAU,
      to = (by: number, r: number): Pt => ({
        x: c.x + Math.cos(b + by) * r * k,
        y: c.y + Math.sin(b + by) * r * k * 0.96,
      });
    shape(g, [to(-0.2, 9.4), to(0, 12.4), to(0.2, 9.4)], SOOT.ink);
  }
  bead(g, c, 10.6 * k, SOOT.ink, { few: 5, high: 10.2 * k });
  bead(g, c, 9.4 * k, SOOT.base, { few: 5, high: 9 * k });
  bead(g, { x: c.x - 1.6 * k, y: c.y - 4.6 * k }, 5.6 * k, SOOT.lit, {
    few: 5,
    high: 2.8 * k,
  });
  // Embers glow through the soot under it.
  bead(g, { x: c.x, y: c.y + 6.6 * k }, 4.4 * k, SOOT.glow, {
    few: 5,
    high: 1.4 * k,
  });
  const at = (x: number, y: number): Pt => ({
    x:
      c.x +
      (Math.cos(a) * 0.36 + x * (1 - 0.2 * Math.abs(Math.cos(a)))) * 9.4 * k,
    y: c.y + y * 9.4 * k,
  });
  for (const side of [-1, 1]) {
    const eye = at(side * 0.4, -0.02);
    mark(g, eye, 3.5 * k, 0xffffff, seen, 4 * k);
    mark(
      g,
      { x: eye.x + Math.cos(a) * 0.7 * k, y: eye.y + 0.4 * k },
      2.1 * k,
      0x1d0f14,
      seen,
      2.6 * k,
    );
    mark(
      g,
      { x: eye.x - 0.6 * k, y: eye.y - 0.8 * k },
      0.9 * k,
      0xffffff,
      seen,
    );
    mark(g, at(side * 0.72, 0.42), 1.6 * k, 0xff7d6a, seen, 1 * k);
  }
  mark(g, at(0, 0.42), 1.7 * k, 0xffc9a8, seen, 1.2 * k);
  if (drums && seen > 0.3) drum(g, c, k);
}

export function drawEmberDraftC(s: AuraStage) {
  const turn = turnAt(s) + 1.2,
    all = spread(COUNT, turn);
  for (const { a } of all) {
    const p = spot(s, a, R),
      k = size(a);
    s.back
      .fillStyle(SHADE, 0.3)
      .fillEllipse(p.x + 1.5, p.y + 0.6, 22 * k, 22 * k * s.flat, 10);
    if (s.lavish) glow(s.back, p, 19 * k, 0xffa733, 0.42, s.flat);
  }
  streamer(s, turn);
  for (const { i, a } of all) sprite(s, i, a);
}
