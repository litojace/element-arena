import { smoothstep } from "../../animation/fade-curves";
import { BATTLE_GROUND_FLAT } from "../../ground";
import { easeIn, easeOut, hash, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import {
  disc,
  limb,
  softPool,
  solidShape,
  stageAt,
  type G,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Flurry: a whirl of snow stands round the fighter, wide at the top: its far
 * half turns behind, its near half only round the feet. It spins down into a
 * round drift the fighter stands in, which sinks into the floor.
 *
 * Seconds: up at 0.35, turning till 1.1, down in the drift by 1.55; the drift
 * grows 0.9–1.5 and is gone by 2.45.
 */
const LENGTH = 2.5;

const SNOW = { ink: 0x4a6da6, shade: 0xa9c9ec, base: 0xe4f2ff, lit: 0xffffff };
/** Turns of the whirl, lowest first. */
const TURNS = 6;

/** How tall it stands, 0 to 1. */
const tallAt = (t: number) =>
  easeOut(span(t, 0, 0.35)) * (1 - smoothstep(1.05, 1.55, t));
/** Half its width at `k` of the way up. */
const wideAt = (k: number) => 27 + 62 * k ** 1.2;

/** Its middle at `k` of the way up: each part sways after the one below. */
const swayAt = (k: number, t: number) => 9 * k * Math.sin(t * 7 - k * 4.5);

/** Its body: a cloudy column of snow, narrow at the feet, puffed at the top. */
function column(g: G, s: Stage, t: number, tall: number, plain: boolean) {
  const n = plain ? 12 : 22,
    girth = mix(0.5, 0.84, Math.min(1, tall * 1.25)),
    side = (way: number, inset = 0) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const k = i / n,
          // Puffs run up its sides as it turns.
          puff = 4.5 * (0.35 + k) * Math.abs(Math.sin(k * 9 - t * 6 + way));
        return s.at({
          x:
            swayAt(k, t) +
            way * (wideAt(k) * girth + puff - inset * (6 + 20 * k)),
          y: 3 - 112 * k * tall,
        });
      }),
    crown = Array.from({ length: n + 1 }, (_, i) => {
      const a = Math.PI * (1 - i / n),
        puff = 7 * Math.abs(Math.sin(a * 2.5 + t * 4));
      return s.at({
        x: swayAt(1, t) + Math.cos(a) * (wideAt(1) * girth + 1),
        y: 3 - (112 + Math.sin(a) * (15 + puff)) * tall,
      });
    });
  solidShape(
    g,
    [...side(-1), ...crown.slice(1, -1), ...side(1).reverse()],
    SNOW.shade,
    SNOW.ink,
    1.6 * s.u,
  );
  // Light falls on its left.
  g.fillStyle(SNOW.base).fillPoints(
    [
      ...side(-1, 0.12),
      ...crown
        .slice(1, Math.round(n * 0.38))
        .map((p) => ({ x: p.x, y: p.y + 2.5 * s.u })),
      ...side(-1, 1.9).reverse(),
    ],
    true,
  );
}

/**
 * One streak of snow driven round it at `k` of the way up: thick in its
 * middle, its tail flung out wide. `a` is where its middle has got to.
 */
function streak(
  g: G,
  s: Stage,
  o: { x: number; up: number; r: number; a: number; half: number },
  alpha: number,
  plain: boolean,
) {
  const n = plain ? 7 : 12,
    line = Array.from({ length: n + 1 }, (_, i): Pt => {
      const v = (i / n) * 2 - 1,
        a = o.a + v * 1.25,
        r = o.r * (1 + 0.16 * Math.max(0, -v) ** 2);
      return s.at({
        x: o.x + Math.cos(a) * r,
        y: -o.up + Math.sin(a) * r * 0.24 - 5 * v,
      });
    }),
    body = (w: number, lift = 0) =>
      limb(
        line.map((p) => ({ x: p.x, y: p.y - lift * s.u })),
        (k) => Math.max(0.1, w * s.u * Math.sin(Math.PI * k) ** 0.75),
        n,
      );
  g.fillStyle(SNOW.ink, alpha).fillPoints(body(o.half + 1.5), true);
  g.fillStyle(SNOW.base, alpha).fillPoints(body(o.half), true);
  g.fillStyle(SNOW.lit, alpha).fillPoints(
    body(o.half * 0.6, o.half * 0.25),
    true,
  );
}

/** Streaks on the far half or the near half of the whirl, lowest first. */
function streaks(
  g: G,
  s: Stage,
  t: number,
  tall: number,
  half: "far" | "near",
  from: number,
  to: number,
  plain: boolean,
) {
  for (let i = from; i < to; i++) {
    const k = i / (TURNS - 1);
    for (const j of [0, 1]) {
      const a = t * mix(11, 8, k) + i * 2.1 + j * Math.PI,
        side = half === "near" ? Math.sin(a) : -Math.sin(a),
        // It comes round the edge, never out of nothing.
        shown = smoothstep(-0.45, 0.15, side) * Math.min(1, tall * 2);
      if (shown < 0.04) continue;
      streak(
        g,
        s,
        {
          x: swayAt(k, t),
          up: 2 + 112 * k * tall,
          r: wideAt(k) * mix(0.6, 1, Math.min(1, tall * 1.25)),
          a,
          half: mix(3.6, 7, k) * mix(0.6, 1, tall),
        },
        shown,
        plain,
      );
    }
  }
}

/** The whirl; `near`: only what passes in front of the feet. */
function whirl(g: G, s: Stage, t: number, near: boolean, plain: boolean) {
  const tall = tallAt(t);
  if (tall <= 0.03) return;
  if (near) {
    streaks(g, s, t, tall, "near", 0, 1, plain);
    return;
  }
  streaks(g, s, t, tall, "far", 0, TURNS, plain);
  column(g, s, t, tall, plain);
  streaks(g, s, t, tall, "near", 1, TURNS, plain);
}

/** Flakes caught in it, then let fall. */
function flakes(g: G, s: Stage, t: number, plain: boolean) {
  const tall = tallAt(t);
  for (let i = 0; i < (plain ? 10 : 24); i++) {
    const drop = span(t, 1.0 + 0.4 * hash(i), 1.7 + 0.5 * hash(i)),
      k = hash(i + 4),
      a = i * 2.4 + t * 6.5 * (1 - drop * 0.6),
      r = wideAt(k) + 8 + 12 * hash(i + 11),
      x = Math.cos(a) * r,
      y = mix(
        -10 - 112 * k * Math.max(tall, 1 - drop),
        6 + 8 * hash(i + 2),
        easeIn(drop),
      ),
      // Behind the fighter only.
      shown =
        smoothstep(0.05, 0.3, t) *
        (1 - span(drop, 0.85, 1)) *
        (0.35 + 0.65 * smoothstep(0.2, -0.3, Math.sin(a)));
    if (shown < 0.05) continue;
    const p = s.at({ x, y: y + Math.sin(a) * r * 0.2 }),
      size = mix(2, 3.6, hash(i + 20)) * s.u;
    g.fillStyle(SNOW.ink, 0.7 * shown);
    disc(g, p.x, p.y, size * 1.4);
    g.fillStyle(SNOW.lit, shown);
    disc(g, p.x, p.y, size);
  }
}

/** The drift: a soft heap behind the fighter, a low lip over the feet. */
function drift(g: G, s: Stage, k: number, near: boolean, plain: boolean) {
  if (k <= 0.02) return;
  const n = plain ? 16 : 28,
    wide = (near ? 70 : 82) * Math.sqrt(k),
    round = (v: number) => Math.sqrt(Math.max(0, 1 - v * v)),
    lumps = (v: number) =>
      0.88 + 0.1 * Math.sin(v * 6 + 2) + 0.06 * Math.sin(v * 13),
    top = (v: number) =>
      near
        ? 9 - 6 * k * round(v) * lumps(v)
        : 3 - 31 * k * round(v) ** 1.5 * lumps(v),
    // Its foot is round, as it lies on the floor.
    low = (v: number) =>
      (near ? 9 : 3) + (near ? 12 : 13) * Math.sqrt(k) * round(v),
    line = (at: (v: number) => number, from = -1, to = 1) =>
      Array.from({ length: n + 1 }, (_, i) => {
        // Closer together at the ends, where it curves most.
        const v = Math.max(from, Math.min(to, -Math.cos((i / n) * Math.PI)));
        return s.at({ x: v * wide, y: at(v) });
      });
  solidShape(
    g,
    [...line(top), ...line(low).reverse()],
    SNOW.base,
    SNOW.ink,
    1.6 * s.u,
  );
  // Light along its shoulder, shade under its right side.
  g.fillStyle(SNOW.lit).fillPoints(
    [
      ...line(top, -0.94, 0.5),
      ...line(
        (v) => mix(top(v), low(v), 0.42 * (1 - Math.max(0, v))),
        -0.94,
        0.5,
      ).reverse(),
    ],
    true,
  );
  g.fillStyle(SNOW.shade).fillPoints(
    [
      ...line(
        (v) => mix(low(v), top(v), 0.42 * Math.max(0, v + 0.35)),
        -0.35,
        1,
      ),
      ...line(low, -0.35, 1).reverse(),
    ],
    true,
  );
}

export const SNOW_WHIRL: DrawnEntrance = {
  length: LENGTH,
  still: 0.6,
  reach: { w: 248, h: 196, feet: 0.655 },
  draw(
    under,
    x,
    y,
    sc,
    t,
    front = under,
    flat = BATTLE_GROUND_FLAT,
    plain = false,
  ) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      heap = easeOut(span(t, 0.9, 1.5)) * (1 - smoothstep(1.9, 2.45, t)),
      there = Math.max(tallAt(t), heap);
    softPool(
      under,
      s,
      { x: 0, y: 8, w: 190, flat },
      SNOW.ink,
      0.55 * there,
      plain ? 3 : 7,
    );
    drift(under, s, heap, false, plain);
    whirl(under, s, t, false, plain);
    flakes(under, s, t, plain);
    drift(front, s, heap, true, plain);
    whirl(front, s, t, true, plain);
  },
};
