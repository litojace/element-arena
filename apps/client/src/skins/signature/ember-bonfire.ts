import { mixColour } from "../../animation/colour-cycle";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeIn, easeOut, hash, life, mix, pop, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { seasonLook } from "./season";
import {
  cutStar,
  disc,
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Ember Festival entrance (a season's entrance): a festival bonfire behind
 * the fighter. The season's stars drop into it like coals, and each one makes
 * the flames over it jump and throws a few sparks. Then it burns down.
 *
 * Seconds: logs and stones 0–0.25, stars land 0.3–1.0 (all of it alight
 * from 0.8), burns down 1.55–2.2, the last coals fade by 2.45.
 */
const LENGTH = 2.45;
const LOOK = seasonLook("ember");

/** The middle of the fire on the floor, and how wide its bed of coals is. */
const HEARTH: Pt = { x: 0, y: -28 },
  BED = 66;
const BARK = { ink: 0x2c1512, shade: 0x5a2f1f, base: 0x86492a, lit: 0xb9713f };
const CUT = { rim: 0x6b3a22, wood: 0xe0a765, ring: 0xb87a43 };
const STONE = { ink: 0x2e2836, shade: 0x5c5566, base: 0x857d8f, lit: 0xb9b2bf };

/** From the fire's dark edge in to its heart: how big, and its colour. */
const LAYERS = [
  { size: 1.045, high: 1.03, colour: LOOK.dark },
  { size: 1, high: 1, colour: 0xc4281a },
  { size: 0.9, high: 0.86, colour: LOOK.hot },
  { size: 0.74, high: 0.66, colour: 0xff9a24 },
  { size: 0.56, high: 0.46, colour: LOOK.core },
  { size: 0.36, high: 0.26, colour: 0xfff4b8 },
];
/** Its tongues: where each stands, how tall and how wide. */
const TONGUES = [
  { x: -54, h: 58, w: 21 },
  { x: -34, h: 90, w: 24 },
  { x: -14, h: 98, w: 26 },
  { x: 13, h: 92, w: 25 },
  { x: 33, h: 92, w: 24 },
  { x: 54, h: 64, w: 21 },
];
/** The stars that feed it: where each lands, and when. */
const STARS = [
  { x: -50, at: 0.32 },
  { x: 52, at: 0.42 },
  { x: -30, at: 0.52 },
  { x: 56, at: 0.62 },
  { x: -59, at: 0.72 },
  { x: 32, at: 0.82 },
  { x: -48, at: 0.92 },
  { x: 50, at: 1.02 },
];
/** How long one falls, from how high. */
const FALL = 0.34,
  FROM = 152;

/** How the stars that have landed lift the flames over `x`. */
const jump = (t: number, x: number) =>
  STARS.reduce((sum, s) => {
    const near = Math.max(0, 1 - Math.abs(s.x - x) / 34);
    return (
      sum + 0.34 * near * life(t, s.at, s.at + 0.07, s.at + 0.09, s.at + 0.4)
    );
  }, 0);

/** How high it burns, 0 to 1: catches, grows star by star, burns down. */
const burning = (t: number) =>
  (0.24 * easeOut(span(t, 0.08, 0.3)) +
    (0.76 * STARS.reduce((n, s) => n + span(t, s.at, s.at + 0.16), 0)) / 6) *
  (1 - 0.94 * easeIn(span(t, 1.5, 2.2)));

/** The outline of the flames, one tongue after another, at one layer. */
function flames(t: number, high: number, layer: number): Pt[] {
  const { size, high: tall } = LAYERS[layer],
    /** Its foot, round on both sides: no flat edge over the logs behind. */
    foot = (way: number) =>
      [
        [0.4, 4],
        [0.78, 1],
        [0.97, -6],
      ].map(([k, y]) => ({
        x: HEARTH.x + way * BED * size * k,
        y: HEARTH.y + y,
      })),
    pts: Pt[] = foot(-1);
  TONGUES.forEach((f, i) => {
    const h =
        f.h *
        tall *
        Math.min(
          1.16,
          high * (1 + 0.1 * Math.sin(t * 9 + i * 2.3)) + jump(t, f.x) * high,
        ),
      sway = 7 * Math.sin(t * 6.4 + i * 1.9 - layer * 0.35),
      /** Up one side of it (−1) or down the other: fat below, a hooked tip. */
      side = (k: number, way: number): Pt => ({
        x:
          f.x * size +
          way * f.w * size * (1 - k) ** 0.72 +
          sway * k * k +
          4 * Math.sin(k * 4 - t * 8 + i) * k * (1 - k),
        y: HEARTH.y + 4 - h * k,
      });
    for (const k of [0.34, 0.5, 0.66, 0.82, 0.94]) pts.push(side(k, -1));
    pts.push(side(1, 0));
    for (const k of [0.94, 0.82, 0.66, 0.5, 0.34]) pts.push(side(k, 1));
  });
  return [...pts, ...foot(1).reverse()];
}

/** A log from `a` (its cut end, towards us) to `b`: round, lit from above. */
function log(g: G, s: Stage, a: Pt, b: Pt, r: number, alpha: number) {
  const l = Math.hypot(b.x - a.x, b.y - a.y),
    n = { x: -(b.y - a.y) / l, y: (b.x - a.x) / l },
    // Its upper side, whichever way it lies.
    up = n.y > 0 ? -1 : 1,
    bar = (from: number, to: number) => [
      s.at({ x: a.x + n.x * from * up, y: a.y + n.y * from * up }),
      s.at({ x: b.x + n.x * from * up * 0.8, y: b.y + n.y * from * up * 0.8 }),
      s.at({ x: b.x + n.x * to * up * 0.8, y: b.y + n.y * to * up * 0.8 }),
      s.at({ x: a.x + n.x * to * up, y: a.y + n.y * to * up }),
    ];
  solidShape(g, bar(-r, r), BARK.shade, BARK.ink, 1.7 * s.u, alpha);
  g.fillStyle(BARK.base, alpha).fillPoints(bar(-r * 0.35, r), true);
  g.fillStyle(BARK.lit, alpha).fillPoints(bar(r * 0.45, r * 0.85), true);
  const c = s.at(a),
    end = (k: number) =>
      g.fillEllipse(c.x, c.y, r * 1.5 * k * s.u, r * 2.1 * k * s.u, 16);
  g.fillStyle(BARK.ink, alpha);
  end(1.3);
  g.fillStyle(CUT.wood, alpha);
  end(1);
  g.fillStyle(CUT.ring, alpha);
  end(0.62);
  g.fillStyle(CUT.wood, alpha);
  end(0.4);
}

const LOGS: { a: Pt; b: Pt; r: number }[] = [
  { a: { x: -83, y: -25 }, b: { x: -16, y: -56 }, r: 7.5 },
  { a: { x: 83, y: -24 }, b: { x: 14, y: -58 }, r: 7.5 },
  { a: { x: -60, y: -12 }, b: { x: 34, y: -48 }, r: 8 },
  { a: { x: 63, y: -11 }, b: { x: -30, y: -46 }, r: 8 },
];

/** One stone of the ring round it, warm on the side to the fire. */
function stone(g: G, s: Stage, i: number, heat: number, alpha: number) {
  const a = (i / STONES) * TAU + 0.2,
    c = { x: Math.cos(a) * 94, y: HEARTH.y + 5 + Math.sin(a) * 21 },
    r = mix(9, 12.5, hash(i + 2)),
    ring = (k: number, dx = 0, dy = 0) =>
      Array.from({ length: 9 }, (_, j) => {
        const b = (j / 9) * TAU + hash(i) * 2,
          w = r * k * mix(0.86, 1.1, hash(i * 9 + j));
        return s.at({
          x: c.x + dx + Math.cos(b) * w * 1.2,
          y: c.y + dy + Math.sin(b) * w * 0.82 - r * 0.3,
        });
      }),
    p = s.at({ x: c.x, y: c.y + r * 0.45 });
  g.fillStyle(STONE.ink, 0.3 * alpha).fillEllipse(
    p.x,
    p.y,
    r * 3 * s.u,
    r * 0.9 * s.u,
    16,
  );
  solidShape(g, ring(1), STONE.shade, STONE.ink, 1.6 * s.u, alpha);
  g.fillStyle(STONE.base, alpha).fillPoints(ring(0.78, -1, -r * 0.16), true);
  g.fillStyle(mixColour(STONE.lit, LOOK.hot, 0.5 * heat), alpha).fillPoints(
    ring(0.42, -Math.cos(a) * r * 0.45, -r * 0.34),
    true,
  );
}
const STONES = 13;

/** The stars on their way in, each with a short fiery tail. */
function falling(g: G, s: Stage, t: number) {
  STARS.forEach((star, i) => {
    const k = span(t, star.at - FALL, star.at);
    if (k <= 0 || k >= 1) return;
    const y = mix(-FROM, HEARTH.y - 12, k * k),
      lean = star.x > 0 ? 1 : -1,
      x = star.x + lean * 16 * (1 - k),
      p = s.at({ x, y }),
      long = 34 * k + 6,
      tip = s.at({ x: x + lean * 7 * k, y: y - long }),
      a = Math.min(1, k * 3.5),
      r = (i % 3 ? 9 : 11) * s.u;
    g.fillStyle(LOOK.hot, 0.75 * a).fillTriangle(
      p.x - r * 0.55,
      p.y,
      p.x + r * 0.55,
      p.y,
      tip.x,
      tip.y,
    );
    cutStar(g, p.x, p.y, r, LOOK.star, a);
  });
}

/** What a landing star throws up: sparks on short arcs, cooling as they go. */
function sparks(g: G, s: Stage, t: number, each: number) {
  STARS.forEach((star, i) => {
    const k = span(t, star.at, star.at + 0.62 - 0.12 * hash(i));
    if (k <= 0 || k >= 1) return;
    for (let j = 0; j < each; j++) {
      const way =
          mix(-1, 1, (j + hash(i * 7 + j)) / each) *
          mix(0.5, 1, hash(i + j * 4)),
        up = mix(24, 112, hash(i * 5 + j * 3 + 3)),
        at = (q: number) =>
          s.at({
            x: star.x + way * 46 * easeOut(q),
            y: HEARTH.y - 18 - up * 2.2 * q * (1 - q) - 14 * q,
          }),
        head = at(k),
        tail = at(Math.max(0, k - 0.09)),
        l = Math.hypot(head.x - tail.x, head.y - tail.y) || 1,
        wide = (r: number) => ({
          x: (-(head.y - tail.y) / l) * r * s.u,
          y: ((head.x - tail.x) / l) * r * s.u,
        });
      // A streak of light: bright at its head, thinning behind it.
      for (const [r, colour] of [
        [2.3, 0xc4281a],
        [1.5, mixColour(LOOK.core, LOOK.hot, k)],
      ] as const) {
        const w = wide(r);
        g.fillStyle(colour, 1 - k ** 3);
        g.fillTriangle(
          head.x + w.x,
          head.y + w.y,
          head.x - w.x,
          head.y - w.y,
          tail.x,
          tail.y,
        );
        disc(g, head.x, head.y, r * s.u);
      }
    }
  });
}

/** Licks that come off the tips, climb and go out. */
function licks(g: G, s: Stage, t: number, high: number, n: number) {
  for (let i = 0; i < n; i++) {
    const turn = t * 1.5 + hash(i + 4),
      k = turn - Math.floor(turn),
      f = TONGUES[(i * 2 + Math.floor(turn)) % TONGUES.length],
      a = high * Math.min(1, k * 5) * (1 - k) ** 1.4,
      x = f.x + 7 * Math.sin(t * 6 + i * 2),
      y = HEARTH.y - f.h * high * 0.9 - 16 * k,
      w = 5.5 * (1 - k * 0.6),
      at = (dx: number, dy: number) => s.at({ x: x + dx * w, y: y + dy * w });
    if (a <= 0.02) continue;
    const drop = [
      at(0, -2.3),
      at(0.8, -0.6),
      at(0.9, 0.3),
      at(0, 1.1),
      at(-0.9, 0.3),
      at(-0.6, -0.7),
    ];
    g.fillStyle(LOOK.hot, a).fillPoints(drop, true);
  }
}

/** The bed of coals, left glowing when the flames are down. */
function coals(g: G, s: Stage, t: number, glow: number, alpha: number) {
  for (let i = 0; i < 18; i++) {
    const a = hash(i + 60) * TAU,
      r = Math.sqrt(hash(i + 80)) * 0.86,
      p = s.at({
        x: HEARTH.x + Math.cos(a) * r * BED,
        y: HEARTH.y + 3 + Math.sin(a) * r * 13,
      }),
      w = mix(5.5, 9, hash(i + 30)) * s.u,
      hot = glow * (0.75 + 0.25 * Math.sin(t * 5 + i * 2.4));
    g.fillStyle(BARK.ink, alpha).fillEllipse(p.x, p.y, w * 2.3, w * 1.6, 10);
    g.fillStyle(mixColour(0x4a1c18, LOOK.hot, hot), alpha).fillEllipse(
      p.x,
      p.y - w * 0.14,
      w * 1.8,
      w * 1.1,
      10,
    );
    g.fillStyle(LOOK.core, 0.85 * hot * alpha).fillEllipse(
      p.x - w * 0.2,
      p.y - w * 0.3,
      w * 0.8,
      w * 0.4,
      8,
    );
  }
}

export const EMBER_BONFIRE: DrawnEntrance = {
  length: LENGTH,
  still: 1.12,
  reach: { w: 244, h: 222, feet: 0.72 },
  draw(under, x, y, sc, t, _front, flat = BATTLE_GROUND_FLAT, plain = false) {
    const s = stageAt(x, y, sc),
      stand = Math.min(1, t * 9) * (1 - easeIn(span(t, 1.95, LENGTH))),
      high = burning(t),
      heat = Math.min(1, high * 1.3);
    if (stand <= 0) return;
    const pool = { x: 0, y: -14, flat };
    softPool(
      under,
      s,
      { ...pool, w: 220 },
      LOOK.dark,
      0.5 * stand,
      plain ? 4 : 9,
    );
    softPool(
      under,
      s,
      { ...pool, w: 240 },
      LOOK.hot,
      0.6 * heat * stand,
      plain ? 4 : 10,
    );
    const set = pop(span(t, 0, 0.24));
    for (let i = 0; i < STONES; i++)
      if (Math.sin((i / STONES) * TAU + 0.2) < 0)
        stone(under, s, i, heat, stand);
    coals(under, s, t, Math.min(1, 0.35 + high), stand);
    for (const [i, l] of LOGS.entries()) {
      if (i === 2 && high > 0.02)
        // Behind the two near logs, before the far ones: it stands in them.
        LAYERS.forEach((layer, j) => {
          if (plain && j === 4) return;
          under
            .fillStyle(layer.colour, stand)
            .fillPoints(flames(t, high, j).map(s.at), true);
        });
      const drop = (1 - set) * -14;
      log(
        under,
        s,
        { x: l.a.x, y: l.a.y + drop },
        { x: l.b.x, y: l.b.y + drop },
        l.r,
        stand,
      );
    }
    licks(under, s, t, high * stand, plain ? 3 : 7);
    for (let i = 0; i < STONES; i++)
      if (Math.sin((i / STONES) * TAU + 0.2) >= 0)
        stone(under, s, i, heat, stand);
    sparks(under, s, t, plain ? 3 : 7);
    falling(under, s, t);
  },
};
