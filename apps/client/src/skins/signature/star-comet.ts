import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeIn, easeOut, hash, mix, pop, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { aboveFloor } from "./pens";
import {
  arc,
  billow,
  contactShadow,
  cutStar,
  limb,
  softPool,
  solidShape,
  stageAt,
  TAU,
  turned,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Comet arrival (level 15): a comet dives in beside the fighter. Its rock
 * shatters where it strikes and the golden star inside ploughs on along the
 * floor, past the fighter's feet, till it sticks there on one point; small
 * stars pop up out of the hot furrow behind it, one after another.
 *
 * Seconds: strikes at 0.24, stuck 0.64, the last star up at 0.95, all gone
 * at 2.2.
 */
const LENGTH = 2.2;
const LANDS = 0.24;
const RESTS = 0.64;

const ROCK = {
  ink: 0x2c2342,
  shade: 0x5b4f7d,
  base: 0x8b80ad,
  lit: 0xcdc4e6,
};
const GOLD = { ink: 0x8a4d06, shade: 0xef9d1f, base: 0xffcb45, lit: 0xfff3b8 };
const FIRE = [0xff9a2e, 0xffcb45, 0xfff6d2];
const EARTH = { deep: 0x3a2a1c, glow: 0xff9a2e, dust: 0xd8c4a0 };
const LINE = -4;
/** The rock's radius, and how high its middle is when it lies there. */
const R = 17;
const LIES = LINE - R * 0.72;
const START = { x: 57, y: -118 };
const TOUCH = { x: 43, y: LIES };
const STOP = { x: -47, y: LIES };

/** Where the comet is, which way it goes and how far it has rolled. */
function flight(t: number) {
  const dive = easeIn(span(t, 0, LANDS)) * 0.5 + 0.5 * span(t, 0, LANDS),
    skid = easeOut(span(t, LANDS, RESTS));
  if (t < LANDS)
    return {
      x: mix(START.x, TOUCH.x, dive),
      y: mix(START.y, TOUCH.y, dive),
      roll: 1.6 - dive * 1.2,
      skid: 0,
    };
  return {
    x: mix(TOUCH.x, STOP.x, skid),
    y: LIES - 5 * Math.abs(Math.sin(skid * 7)) * (1 - skid),
    roll: 0.4 - skid * 5.6,
    skid,
  };
}

/** The rock's outline: corners, as stone breaks. */
const LUMP = Array.from({ length: 13 }, (_, i) => {
  const a = (i / 13) * TAU,
    r = R * mix(0.86, 1.08, hash(i + 40));
  return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.94 };
});

function rock(g: G, s: Stage, c: Pt, roll: number, hot: number) {
  const spin = turned(c, roll),
    out = LUMP.map((p) => spin(p.x, p.y));
  solidShape(g, out.map(s.at), ROCK.base, ROCK.ink, 2 * s.u);
  // Light from the upper left stays there however the rock rolls.
  const side = (from: number, to: number, k: number) => {
    const rim = arc(c, R * 0.92, R * 0.88, from, to, 7);
    const inner = arc(
      { x: c.x - R * 0.1, y: c.y - R * 0.1 },
      R * k,
      R * k,
      to,
      from,
      5,
    );
    return [...rim, ...inner].map(s.at);
  };
  g.fillStyle(ROCK.shade).fillPoints(side(-0.35, 2.3, 0.52), true);
  g.fillStyle(ROCK.lit).fillPoints(side(3.3, 4.9, 0.62), true);
  // Pits, turning with it.
  for (const [a, d, r] of [
    [0.4, 0.5, 4],
    [2.4, 0.42, 3],
    [4.2, 0.55, 3.4],
  ]) {
    const p = s.at(spin(Math.cos(a) * d * R, Math.sin(a) * d * R));
    g.fillStyle(ROCK.ink, 0.75).fillEllipse(
      p.x,
      p.y,
      r * 2 * s.u,
      r * 1.7 * s.u,
      12,
    );
    g.fillStyle(ROCK.shade).fillEllipse(
      p.x + 0.8 * s.u,
      p.y + 0.9 * s.u,
      r * 1.4 * s.u,
      r * 1.1 * s.u,
      12,
    );
  }
  if (hot > 0)
    g.lineStyle(2.4 * s.u, FIRE[1], 0.9 * hot).strokePoints(
      arc(c, R * 1.02, R * 0.98, 1.2, 3.5, 9).map(s.at),
    );
}

/** The tail it drags: three flames one in another, streaming back. */
function tail(g: G, s: Stage, t: number, plain: boolean) {
  const at = flight(t),
    fade = 1 - span(t, LANDS + 0.04, RESTS - 0.02),
    trail = t < LANDS ? 96 * span(t, 0, 0.1) : 96 * fade;
  const dir =
    t < LANDS
      ? { x: START.x - TOUCH.x, y: START.y - TOUCH.y }
      : { x: 1, y: -0.12 };
  const l = Math.hypot(dir.x, dir.y),
    ux = dir.x / l,
    uy = dir.y / l,
    // It ends inside the scene's room: under the sky line, short of the edge.
    long = Math.min(
      trail,
      t < LANDS ? (at.y + 140) / Math.max(0.1, -uy) : TOUCH.x + 30 - at.x,
    );
  if (long <= 3) return;
  for (const [i, tone] of FIRE.entries()) {
    const w = [15, 11, 6][i],
      far = long * [1, 0.76, 0.5][i],
      line = Array.from({ length: 6 }, (_, j) => {
        const k = j / 5,
          sway = Math.sin(t * 40 + j * 1.7 + i) * 2.4 * k;
        return {
          x: at.x + ux * far * k - uy * sway,
          y: at.y + uy * far * k + ux * sway,
        };
      });
    g.fillStyle(tone, [0.75, 0.9, 1][i]).fillPoints(
      limb(line, (k) => w * (1 - k) ** 0.8 + 0.2, plain ? 7 : 12).map(s.at),
      true,
    );
  }
  if (plain) return;
  for (let i = 0; i < 7; i++) {
    const k = (hash(i + 3) + t * 3) % 1,
      p = s.at({
        x: at.x + ux * long * k - uy * mix(-10, 10, hash(i + 9)),
        y: at.y + uy * long * k + ux * mix(-10, 10, hash(i + 9)),
      });
    cutStar(g, p.x, p.y, mix(4, 1.5, k) * s.u, GOLD, 1 - k, i);
  }
}

/** The furrow it ploughed, hot at first; earth thrown to both sides. */
function furrow(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  const { x, skid } = flight(t),
    a = 1 - smoothstep(1.7, 2.12, t);
  if (skid <= 0 || a <= 0) return;
  const from = TOUCH.x + 6,
    long = from - x,
    y = LINE + 4,
    deep = 7 * Math.max(0.5, flat / 0.65),
    trench = (w: number, dy: number) =>
      limb(
        [
          { x: from, y: y + dy },
          { x: from - long * 0.35, y: y + dy + 1.2 },
          { x: from - long * 0.7, y: y + dy - 0.8 },
          { x: x - 4, y: y + dy },
        ],
        (k) => w * Math.min(1, k * 4, (1 - k) * 7 + 0.3) * mix(0.75, 1, k),
        12,
      ).map(s.at);
  g.fillStyle(EARTH.dust, 0.85 * a).fillPoints(trench(deep + 2.4, -0.6), true);
  g.fillStyle(EARTH.deep, 0.92 * a).fillPoints(trench(deep, 0.8), true);
  const hot = 1 - smoothstep(0.6, 1.5, t);
  if (hot > 0) {
    g.fillStyle(EARTH.glow, 0.75 * hot * a).fillPoints(
      trench(deep * 0.6, 1.4),
      true,
    );
    g.fillStyle(FIRE[2], 0.75 * hot * a).fillPoints(
      trench(deep * 0.24, 1.6),
      true,
    );
  }
  if (plain) return;
  for (let i = 0; i < 14; i++) {
    const at = mix(from, STOP.x, hash(i + 21));
    if (at < x) continue;
    const p = s.at({
        x: at,
        y: y + (i % 2 ? 1 : -1) * (deep + mix(1, 5, hash(i + 31))),
      }),
      r = mix(1, 2.4, hash(i + 41)) * s.u;
    g.fillStyle(EARTH.deep, 0.8 * a).fillEllipse(p.x, p.y, r * 2.4, r * 1.7, 8);
  }
}

/** Dust where it struck and where it stopped. */
function dust(g: G, s: Stage, t: number, plain: boolean) {
  for (const [i, o] of [
    { x: TOUCH.x + 3, at: LANDS, r: 12 },
    { x: TOUCH.x - 14, at: LANDS + 0.05, r: 11 },
    { x: STOP.x - 11, at: RESTS - 0.12, r: 14 },
    { x: STOP.x - 3, at: RESTS - 0.06, r: 10 },
  ].entries()) {
    const k = span(t, o.at, o.at + 0.6);
    if (k <= 0 || k >= 1 || (plain && i % 2)) continue;
    const r = o.r * easeOut(Math.min(1, k * 1.6)),
      c = { x: o.x + (i < 2 ? 6 : -6) * k, y: LINE - r * 0.45 - 6 * k };
    g.fillStyle(EARTH.dust, 0.75 * (1 - k)).fillPoints(
      billow(r, r * 0.7, i + 2, { n: 26 }).map((p) =>
        s.at({ x: c.x + p.x, y: Math.min(LINE + 3, c.y + p.y) }),
      ),
      true,
    );
  }
}

/** Shards of its rock, thrown off where it strikes; they skip and lie. */
const SHARDS = Array.from({ length: 9 }, (_, i) => ({
  to: {
    x: TOUCH.x + mix(-32, 23, hash(i + 81)),
    y: LINE + mix(-7, 13, hash(i + 91)),
  },
  high: mix(16, 46, hash(i + 101)),
  r: mix(3.4, 7.4, hash(i + 111)),
  fly: mix(0.34, 0.5, hash(i + 121)),
}));
function shards(g: G, s: Stage, t: number, plain: boolean) {
  const a = 1 - smoothstep(1.5, 1.95, t);
  if (t < LANDS || a <= 0) return;
  for (const [i, o] of SHARDS.entries()) {
    if (plain && i % 2) continue;
    const k = span(t, LANDS, LANDS + o.fly),
      hop = span(t, LANDS + o.fly, LANDS + o.fly + 0.18),
      up =
        o.high * Math.sin(Math.PI * k) +
        o.high * 0.16 * Math.sin(Math.PI * hop),
      c = {
        x: mix(TOUCH.x, o.to.x, easeOut(k)),
        y: mix(LIES, o.to.y - o.r * 0.5, k) - up,
      },
      spin = turned(c, (1 - k) * (i % 2 ? 7 : -7) + i),
      out = Array.from({ length: 5 }, (_, j) => {
        const q = (j / 5) * TAU,
          r = o.r * mix(0.72, 1.15, hash(i * 5 + j));
        return spin(Math.cos(q) * r, Math.sin(q) * r * 0.8);
      }),
      f = s.at({ x: c.x, y: o.to.y });
    g.fillStyle(0x17132b, 0.32 * a * k).fillEllipse(
      f.x,
      f.y,
      o.r * 2.4 * s.u,
      o.r * 0.9 * s.u,
      12,
    );
    solidShape(g, out.map(s.at), ROCK.base, ROCK.ink, 1.5 * s.u, a);
    // Its lit face looks up and left, whichever way it lies.
    const by = [...out].sort((p, q) => p.x + p.y - (q.x + q.y));
    g.fillStyle(ROCK.lit, a).fillPoints([by[0], by[1], c].map(s.at), true);
    g.fillStyle(ROCK.shade, a).fillPoints([by[4], by[3], c].map(s.at), true);
  }
}

/** The fat five-pointed star that was inside, and its little ones. */
function goldStar(g: G, s: Stage, c: Pt, r: number, turn: number, a: number) {
  const p = (i: number) => {
      const q = (i / 10) * TAU - Math.PI / 2 + turn,
        d = r * (i % 2 ? 0.52 : 1);
      return s.at({ x: c.x + Math.cos(q) * d, y: c.y + Math.sin(q) * d });
    },
    out = Array.from({ length: 10 }, (_, i) => p(i)),
    mid = s.at(c);
  g.lineStyle(Math.min(4.4, r * 0.3) * s.u, GOLD.ink, a).strokePoints(
    out,
    true,
    true,
  );
  g.fillStyle(GOLD.base, a).fillPoints(out, true);
  // Every point folds along its middle: lit where the fold faces up-left.
  for (let i = 0; i < 10; i++) {
    const n = (i + 1) % 10,
      q = ((i + 0.5) / 10) * TAU - Math.PI / 2 + turn,
      // The face's own tilt: each side of a point leans away from its fold.
      way = q + (i % 2 ? -0.9 : 0.9),
      light = -(Math.cos(way) * 0.6 + Math.sin(way) * 0.8);
    g.fillStyle(
      light > 0.25 ? GOLD.lit : light < -0.25 ? GOLD.shade : GOLD.base,
      a,
    ).fillTriangle(mid.x, mid.y, out[i].x, out[i].y, out[n].x, out[n].y);
  }
}

/** The stars that pop up out of the furrow once it has passed. */
const SMALL = [
  { x: 47, y: 8, r: 8.5, tip: 0.3 },
  { x: 30, y: 13, r: 7, tip: -0.25 },
  { x: 14, y: 14, r: 8, tip: 0.2 },
  { x: -6, y: 13, r: 6.6, tip: -0.3 },
  { x: -23, y: 9, r: 7.4, tip: 0.15 },
];
function smallStars(g: G, s: Stage, t: number) {
  for (const [i, o] of SMALL.entries()) {
    const born = LANDS + 0.2 + i * 0.09,
      k = span(t, born, born + 0.3),
      a =
        Math.min(1, k * 5) *
        (1 - smoothstep(1.55 + i * 0.05, 1.95 + i * 0.04, t));
    if (a <= 0) continue;
    const up = 8 * Math.sin(Math.PI * k),
      c = { x: o.x, y: o.y - o.r * 0.7 * k - up + 3 * (1 - k) },
      f = s.at({ x: o.x + 1.5, y: o.y });
    g.fillStyle(0x17132b, 0.4 * a).fillEllipse(
      f.x,
      f.y,
      o.r * 1.7 * s.u,
      o.r * 0.55 * s.u,
      12,
    );
    goldStar(g, s, c, o.r * pop(k), o.tip + (1 - k) * 3, a);
  }
}

/** Stuck there it rings: short rays that come and go round it. */
function shine(g: G, s: Stage, c: Pt, t: number) {
  for (const [at, from, long] of [
    [RESTS, 0, 0.42],
    [1.12, 0.3, 0.42],
  ]) {
    const k = span(t, at, at + long),
      a = Math.sin(Math.PI * k);
    if (a <= 0.02) continue;
    for (let i = 0; i < 9; i++) {
      const q = -Math.PI * (0.02 + (i / 8) * 0.96) + from * 0.2,
        d = mix(23, 26, easeOut(k)),
        l = (i % 2 ? 4.5 : 7) * a,
        ray = (e: number, w: number) => ({
          x: c.x + Math.cos(q) * e - Math.sin(q) * w,
          y: c.y + Math.sin(q) * e + Math.cos(q) * w,
        });
      g.fillStyle(GOLD.lit, 0.95 * a).fillPoints(
        [
          ray(d, 0),
          ray(d + l * 0.4, 1.5),
          ray(d + l, 0),
          ray(d + l * 0.4, -1.5),
        ].map(s.at),
        true,
      );
    }
  }
}

export const STAR_COMET: DrawnEntrance = {
  length: LENGTH,
  still: 1.2,
  reach: { w: 173, h: 165, feet: 0.752 },
  draw(under, x, y, sc, t, front = under, flat = BATTLE_GROUND_FLAT, plain) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      steps = plain ? 4 : 8,
      at = flight(t),
      k = span(t, LANDS, RESTS),
      here = 1 - span(t, 1.74, 2.1),
      down = 50 * easeIn(1 - here),
      big = 22,
      // It tumbles on, slower and slower, and sticks leaning, wobbling.
      turn =
        -0.24 +
        (1 - easeOut(k)) * 7.5 +
        0.16 *
          Math.sin((t - RESTS) * 26) *
          (1 - span(t, RESTS, RESTS + 0.4)) *
          (t > RESTS ? 1 : 0),
      star = {
        x: at.x,
        y: LINE - big * 0.62 - 9 * Math.abs(Math.sin(k * 7)) * (1 - k),
      };
    furrow(under, s, t, flat, !!plain);
    softPool(
      under,
      s,
      { x: Math.min(at.x, TOUCH.x), y: LINE + 3, w: 58, flat },
      GOLD.base,
      0.5 * span(t, 0.08, LANDS) * here,
      steps,
    );
    contactShadow(
      under,
      s,
      { x: at.x, y: LINE + 1, w: 26 },
      span(t, 0.12, LANDS) * here,
    );
    tail(under, s, t, !!plain);
    shards(under, s, t, !!plain);
    if (t < LANDS) rock(under, s, at, at.roll, 1);
    else {
      const sunk: Stage = { ...s, at: (p) => s.at({ x: p.x, y: p.y + down }) },
        pen = aboveFloor(under, s.at({ x: 0, y: LINE + 2 }).y);
      if (here > 0.99 && !plain) shine(under, s, star, t);
      goldStar(pen, sunk, star, big, turn, 1 - span(t, 1.94, 2.08));
    }
    dust(under, s, t, !!plain);
    smallStars(front, s, t);
  },
};
