import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import { TAU, ease, hash, type FxKit, type G } from "../fx-kits";
import { fillBetween } from "../graphics-list/band-shape";
import { LEAF, broadLeaf } from "./broad-leaf";
import { floorEdge } from "./floor-edge";
import { SQ, onRing, type Pt } from "./solids";
import { comesIn } from "./still-fade";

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
/** Seconds for the scales to fly up and lock: they hit from the first. */
const LOCK = 0.14;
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

/** How far out its blades hit. */
const reachOf = (a: Ability) => a.radius + (a.cyclone?.blade ?? 26);
/** How far out its burst hits: the server's own reach, well past the blades. */
const burstOf = (a: Ability) => a.explosion ?? 300;
/** Seconds before the burst its reach starts to show, and is all there. */
const BURST_TOLD = { from: 0.5, by: 0.3 };
/** How strong that ring stands: the burst's own edge takes over from there. */
const TOLD = 0.7;

/** Where each storm's blades were last, for its burst to break up. */
interface Storm {
  x: number;
  y: number;
  angles: number[];
  /** Seconds it had left as it was last drawn, and when (the engine's, ms). */
  left: number;
  at: number;
}
const storms = new WeakMap<Phaser.Scene, Map<string, Storm>>();
function remember(scene: Phaser.Scene, id: string, storm: Storm) {
  let all = storms.get(scene);
  if (!all) storms.set(scene, (all = new Map()));
  all.set(id, storm);
}
/** The server speaks some 30 times a second: between two words the storm runs
 * on by the engine's own clock, and drifts back to the server's. */
const DRIFTS = 0.15,
  /** Further apart than this (seconds) it is another storm, or a stall. */
  APART = 0.12;
function leftNow(before: Storm | undefined, server: number, now: number) {
  if (!before) return server;
  const runs = before.left - (now - before.at) / 1000,
    off = server - runs;
  return Math.abs(off) > APART ? server : Math.max(0, runs + off * DRIFTS);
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

/** Where things on one blade are drawn. */
function spoke(x: number, y: number, angle: number) {
  const c = Math.cos(angle),
    s = Math.sin(angle),
    // Out along the spoke, on across it (the way it turns), up off the floor.
    way = (out: number, on: number, high: number): Pt => ({
      x: c * out - s * on,
      y: (s * out + c * on) * SQ - high,
    });
  return {
    way,
    at: (out: number, on: number, high: number): Pt => {
      const p = way(out, on, high);
      return { x: x + p.x, y: y + p.y };
    },
  };
}
/** How far out a blade's leaves go. */
const spanOf = (reach: number) => reach - ROOT - 34;
/** The blade bends back toward its tip, as a sabre does. */
const bendAt = (out: number) => 7 - 17 * out ** 2;

/** One leaf as it is drawn. */
interface LeafPose {
  /** Its stem, the way to its tip, and to its widest half. */
  stem: Pt;
  along: Pt;
  side: Pt;
  light: number;
}
/**
 * A leaf in its place on a blade, `k` 0 to 1 of its way there, `t` seconds
 * after the storm began. The burst takes each from where this has it.
 */
function onBlade(
  x: number,
  y: number,
  angle: number,
  reach: number,
  slot: (typeof FULL)[number],
  k: number,
  t: number,
  soon: number,
): LeafPose {
  const { at, way } = spoke(x, y, angle),
    out = ROOT + spanOf(reach) * slot.t * k,
    // Each flies out from Pangrove's back, a little behind its place.
    lag = -34 * (1 - k),
    high = 15 + 15 * slot.t + 26 * Math.sin(Math.PI * k) * (1 - slot.t * 0.4),
    splay = slot.side * (0.5 - 0.2 * slot.t),
    long = slot.long * (0.35 + 0.65 * k),
    flutter = 0.05 * Math.sin(t * 34 + slot.t * 9),
    turn = splay + flutter + (1 - k) * 3;
  return {
    stem: at(out, bendAt(slot.t) + lag, high),
    along: way(long * Math.cos(turn), long * Math.sin(turn), 3),
    // Tilted like a propeller: the edge that leads is low.
    side: way(
      -long * 0.27 * Math.sin(turn),
      long * 0.27 * Math.cos(turn),
      -long * 0.13,
    ),
    light: Math.min(1, lightOn(angle) + 0.25 * slot.t + 0.25 * soon),
  };
}
const drawLeaf = (g: G, l: LeafPose, alpha: number, age = 0) =>
  broadLeaf(
    g,
    l.stem.x,
    l.stem.y,
    l.along,
    l.side,
    { light: l.light, age },
    alpha,
  );

/** A blade's shadow on the floor, `grown` 0 to 1 of its length. */
function bladeShade(
  fx: Fx,
  x: number,
  y: number,
  angle: number,
  reach: number,
  grown: number,
  alpha: number,
) {
  const { at } = spoke(x, y, angle),
    shade = [
      [ROOT, 0],
      [reach * 0.45, 17],
      [reach * 0.8, 13],
      [reach, -6],
      [reach * 0.75, -17],
      [reach * 0.4, -14],
    ].map(([out, on]) => {
      const p = at(ROOT + (out - ROOT) * grown, on * grown, 0);
      return { x: p.x + 5, y: p.y + FEET + 6 };
    });
  fx.floorSolid.fillStyle(LEAF.ink, 0.3 * alpha).fillPoints(shade, true);
}
/** The rib its leaves are locked to. */
function bladeRib(
  g: G,
  x: number,
  y: number,
  angle: number,
  reach: number,
  grown: number,
  alpha: number,
) {
  const { at } = spoke(x, y, angle),
    rib = [0, 0.33, 0.66, 1].map((u) =>
      at(ROOT + (spanOf(reach) + 8) * u * grown, bendAt(u), 17 + 15 * u),
    );
  g.lineStyle(5, LEAF.ink, alpha).strokePoints(rib, false);
  g.lineStyle(2.4, LEAF.rib, alpha).strokePoints(rib, false);
}
const bladeStands = (fx: Fx, y: number, angle: number, reach: number) =>
  fx.stand(y + Math.sin(angle) * reach * 0.6);

/** One blade with every leaf in its place, held still (Reduce motion). */
function stillBlade(
  fx: Fx,
  x: number,
  y: number,
  angle: number,
  reach: number,
  soon: number,
  shown: number,
) {
  if (shown <= 0.01) return;
  const g = bladeStands(fx, y, angle, reach);
  bladeShade(fx, x, y, angle, reach, 1, shown);
  for (const slot of fx.lavish ? FULL : SPARE)
    drawLeaf(g, onBlade(x, y, angle, reach, slot, 1, 0, soon), shown);
  bladeRib(g, x, y, angle, reach, 1, shown);
}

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
  if (fx.reduced) return stillBlade(fx, x, y, b.angle, reach, soon, comesIn(t));
  const g = bladeStands(fx, y, b.angle, reach),
    locked = smoothstep(0, LOCK, t);
  bladeShade(fx, x, y, b.angle, reach, locked, locked);
  for (const slot of fx.lavish ? FULL : SPARE) {
    const k = smoothstep(0, 1, (t - 0.04 * slot.t) / (LOCK - 0.04));
    drawLeaf(
      g,
      onBlade(x, y, b.angle, reach, slot, k, t, soon),
      smoothstep(0, 0.25, k),
    );
  }
  bladeRib(g, x, y, b.angle, reach, locked, locked);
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
  serverLeft: number,
  reduced: boolean,
) {
  const fx = fxFor(scene),
    left = leftNow(storms.get(scene)?.get(id), serverLeft, fx.time),
    // How far its blades have turned since the server's last word.
    since = (serverLeft - left) * a.speed,
    turned = blades.map((b) => ({ ...b, angle: b.angle + since })),
    reach = reachOf(a),
    soon = smoothstep(0.6, 0, left),
    t = Math.max(0, a.duration - left),
    spin = turned[0]?.angle ?? 0;
  const storm = {
    x,
    y,
    angles: turned.map((b) => b.angle),
    left,
    at: fx.time,
  };
  remember(scene, id, storm);
  stormEdge(fx, x, y + FEET, reach, soon, 1);
  burstEdge(fx, x, y + FEET, burstOf(a), left);
  if (fx.lavish) windOnFloor(fx, x, y + FEET, reach, spin, soon);
  for (const b of turned) blade(fx, x, y, b, reach, t, soon);
  if (!reduced) stormAir(fx, x, y, storm.angles, reach, t, 1);
}

/** How far its blades reach on the floor, `shown` 0 to 1. */
function stormEdge(
  fx: Fx,
  x: number,
  floor: number,
  reach: number,
  soon: number,
  shown: number,
) {
  fx.essential(() => {
    fx.floorSolid
      .fillStyle(LEAF.mid, (0.1 + 0.1 * soon) * shown)
      .fillEllipse(x, floor, reach * 2, reach * 2 * SQ, 48);
    // Brighter as the burst nears.
    floorEdge(
      fx,
      x,
      floor,
      reach,
      {
        width: 2.5 + 2 * soon,
        color: soon > 0.5 ? LEAF.rib : LEAF.lit,
        ink: LEAF.ink,
      },
      (0.6 + 0.4 * soon) * shown,
    );
  });
}

/** How far the burst will reach, told in the storm's last half second. */
function burstEdge(fx: Fx, x: number, floor: number, r: number, left: number) {
  const told = smoothstep(BURST_TOLD.from, BURST_TOLD.by, left);
  if (told <= 0) return;
  fx.essential(() =>
    floorEdge(
      fx,
      x,
      floor,
      r,
      { width: 2.5, color: LEAF.lit, ink: LEAF.ink },
      TOLD * told,
    ),
  );
}

/** The air behind each blade, and loose leaves carried round in it. */
function stormAir(
  fx: Fx,
  x: number,
  y: number,
  angles: number[],
  reach: number,
  t: number,
  shown: number,
) {
  const blown = smoothstep(0.1, 0.4, t) * shown,
    spin = angles[0] ?? 0;
  for (const angle of angles) {
    swoosh(fx, x, y, angle, reach * 0.9, 0.95, 11, 0.5 * blown);
    if (fx.lavish)
      swoosh(fx, x, y, angle + 0.1, reach * 0.62, 0.7, 7, 0.38 * blown);
  }
  if (!fx.lavish) return;
  // Slower than the blades, bobbing.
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
      smoothstep(0.1 + 0.02 * i, 0.4 + 0.02 * i, t) * shown,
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
/** Seconds for what is left of the storm itself to blow away. */
const CALMS = 0.16,
  /** And for the ribs its leaves were on. */
  BARES = 0.05;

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
    R = burstOf(a),
    floor = y + FEET,
    angles = anglesAt(scene, x, y),
    reach = reachOf(a),
    slots = fx.lavish ? FULL : SPARE,
    each = slots.length,
    seconds = fx.reduced ? 0.6 : OVER,
    share = TAU / angles.length;
  const blades = angles.map((from, b) => ({
      from,
      leaves: slots.map((slot, m): Flown => {
        const i = each - 1 - m,
          n = b * 31 + i,
          // Together they go all the way round.
          to = from + share * ((i + 0.5) / each),
          land = onRing(x, floor, R - 4 - 14 * hash(n), to);
        return {
          n,
          from,
          to,
          locked: onBlade(x, y, from, reach, slot, 1, a.duration, 1),
          start: ROOT + spanOf(reach) * slot.t,
          land,
          reach: Math.hypot(land.x - x, (land.y - floor) / SQ),
          long: 27 + 11 * hash(n + 3),
          late: 0.06 * hash(n + 5),
          lean: 0.55 * (hash(n + 7) - 0.5) + Math.cos(to) * 0.5,
        };
      }),
    })),
    landing = blades
      .flatMap((b) => b.leaves)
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
        (TOLD + (1 - TOLD) * smoothstep(0, 0.05, t)) *
          (1 - smoothstep(0.2, 0.5, t)),
      ),
    );
    const calm = 1 - smoothstep(0, CALMS, t);
    if (calm > 0) stormEdge(fx, x, floor, reach, 1, calm);
    if (calm > 0 && fx.reduced)
      for (const from of angles) stillBlade(fx, x, y, from, reach, 1, calm);
    const flown = (l: Flown) => letGo(t / (FLY + l.late));
    if (calm > 0 && !fx.reduced) {
      const bare = 1 - smoothstep(0, BARES, t);
      for (const { from, leaves } of blades) {
        // As the storm drew it: leaf over leaf, under their rib. Bare as they
        // let go, the rib springs back.
        const g = bladeStands(fx, y, from, reach);
        bladeShade(fx, x, y, from, reach, calm, calm);
        for (const l of leaves) {
          const f = flown(l);
          if (f < LEAVES) flying(fx, g, x, y, l, f);
        }
        if (bare > 0) bladeRib(g, x, y, from, reach, bare, 1);
      }
      stormAir(fx, x, y, angles, reach, a.duration, calm);
    }
    if (!fx.reduced) gale(fx, x, floor, R, t, angles);
    if (t < 0.16) fx.glow(x, y - 12, 28, color, 0.4 * (1 - t / 0.16));
    for (const l of landing) {
      if (fx.reduced) {
        stuck(fx, l, 9, t, gone * comesIn(t));
        continue;
      }
      const f = flown(l);
      if (f < LEAVES) continue;
      if (f < 1) flying(fx, undefined, x, y, l, f);
      else stuck(fx, l, t - FLY - l.late, t, gone);
    }
  });
};

/** How far each leaf has flown, `k` 0 to 1 of its time: off its blade in a
 * few frames, not torn from it in one. */
const letGo = (k: number) => ease(Math.min(1, k)) * smoothstep(0, 0.15, k);
/** Up to here on its way a leaf is still one of its blade's. */
const LEAVES = 0.2;

interface Flown {
  n: number;
  from: number;
  to: number;
  /** As it was on its blade. */
  locked: LeafPose;
  start: number;
  land: Pt;
  reach: number;
  long: number;
  late: number;
  lean: number;
}
/** On its way out, tip first, still swinging round the way the blade went. */
function flying(
  fx: Fx,
  /** Its blade's layer while it is still on it. */
  blade: G | undefined,
  x: number,
  y: number,
  l: Flown,
  f: number,
) {
  const ang = l.from + (l.to - l.from) * Math.min(1, f * 1.15),
    r = l.start + (l.reach - l.start) * f,
    p = onRing(x, y + FEET, r, ang),
    high = 24 * (1 - f) + 18 * Math.sin(Math.PI * f),
    c = Math.cos(ang),
    s = Math.sin(ang) * SQ,
    roll = Math.sin(f * 9 + l.n),
    out: LeafPose = {
      stem: {
        x: p.x - c * l.long * 0.5,
        y: p.y - high - s * l.long * 0.5,
      },
      along: { x: c * l.long, y: s * l.long + 3 },
      side: {
        x: -s * l.long * 0.3 * roll,
        y: c * l.long * 0.3 * (0.4 + 0.6 * roll),
      },
      light: 0.5 + 0.5 * roll,
    },
    // It turns out of its place on the blade, and its tip down into the floor.
    free = smoothstep(0, 0.45, f),
    pose = turning(
      turning(l.locked, out, free),
      standing(l, l.lean, l.long, 0),
      smoothstep(0.72, 1, f),
    );
  fx.floorSolid
    .fillStyle(LEAF.ink, 0.22 * free)
    .fillEllipse(p.x, p.y + 2, l.long * 0.8, l.long * 0.35, 10);
  const g = blade ?? fx.stand(p.y);
  // The air it cuts, drawn out behind it.
  g.lineStyle(3, 0xf4ffe0, 0.55 * Math.sin(Math.PI * f)).lineBetween(
    p.x,
    p.y - high,
    p.x - c * 42,
    p.y - high - s * 42,
  );
  drawLeaf(g, pose, 1);
}
/** From one way a leaf is held to another. */
function turning(a: LeafPose, b: LeafPose, k: number): LeafPose {
  const mix = (p: Pt, q: Pt): Pt => ({
    x: p.x + (q.x - p.x) * k,
    y: p.y + (q.y - p.y) * k,
  });
  return {
    stem: mix(a.stem, b.stem),
    along: mix(a.along, b.along),
    side: mix(a.side, b.side),
    light: a.light + (b.light - a.light) * k,
  };
}
/** Its tip in the floor. It curls narrower as it dries. */
function standing(
  { land }: Flown,
  lean: number,
  long: number,
  age: number,
): LeafPose {
  const up = { x: Math.sin(lean) * long, y: -Math.cos(lean) * long },
    wide = long * (0.3 - 0.11 * age);
  return {
    stem: { x: land.x + up.x, y: land.y + up.y },
    along: { x: -up.x, y: -up.y },
    side: { x: Math.cos(lean) * wide, y: Math.sin(lean) * wide - 1 },
    light: 0.75,
  };
}
/** Stuck in the floor by its tip: it trembles, dries, and crumbles. */
function stuck(fx: Fx, l: Flown, since: number, t: number, gone: number) {
  const age = smoothstep(GREEN, BROWN, t + 0.1 * hash(l.n)),
    crumble = smoothstep(OVER - 0.5 + 0.2 * hash(l.n + 1), OVER, t),
    shiver = 0.3 * Math.sin(since * 46) * Math.exp(-since * 7),
    lean = l.lean * (1 + 0.5 * age) + shiver,
    long = l.long * (1 - 0.75 * crumble),
    foot = l.land;
  fx.floorSolid
    .fillStyle(LEAF.ink, 0.3 * gone)
    .fillEllipse(foot.x + 5, foot.y + 1, 22 * (1 - crumble), 8, 10);
  drawLeaf(fx.stand(foot.y), standing(l, lean, long, age), gone, age);
  if (fx.lavish && crumble > 0.1 && crumble < 0.9)
    fx.trail(`leaf-dust${l.n}`, 0.16, () =>
      fx.burst({
        x: foot.x,
        y: foot.y,
        z: long * 0.5,
        count: 1,
        kind: "debris",
        color: [LEAF.brown, LEAF.dry],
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
