import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import { TAU, ease, hash, type FxKit } from "../fx-kits";
import { fillBetween } from "../graphics-list/band-shape";
import { LEAF, broadLeaf } from "./broad-leaf";
import { floorEdge } from "./floor-edge";
import { SQ, onRing, type Pt } from "./solids";

/**
 * Pangrove · Leaf Storm: "Leaf blades circle you, then burst." Its scales
 * lift off and lock into great blades, each a rib of overlapping leaves
 * tilted like a propeller's; they sweep the wind round with them. At the end
 * the blades break into their leaves, which fly out to the true edge, stick
 * in the floor there, tremble, turn brown and crumble.
 *
 * What players must read is in `fx.essential`: the blades' reach, and the
 * burst's edge. The blades are where the server swings them.
 */
/** How far out a blade starts. */
const ROOT = 24;
/** Seconds for the scales to fly up and lock. */
const LOCK = 0.26;
/** The floor under the fighter's feet, from its middle. */
const FEET = 8;

type Blade = { x: number; y: number; angle: number };

/** One leaf's place on a blade: how far out, which side, how long. */
const slotsOf = (count: number) =>
  Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    return {
      t,
      side: i === count - 1 ? 0 : i % 2 ? 1 : -1,
      long: 30 + 24 * Math.sin(Math.PI * (0.2 + 0.62 * t)),
    };
  }).reverse();
const FULL = slotsOf(15),
  SPARE = slotsOf(9);

/** Where each storm's blades were last, for its burst to break up. */
interface Storm {
  x: number;
  y: number;
  angles: number[];
}
const storms = new WeakMap<Phaser.Scene, Map<string, Storm>>();
function remember(scene: Phaser.Scene, id: string, storm: Storm) {
  let all = storms.get(scene);
  if (!all) storms.set(scene, (all = new Map()));
  all.set(id, storm);
}
/** The angles of the storm that ends here; it is forgotten. */
function anglesAt(scene: Phaser.Scene, x: number, y: number) {
  const all = storms.get(scene);
  let near: [string, Storm] | undefined,
    best = 90;
  for (const entry of all ?? []) {
    const d = Math.hypot(entry[1].x - x, entry[1].y - y);
    if (d < best) [near, best] = [entry, d];
  }
  if (near) all!.delete(near[0]);
  return near?.[1].angles ?? [0, TAU / 3, (2 * TAU) / 3];
}

/** How much light the blade's top gets as it turns, 0 to 1. */
const lightOn = (angle: number) =>
  0.5 + 0.36 * (Math.sin(angle) - Math.cos(angle));

/** One blade along its spoke, `t` seconds after the storm began. */
function blade(
  fx: Fx,
  x: number,
  y: number,
  b: Blade,
  reach: number,
  t: number,
  soon: number,
) {
  const c = Math.cos(b.angle),
    s = Math.sin(b.angle),
    span = reach - ROOT - 34,
    g = fx.stand(y + s * reach * 0.6),
    light = lightOn(b.angle),
    slots = fx.lavish ? FULL : SPARE,
    // Out along the spoke, on across it (the way it turns), up off the floor.
    at = (out: number, on: number, high: number): Pt => ({
      x: x + c * out - s * on,
      y: y + (s * out + c * on) * SQ - high,
    }),
    way = (out: number, on: number, high: number): Pt => {
      const o = at(0, 0, 0),
        p = at(out, on, high);
      return { x: p.x - o.x, y: p.y - o.y };
    };
  // Its shadow on the floor.
  const shade = [
    [ROOT, 0],
    [reach * 0.45, 17],
    [reach * 0.8, 13],
    [reach, -6],
    [reach * 0.75, -17],
    [reach * 0.4, -14],
  ].map(([out, on]) => {
    const p = at(out, on, 0);
    return { x: p.x + 5, y: p.y + FEET + 6 };
  });
  const locked = fx.reduced ? 1 : smoothstep(0, LOCK, t);
  fx.floorSolid.fillStyle(LEAF.ink, 0.3 * locked).fillPoints(shade, true);
  for (const slot of slots) {
    const k = fx.reduced
        ? 1
        : smoothstep(0, 1, (t - 0.1 * slot.t) / (LOCK - 0.1)),
      // Each flies out from Pangrove's back, a little behind its place.
      out = 12 + (ROOT + span * slot.t - 12) * k,
      // The blade bends back toward its tip, as a sabre does.
      bend = 7 - 17 * slot.t ** 2,
      lag = -34 * (1 - k),
      high = 15 + 15 * slot.t + 26 * Math.sin(Math.PI * k) * (1 - slot.t * 0.4),
      p = at(out, bend + lag, high),
      splay = slot.side * (0.5 - 0.2 * slot.t),
      long = slot.long * (0.35 + 0.65 * k),
      flutter = 0.05 * Math.sin(t * 34 + slot.t * 9),
      turn = splay + flutter + (1 - k) * 3;
    broadLeaf(
      g,
      p.x,
      p.y,
      way(long * Math.cos(turn), long * Math.sin(turn), 3),
      // Tilted like a propeller: the edge that leads is low.
      way(
        -long * 0.27 * Math.sin(turn),
        long * 0.27 * Math.cos(turn),
        -long * 0.13,
      ),
      { light: Math.min(1, light + 0.25 * slot.t + 0.25 * soon) },
      1,
    );
  }
  // The rib they are locked to.
  const rib = [0, 0.33, 0.66, 1].map((u) =>
    at(ROOT - 8 + (span + 16) * u * locked, 7 - 17 * u * u, 17 + 15 * u),
  );
  g.lineStyle(5, LEAF.ink, locked).strokePoints(rib, false);
  g.lineStyle(2.4, LEAF.rib, locked).strokePoints(rib, false);
}

/** Air dragged round behind a blade's tip: a thin crescent. */
function swoosh(
  fx: Fx,
  x: number,
  y: number,
  angle: number,
  r: number,
  long: number,
  wide: number,
  alpha: number,
) {
  const n = 12,
    edge = (out: number) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const k = i / n;
        return onRing(
          x,
          y - 20,
          r + out * wide * Math.sin(Math.PI * (1 - k) ** 0.6),
          angle - 0.12 - long * k,
        );
      });
  fillBetween(
    fx
      .stand(y + Math.sin(angle - 0.4) * r * 0.6 - 17)
      .fillStyle(0xf4ffe0, alpha),
    edge(0.5),
    edge(-0.5),
  );
}

/** Leaf Storm in progress, drawn each frame while the server holds it. */
export function drawLeafStorm(
  scene: Phaser.Scene,
  id: string,
  x: number,
  y: number,
  blades: Blade[],
  a: Ability,
  left: number,
  reduced: boolean,
) {
  const fx = fxFor(scene),
    reach = a.radius + (a.cyclone?.blade ?? 26),
    soon = smoothstep(0.6, 0, left),
    t = Math.max(0, a.duration - left),
    spin = blades[0]?.angle ?? 0;
  remember(scene, id, { x, y, angles: blades.map((b) => b.angle) });
  fx.essential(() => {
    fx.floorSolid
      .fillStyle(LEAF.mid, 0.1 + 0.1 * soon)
      .fillEllipse(x, y + FEET, reach * 2, reach * 2 * SQ, 48);
    // Brighter as the burst nears.
    floorEdge(
      fx,
      x,
      y + FEET,
      reach,
      {
        width: 2.5 + 2 * soon,
        color: soon > 0.5 ? LEAF.rib : LEAF.lit,
        ink: LEAF.ink,
      },
      0.6 + 0.4 * soon,
    );
  });
  if (fx.lavish) windOnFloor(fx, x, y + FEET, reach, spin, soon);
  for (const b of blades) {
    blade(fx, x, y, b, reach, t, soon);
    if (reduced) continue;
    const blown = smoothstep(0.1, 0.4, t);
    swoosh(fx, x, y, b.angle, reach * 0.9, 0.95, 11, 0.5 * blown);
    if (fx.lavish)
      swoosh(fx, x, y, b.angle + 0.1, reach * 0.62, 0.7, 7, 0.38 * blown);
  }
  if (reduced || !fx.lavish) return;
  // Loose leaves carried round, slower than the blades, bobbing.
  for (let i = 0; i < 12; i++) {
    const r = reach * (0.35 + 0.6 * hash(i * 3.1)),
      ang = spin * (0.55 + 0.2 * hash(i)) + TAU * hash(i * 7.7),
      p = onRing(x, y, r, ang),
      turn = t * (5 + 4 * hash(i * 2)) + i,
      long = 9 + 5 * hash(i * 5);
    broadLeaf(
      fx.stand(p.y),
      p.x,
      p.y - 18 - 16 * hash(i * 9) - 6 * Math.sin(t * 5 + i),
      { x: Math.cos(turn) * long, y: Math.sin(turn) * long * 0.7 },
      { x: -Math.sin(turn) * long * 0.32, y: Math.cos(turn) * long * 0.32 },
      { light: 0.5 + 0.5 * Math.sin(turn) },
      smoothstep(0.1 + 0.02 * i, 0.4 + 0.02 * i, t),
    );
  }
}

/** Grass combed flat round the storm, the way the blades turn. */
function windOnFloor(
  fx: Fx,
  x: number,
  y: number,
  reach: number,
  spin: number,
  soon: number,
) {
  for (let i = 0; i < 30; i++) {
    const r = reach * (0.42 + 0.52 * hash(i * 2.3)),
      ang = TAU * hash(i * 4.9),
      // Each lies down as a blade goes over it and stands again.
      gust =
        0.5 +
        0.5 * Math.cos((((spin - ang) % (TAU / 3)) + TAU / 3) % (TAU / 3)),
      p = onRing(x, y, r, ang),
      q = onRing(x, y, r + 3, ang + (0.05 + 0.09 * gust) * (150 / r));
    fx.floorSolid
      .lineStyle(
        2.4,
        i % 2 ? LEAF.mid : LEAF.lit,
        (0.3 + 0.35 * gust) * (1 + 0.3 * soon),
      )
      .lineBetween(p.x, p.y, q.x, q.y);
  }
}

/** Called: Pangrove's scales stand up and leave it, and the wind starts. */
const cast: NonNullable<FxKit["cast"]>[string] = (
  scene,
  _a,
  x,
  y,
  _angle,
  color,
  shot,
  at,
) => {
  const fx = fxFor(scene);
  fx.ultimate(color, 600);
  fx.shake(180, 0.004);
  shot(fx.reduced ? 200 : 420, (k) => {
    const p = at?.() ?? { x, y },
      r = 24 + 74 * ease(k);
    fx.glow(p.x, p.y - 14, 26, color, 0.35 * (1 - k));
    fx.floorSolid
      .lineStyle(7 * (1 - k) + 1, LEAF.rib, 0.7 * (1 - k))
      .strokeEllipse(p.x, p.y + FEET, r * 2, r * 2 * SQ);
  });
};

/**
 * Seconds: out to the edge, still green, brown, and gone. They hit as they
 * burst: leaves left lying must not look as if they still do.
 */
const FLY = 0.34,
  GREEN = 0.3,
  BROWN = 0.55,
  OVER = 1.5;
const ROUND = 14;

/** It bursts: the blades come apart, and their leaves mark the true edge. */
const impact: NonNullable<FxKit["impact"]>[string] = (
  scene,
  a,
  x,
  y,
  color,
  shot,
) => {
  const fx = fxFor(scene),
    R = a.explosion ?? 300,
    floor = y + FEET,
    angles = anglesAt(scene, x, y),
    each = fx.lavish ? ROUND : ROUND / 2,
    seconds = fx.reduced ? 0.6 : OVER,
    share = TAU / angles.length;
  const leaves = angles
    .flatMap((from, b) =>
      Array.from({ length: each }, (_, i) => {
        const n = b * 31 + i,
          // Together they go all the way round.
          to = from + share * ((i + 0.5) / each),
          land = onRing(x, floor, R - 4 - 14 * hash(n), to);
        return {
          n,
          from,
          to,
          start: ROOT + (a.radius - ROOT) * (i / each),
          land,
          reach: Math.hypot(land.x - x, (land.y - floor) / SQ),
          long: 27 + 11 * hash(n + 3),
          late: 0.06 * hash(n + 5),
          lean: 0.55 * (hash(n + 7) - 0.5) + Math.cos(to) * 0.5,
        };
      }),
    )
    .sort((p, q) => p.land.y - q.land.y);
  fx.shake(190, 0.006);
  shot(seconds * 1000, (k) => {
    const t = k * seconds,
      gone = 1 - smoothstep(seconds - 0.3, seconds, t);
    fx.essential(() =>
      floorEdge(
        fx,
        x,
        floor,
        R,
        { width: 4, color: LEAF.lit, ink: LEAF.ink },
        1 - smoothstep(0.2, 0.5, t),
      ),
    );
    if (!fx.reduced) gale(fx, x, floor, R, t, angles);
    if (t < 0.16) fx.glow(x, y - 12, 28, color, 0.4 * (1 - t / 0.16));
    for (const l of leaves) {
      const f = fx.reduced ? 1 : ease(Math.min(1, t / (FLY + l.late)));
      if (f < 1) flying(fx, x, y, l, f);
      else stuck(fx, l, fx.reduced ? 9 : t - FLY - l.late, t, gone);
    }
  });
};

interface Flown {
  n: number;
  from: number;
  to: number;
  start: number;
  land: Pt;
  reach: number;
  long: number;
  late: number;
  lean: number;
}
/** On its way out, tip first, still swinging round the way the blade went. */
function flying(fx: Fx, x: number, y: number, l: Flown, f: number) {
  const ang = l.from + (l.to - l.from) * Math.min(1, f * 1.15),
    r = l.start + (l.reach - l.start) * f,
    p = onRing(x, y + FEET, r, ang),
    high = 24 * (1 - f) + 18 * Math.sin(Math.PI * f),
    c = Math.cos(ang),
    s = Math.sin(ang) * SQ,
    roll = Math.sin(f * 9 + l.n);
  fx.floorSolid
    .fillStyle(LEAF.ink, 0.22)
    .fillEllipse(p.x, p.y + 2, l.long * 0.8, l.long * 0.35, 10);
  const g = fx.stand(p.y);
  // The air it cuts, drawn out behind it.
  g.lineStyle(3, 0xf4ffe0, 0.55 * Math.sin(Math.PI * f)).lineBetween(
    p.x,
    p.y - high,
    p.x - c * 42,
    p.y - high - s * 42,
  );
  broadLeaf(
    g,
    p.x - c * l.long * 0.5,
    p.y - high - s * l.long * 0.5,
    { x: c * l.long, y: s * l.long + 3 },
    { x: -s * l.long * 0.3 * roll, y: c * l.long * 0.3 * (0.4 + 0.6 * roll) },
    { light: 0.5 + 0.5 * roll },
    1,
  );
}
/** Stuck in the floor by its tip: it trembles, dries, and crumbles. */
function stuck(fx: Fx, l: Flown, since: number, t: number, gone: number) {
  const age = smoothstep(GREEN, BROWN, t + 0.1 * hash(l.n)),
    crumble = smoothstep(OVER - 0.5 + 0.2 * hash(l.n + 1), OVER, t),
    shiver = 0.3 * Math.sin(since * 46) * Math.exp(-since * 7),
    lean = l.lean + shiver,
    long = l.long * (1 - 0.75 * crumble),
    foot = l.land;
  fx.floorSolid
    .fillStyle(LEAF.ink, 0.3 * gone)
    .fillEllipse(foot.x + 5, foot.y + 1, 22 * (1 - crumble), 8, 10);
  const stem = {
    x: foot.x + Math.sin(lean) * long,
    y: foot.y - Math.cos(lean) * long,
  };
  broadLeaf(
    fx.stand(foot.y),
    stem.x,
    stem.y,
    { x: foot.x - stem.x, y: foot.y - stem.y },
    { x: Math.cos(lean) * long * 0.3, y: Math.sin(lean) * long * 0.3 - 1 },
    { light: 0.75, age },
    gone,
  );
  if (fx.lavish && crumble > 0.1 && crumble < 0.9)
    fx.trail(`leaf-dust${l.n}`, 0.16, () =>
      fx.burst({
        x: foot.x,
        y: foot.y,
        z: long * 0.5,
        count: 1,
        kind: "debris",
        color: [LEAF.brown, LEAF.dead],
        speed: [6, 26],
        up: [8, 40],
        life: [0.3, 0.45],
        size: [1.2, 2.2],
        grav: 220,
      }),
    );
}
/** The wind let go: crescents of air rushing out along the floor. */
function gale(
  fx: Fx,
  x: number,
  y: number,
  R: number,
  t: number,
  angles: number[],
) {
  const k = Math.min(1, t / 0.42),
    fade = 1 - k;
  if (fade <= 0) return;
  for (const from of angles)
    for (let j = 0; j < 2; j++) {
      const r = 30 + (R * (0.96 - 0.22 * j) - 30) * ease(k),
        mid = from + 0.8 * ease(k) + j * 0.9,
        n = 14,
        half = 0.62 - 0.1 * j,
        side = (out: number) =>
          Array.from({ length: n + 1 }, (_, m) => {
            const s = (m / n) * 2 - 1;
            return onRing(
              x,
              y,
              r + out * (15 - 5 * j) * (1 - s * s),
              mid + s * half,
            );
          });
      fx.floorSolid
        .fillStyle(0xeaffc8, 0.5 * fade)
        .fillPoints([...side(0), ...side(-1).reverse()], true);
    }
}

export const LEAF_STORM = { cast, impact };
