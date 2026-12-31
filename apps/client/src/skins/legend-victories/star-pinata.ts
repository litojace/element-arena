import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, mix, pop, span } from "../fx-timing";
import {
  disc,
  limb,
  solidShape,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";

/**
 * A star piñata, as at a birthday party: a round clay heart covered in rows of
 * cut paper, five paper cones with a tassel each. Never seven, a
 * Christmas one's, nor six: no scene carries a sign of a faith. It drops from the papel
 * picado's line on its rope, swings, and bursts: its cones fly off, and
 * sweets and marigold petals pour out and fall to the floor.
 */
const COMES = 0.7,
  /** The left one is hit first. */
  BURSTS = { "-1": 1.3, 1: 1.42 } as const,
  /** How long what was in it stays. */
  SPILL = 0.95;
const ROPE = 45,
  HEART = 12.5,
  CONE = 16.5,
  CONES = 5;
const INK = 0x4a1636;
const TONES = [
  { base: 0xff4a94, lit: 0xffb0d2 },
  { base: 0x25bdb4, lit: 0x9ff0e8 },
  { base: 0xffa62e, lit: 0xffdf9a },
  { base: 0x9a52e6, lit: 0xd9b6ff },
];
const PAPER_ROWS = [0xff4a94, 0xffd23e, 0x25bdb4, 0xf6ead2];
const ROPE_TONE = { ink: 0x3d2212, base: 0xf6ead2 };
const PETAL = { ink: 0x7a3206, base: 0xff9a1a, lit: 0xffcf52 };

interface Place {
  /** Where its rope is tied, and its heart. */
  tied: Pt;
  at: Pt;
  /** How far it has swung, in radians. */
  swing: number;
}
function hangs(way: -1 | 1, tied: Pt, t: number): Place {
  const down = pop(span(t, COMES, COMES + 0.3)),
    since = Math.max(0, t - COMES),
    swing = way * 0.24 * Math.sin(since * 8.5) * Math.min(1, since * 3),
    long = ROPE * mix(0.3, 1, down);
  return {
    tied,
    swing,
    at: {
      x: tied.x + Math.sin(swing) * long,
      y: tied.y + Math.cos(swing) * long,
    },
  };
}

/** One paper cone from the heart outward at `a`, `off` flown away from it. */
function cone(
  g: G,
  s: Stage,
  c: Pt,
  a: number,
  i: number,
  size: number,
  alpha: number,
  plain: boolean,
) {
  const tone = TONES[i % TONES.length],
    on = (d: number, w: number) =>
      s.at({
        x: c.x + (Math.cos(a) * d - Math.sin(a) * w) * size,
        y: c.y + (Math.sin(a) * d + Math.cos(a) * w) * size,
      }),
    foot = HEART * 0.72,
    tip = foot + CONE;
  // The tassel at its point.
  g.lineStyle(1.5 * s.u, tone.base, alpha);
  for (const w of plain ? [0] : [-1.8, 0, 1.8])
    g.strokePoints([on(tip - 1, 0), on(tip + 5, w)]);
  solidShape(
    g,
    [on(foot, -5.4), on(tip, 0), on(foot, 5.4)],
    tone.base,
    INK,
    1.3 * s.u,
    alpha,
  );
  if (plain) return;
  g.fillStyle(tone.lit, alpha).fillPoints(
    [on(foot, -5.2), on(tip - 1, 0), on(foot, -1.6)],
    true,
  );
}

/** Whole, on its rope. */
function whole(g: G, s: Stage, p: Place, a: number, plain: boolean) {
  const rope = [p.tied, p.at].map(s.at);
  g.lineStyle(3 * s.u, ROPE_TONE.ink, a).strokePoints(rope);
  g.lineStyle(1.4 * s.u, ROPE_TONE.base, a).strokePoints(rope);
  for (let i = 0; i < CONES; i++)
    // None where the rope is tied.
    cone(
      g,
      s,
      p.at,
      -TAU / 4 + (TAU * (i + 0.5)) / CONES - p.swing,
      i,
      1,
      a,
      plain,
    );
  const c = s.at(p.at);
  disc(g.fillStyle(INK, a), c.x, c.y, (HEART + 1.4) * s.u);
  // Rows of cut paper round it, each row over the one outside it.
  PAPER_ROWS.forEach((tone, row) => {
    const r = HEART * (1 - row * 0.25);
    g.fillStyle(tone, a).fillPoints(
      Array.from({ length: plain ? 16 : 28 }, (_, i) => {
        const b = (i / (plain ? 16 : 28)) * TAU - p.swing,
          d = r * (i % 2 ? 1 : 0.86) * s.u;
        return { x: c.x + Math.cos(b) * d, y: c.y + Math.sin(b) * d };
      }),
      true,
    );
  });
}

/** A wrapped sweet: a round middle, a twist of paper at both ends. */
function sweet(g: G, p: Pt, r: number, turn: number, i: number, a: number) {
  const tone = TONES[i % TONES.length],
    on = (x: number, y: number): Pt => ({
      x: p.x + (Math.cos(turn) * x - Math.sin(turn) * y) * r,
      y: p.y + (Math.sin(turn) * x + Math.cos(turn) * y) * r,
    });
  for (const way of [-1, 1])
    solidShape(
      g,
      [on(way * 0.7, 0), on(way * 2.1, -0.9), on(way * 2.1, 0.9)],
      tone.lit,
      INK,
      r * 0.26,
      a,
    );
  disc(g.fillStyle(INK, a), p.x, p.y, r * 1.26);
  disc(g.fillStyle(tone.base, a), p.x, p.y, r);
  g.fillStyle(0xffffff, 0.8 * a).fillPoints(
    [on(-0.3, -0.9), on(0.2, -0.95), on(0.35, 0.95), on(-0.15, 0.9)],
    true,
  );
}

/** What was in it: thrown up and out, down to the floor, a hop, and at rest. */
function fallen(at: Pt, i: number, way: number, k: number): Pt {
  const out = mix(-50, 50, hash(i * 3.3 + way)),
    ground = mix(-6, 3, hash(i + 5)),
    up = 10 + 26 * hash(i * 2.1),
    lands = 0.3 + 0.16 * hash(i + 8),
    fall = Math.min(1, k / lands),
    hop = k > lands ? Math.max(0, Math.sin(Math.PI * span(k, lands, 0.68))) : 0,
    // Never out past its pole's side, nor up to the winner's bar.
    x = at.x + out * easeOut(Math.min(1, k * 1.9));
  return {
    x,
    y:
      mix(at.y, ground, fall ** 2) -
      Math.min(up, 108 + at.y) * Math.sin(Math.PI * Math.min(1, fall)) -
      5 * hop,
  };
}
function spill(g: G, s: Stage, at: Pt, way: -1 | 1, k: number, plain: boolean) {
  // Each goes in its own time. The left piñata breaks first, so its sweets
  // lie a little longer: both sides clear together.
  const a = (i: number) => {
    const from = (way < 0 ? 0.71 : 0.6) + 0.16 * hash(i + 21);
    return Math.min(1, k * 14) * (1 - smoothstep(from, from + 0.13, k));
  };
  // Its cones fly off, shrinking to nothing.
  const off = span(k, 0, 0.34);
  if (off < 1)
    for (let i = 0; i < CONES; i += plain ? 2 : 1) {
      const b = -TAU / 4 + (TAU * (i + 0.5)) / CONES,
        far = 20 * easeOut(off);
      cone(
        g,
        s,
        { x: at.x + Math.cos(b) * far, y: at.y + Math.sin(b) * far * 0.8 },
        b + off * 2.4 * (i % 2 ? 1 : -1),
        i,
        0.95 * (1 - 0.6 * off),
        1 - off * off,
        plain,
      );
    }
  // Petals first, so the sweets lie over them.
  for (let i = 0; i < (plain ? 5 : 11); i++) {
    const p = fallen(at, i + 40, way, k * (0.75 + 0.2 * hash(i + 2))),
      turn = i * 1.9 + 7 * Math.min(0.6, k),
      petal = (grow: number) =>
        limb(
          [-1, 0, 1].map((u) =>
            s.at({
              x: p.x + Math.cos(turn) * u * 4 * grow,
              y: p.y + Math.sin(turn) * u * 3 * grow,
            }),
          ),
          (q) => 2.3 * grow * Math.sin(Math.PI * q) ** 0.6 * s.u,
          5,
        );
    g.fillStyle(PETAL.ink, 0.85 * a(i + 40)).fillPoints(petal(1.4), true);
    g.fillStyle(i % 3 ? PETAL.base : PETAL.lit, a(i + 40)).fillPoints(
      petal(1),
      true,
    );
  }
  for (let i = 0; i < (plain ? 5 : 10); i++)
    sweet(
      g,
      s.at(fallen(at, i, way, k)),
      (3.9 + 1.2 * hash(i + 14)) * s.u,
      i * 2 + 9 * Math.min(0.62, k),
      i,
      a(i + (way < 0 ? 0 : 60)),
    );
}

/** The piñata on one side (`way`), its rope tied at `tied`. */
export function pinata(
  g: G,
  s: Stage,
  way: -1 | 1,
  tied: Pt,
  t: number,
  plain: boolean,
) {
  if (t <= COMES) return;
  const bursts = BURSTS[way],
    place = hangs(way, tied, Math.min(t, bursts));
  if (t < bursts) whole(g, s, place, span(t, COMES, COMES + 0.1), plain);
  else if (t < bursts + SPILL)
    spill(g, s, place.at, way, (t - bursts) / SPILL, plain);
}
