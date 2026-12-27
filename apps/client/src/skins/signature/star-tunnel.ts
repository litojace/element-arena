import { BATTLE_GROUND_FLAT } from "../../ground";
import { mixColour } from "../../animation/colour-cycle";
import { clamp01, easeIn, easeOut, hash, life, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import { warpWake } from "./warp-wake";
import {
  disc,
  cutStar,
  stageAt,
  TAU,
  type G,
  tapered,
  type Pt,
  type Stage,
} from "./shapes";

/**
 * Star tunnel (Galaxy, Mythical): "Warp in through a tunnel of stars". A
 * far star opens into a tunnel that sweeps in from the far left down to a
 * gold gate standing behind the fighter; its stars rush out of the gate and
 * fly on to the right in three long trails (warp-wake.ts), and the tunnel
 * shuts back into its star.
 *
 * Seconds: grows 0.06–0.42, the wake 0.36–1.9, open to 1.45, shut by 1.98,
 * its star gone 2.2.
 */
const LENGTH = 2.2;

const INK = 0x120a2c,
  NIGHT = 0x1a0f42,
  WALL = 0x43289f,
  WALL_LIT = 0x8b68f2,
  WALL_SHADE = 0x24135f;
const GOLD = { ink: 0x4a2408, shade: 0xb0660f, base: 0xf0a92a, lit: 0xffe58a };
/** The rings of light that run down the tunnel. */
const RINGS = [0xc3abff, 0x7fdcff, 0xff9fe8];
const STAR = { ink: 0x4a2a86, lit: 0xfffbe6, shade: 0xffd36e };

/**
 * The tunnel's line, from the gate (0) to its far star (1): far out to the
 * left, then up beside the name plate, never under it. In the countdown a phone's
 * camera stands far off, and the plate then covers what is within 90 of the
 * fighter and more than 115 over the floor.
 */
const GATE: Pt = { x: -8, y: -55 },
  BEND: Pt = { x: -112, y: -50 },
  FAR: Pt = { x: -164, y: -132 };
const GATE_R = 53,
  /** It runs out to a point in its star, like a comet's tail. */
  FAR_R = 0.3;
/** The gate is turned a little away from us: narrower than it is tall. */
const SQUEEZE = 0.84,
  TILT = 0.14;
const COS = Math.cos(TILT),
  SIN = Math.sin(TILT);

const centre = (u: number): Pt => ({
  x: (1 - u) ** 2 * GATE.x + 2 * u * (1 - u) * BEND.x + u * u * FAR.x,
  y: (1 - u) ** 2 * GATE.y + 2 * u * (1 - u) * BEND.y + u * u * FAR.y,
});
const radiusAt = (u: number) => mix(FAR_R, GATE_R, (1 - u) ** 1.15);
/** A point on the gate's oval of radius `r` round `c`, at angle `a`. */
const onOval = (c: Pt, r: number, a: number): Pt => {
  const px = Math.cos(a) * r * SQUEEZE,
    py = Math.sin(a) * r;
  return { x: c.x + px * COS - py * SIN, y: c.y + px * SIN + py * COS };
};
const oval = (c: Pt, r: number, n: number, from = 0, to = TAU) =>
  Array.from({ length: n + 1 }, (_, i) => onOval(c, r, mix(from, to, i / n)));

/** The wall's upper and lower edge at `u`: where its oval is widest. */
function edges(u: number, r: number): [Pt, Pt] {
  const a = centre(Math.min(1, u + 0.01)),
    b = centre(Math.max(0, u - 0.01)),
    l = Math.hypot(a.x - b.x, a.y - b.y),
    nx = -(a.y - b.y) / l,
    ny = (a.x - b.x) / l,
    turn = Math.atan2(
      (ny * COS - nx * SIN) * r,
      (nx * COS + ny * SIN) * r * SQUEEZE,
    ),
    m = centre(u),
    p = onOval(m, r, turn),
    q = onOval(m, r, turn + Math.PI);
  return p.y < q.y ? [p, q] : [q, p];
}

/** How far down its line the tunnel has come: 1 shut, 0 at the gate. */
const reachOf = (t: number) =>
  t < 1.45 ? 1 - easeOut(span(t, 0.06, 0.42)) : easeIn(span(t, 1.45, 1.98));

/** The gate's light on the floor. The fighter's own shadow shows through it. */
function floorLight(g: G, s: Stage, light: number, flat: number) {
  if (light <= 0) return;
  for (let i = 0; i < 8; i++) {
    const w = (200 - i * 18) * s.u;
    g.fillStyle(WALL_LIT, 0.05 * light);
    g.fillEllipse(s.x - 4 * s.u, s.floor + 2 * s.u, w, w * flat);
  }
}

/** The outside of the tunnel: round, lit along its top, dark underneath. */
function wall(g: G, s: Stage, near: number, t: number, plain: boolean) {
  const N = 20,
    us = Array.from({ length: N + 1 }, (_, i) => mix(1, near, i / N)),
    ring = (grow: (u: number) => number) =>
      us.map((u) => edges(u, radiusAt(u) + grow(u)).map(s.at)),
    /** The strip between two shares of the way from top edge to bottom. */
    strip = (a: number, b: number) => {
      const e = ring(() => 0),
        line = (k: number) =>
          e.map(([p, q]) => ({ x: mix(p.x, q.x, k), y: mix(p.y, q.y, k) }));
      return [...line(a), ...line(b).reverse()];
    };
  const out = ring((u) => mix(2.6, 0.7, u));
  g.fillStyle(INK, 1).fillPoints(
    [...out.map((e) => e[0]), ...out.map((e) => e[1]).reverse()],
    true,
  );
  g.fillStyle(WALL, 1).fillPoints(strip(0, 1), true);
  g.fillStyle(WALL_LIT, 0.55).fillPoints(strip(0.04, 0.3), true);
  g.fillStyle(0xffffff, 0.35).fillPoints(strip(0.09, 0.15), true);
  g.fillStyle(WALL_SHADE, 0.75).fillPoints(strip(0.66, 1), true);
  // Rings of light run down it from the far star.
  for (let i = 0; i < 5; i++) {
    const run = (i / 5 + t * 0.5) % 1,
      u = 1 - run,
      a = Math.min(1, run * 5, (u - near) * 9);
    if (a <= 0) continue;
    const arc = oval(centre(u), radiusAt(u), 16, Math.PI * 0.5, Math.PI * 1.6);
    const at = arc.map(s.at);
    // No thicker than the tail can carry.
    const w = Math.min(1, radiusAt(u) / 8) * s.u;
    g.lineStyle(mix(1.6, 6, run) * w, WALL_SHADE, 0.7 * a).strokePoints(at);
    g.lineStyle(mix(1, 3.4, run) * w, RINGS[i % 3], a).strokePoints(at);
  }
  // Stars on it, streaming the same way.
  if (plain) return;
  for (let i = 0; i < 22; i++) {
    const run = (hash(i) + t * 0.55) % 1,
      u = 1 - easeIn(run);
    if (u < near + 0.06) continue;
    const a = mix(Math.PI * 0.66, Math.PI * 1.5, hash(i + 90)),
      back = Math.min(1, u + 0.03 + 0.05 * run),
      p = s.at(onOval(centre(u), radiusAt(u) * 0.93, a)),
      q = s.at(onOval(centre(back), radiusAt(back) * 0.93, a));
    g.lineStyle(
      Math.min(mix(0.8, 2.4, run), radiusAt(u) * 0.35) * s.u,
      i % 4 ? 0xffffff : RINGS[1],
      Math.min(1, run * 4) * 0.9,
    ).lineBetween(p.x, p.y, q.x, q.y);
  }
}

/** Down the tunnel, seen through the gate: ring in ring to the far light. */
function inside(g: G, s: Stage, near: number, t: number, plain: boolean) {
  const mouth = centre(near),
    r = radiusAt(near),
    /** `k` of the way down: further off, up and to the left, smaller. */
    down = (k: number, n = 24) =>
      oval(
        { x: mouth.x - 0.3 * r * k, y: mouth.y - 0.2 * r * k },
        r * 0.9 * (1 - k),
        n,
      ).map(s.at);
  g.fillStyle(NIGHT, 1).fillPoints(down(0), true);
  for (let i = 0; i < 6; i++) {
    const f = clamp01((i + 1 - ((t * 2.2) % 1)) / 6),
      k = 1 - (1 - f) ** 1.7;
    g.fillStyle(
      mixColour(0x2f1b80, 0xb79bff, k ** 2),
      Math.min(1, (1 - f) * 6) * 0.45,
    ).fillPoints(down(k * 0.94), true);
  }
  const heart = s.at({ x: mouth.x - 0.28 * r, y: mouth.y - 0.19 * r });
  disc(g.fillStyle(0xd9ccff, 0.85), heart.x, heart.y, r * 0.14 * s.u);
  disc(g.fillStyle(0xffffff, 1), heart.x, heart.y, r * 0.08 * s.u);
  // Stars pulled into streaks, rushing up it to us.
  for (let i = 0; i < 22; i += plain ? 2 : 1) {
    const rim = s.at(onOval(mouth, r * 0.86, ((i + hash(i) * 0.7) / 22) * TAU)),
      k = (hash(i + 40) + t * 1.7) % 1,
      d0 = easeIn(k),
      d1 = Math.min(1, d0 + 0.1 + 0.42 * k);
    g.lineStyle(
      (0.8 + 2 * k) * s.u,
      i % 3 ? 0xffffff : RINGS[(i % 2) + 1],
      Math.min(1, k * 4, (1 - k) * 5),
    ).lineBetween(
      mix(heart.x, rim.x, d0),
      mix(heart.y, rim.y, d0),
      mix(heart.x, rim.x, d1),
      mix(heart.y, rim.y, d1),
    );
  }
}

/** The gate itself: a round gold hoop, bevelled, set with nine cut stars. */
function gate(g: G, s: Stage, near: number, t: number) {
  const c = centre(near),
    r = radiusAt(near),
    k = Math.sqrt(r / GATE_R),
    hoop = (dr: number, n = 32, from = 0, to = TAU) =>
      oval(c, r * 0.96 + dr * k, n, from, to).map(s.at),
    /** All the way round: closed by the pen, so its first point comes once. */
    whole = (dr: number) => hoop(dr).slice(1);
  g.lineStyle(11.5 * k * s.u, GOLD.ink, 1).strokePoints(whole(0), true, true);
  g.lineStyle(7.6 * k * s.u, GOLD.base, 1).strokePoints(whole(0), true, true);
  // The inner lip is in shade above and catches the tunnel's light below.
  g.lineStyle(2.4 * k * s.u, GOLD.shade, 1).strokePoints(
    whole(-2.6),
    true,
    true,
  );
  // The outer edge: light from above on the top, shade under it.
  g.fillStyle(GOLD.shade, 1).fillPoints(
    tapered(hoop(2.6, 14, 0.1 * Math.PI, 0.95 * Math.PI), 2.2 * k * s.u),
    true,
  );
  g.fillStyle(GOLD.lit, 1).fillPoints(
    tapered(hoop(1.9, 16, 1.02 * Math.PI, 1.86 * Math.PI), 2 * k * s.u),
    true,
  );
  for (let i = 0; i < 9; i++) {
    const p = s.at(onOval(c, r * 0.96, (i / 9) * TAU - Math.PI / 2)),
      glow = 0.94 + 0.06 * Math.sin(t * 5 + i * 2);
    cutStar(g, p.x, p.y, 10.5 * k * glow * s.u, STAR, 1);
  }
}

/** Stars let out of the gate run on over the floor, either side of the feet. */
function letOut(front: G, s: Stage, t: number, flat: number) {
  for (let i = 0; i < 9; i++) {
    const start = 0.34 + 0.07 * i,
      k = span(t, start, start + 0.5);
    if (k <= 0 || k >= 1) continue;
    const turn = mix(-0.25, 0.85, hash(i + 7)),
      dx = Math.cos(turn) * (i % 2 ? 1 : -0.8),
      dy = (0.25 + 0.5 * hash(i + 3)) * flat,
      d0 = 30 + 66 * easeOut(k),
      d1 = d0 + 26 * (1 - k) + 4,
      a = Math.min(1, k * 5) * (1 - k),
      p = s.at({ x: dx * d0, y: dy * d0 }),
      q = s.at({ x: dx * d1, y: dy * d1 }),
      w = s.u * (1 - k * 0.6);
    front.lineStyle(3.6 * w, INK, 0.5 * a).lineBetween(p.x, p.y, q.x, q.y);
    front
      .lineStyle(2.2 * w, i % 3 ? 0xffffff : RINGS[1], a)
      .lineBetween(p.x, p.y, q.x, q.y);
  }
}

/** The star the tunnel opens from and shuts back into. */
function farStar(g: G, s: Stage, t: number) {
  const shine = Math.max(
    life(t, 0, 0.08, 0.3, 0.6),
    0.45 * life(t, 0.3, 0.6, 1.7, 1.9),
    life(t, 1.75, 1.95, 1.98, LENGTH),
  );
  if (shine <= 0) return;
  const p = s.at(FAR);
  // Light with no edge, and a solid star: the tail's tip never shows through.
  for (let i = 0; i < 5; i++)
    disc(
      g.fillStyle(RINGS[0], 0.1 * Math.min(1, shine * 2)),
      p.x,
      p.y,
      (17 - i * 2.8) * shine * s.u,
    );
  cutStar(g, p.x, p.y, 21 * shine * s.u, STAR, Math.min(1, shine * 2.5));
}

export const STAR_TUNNEL: DrawnEntrance = {
  length: LENGTH,
  reach: { w: 384, h: 216, feet: 0.71 },
  still: 0.8,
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
    const s = stageAt(x, y, sc),
      near = reachOf(t);
    floorLight(under, s, life(t, 0.3, 0.6, 1.4, 1.9), flat);
    if (near < 0.97) {
      wall(under, s, near, t, plain);
      inside(under, s, near, t, plain);
      gate(under, s, near, t);
    }
    warpWake(under, s, t, GATE, plain);
    if (!plain) letOut(front, s, t, flat);
    farStar(under, s, t);
  },
};
