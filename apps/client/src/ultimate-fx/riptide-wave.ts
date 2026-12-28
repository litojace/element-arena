import { WET_PATCH } from "../floor-marks/looks/water";
import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { fadeInOut, smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import { ease, hash, lifeOf, shotOn, type FxKit, type G } from "../fx-kits";
import { WATER, crown } from "../fx-bits/water";
import { SmoothLine } from "../graphics-list/smooth-line";
import { behindWave, breakingWave } from "./breaking-wave";
import { drawnMemory } from "./drawn-memory";
import { foamLace, type Lace } from "./foam-lace";
import { fillLane, laneAt, laneInView, onLane, type Lane } from "./lane";
import { SQ } from "./solids";
import { comesIn } from "./still-fade";
import { wetAt, wetHalf, wetSheet, wetSides } from "./wet-sheet";

/**
 * Tidefin · Riptide Wave: "Two walls of water roll across the court." The
 * sea draws back to Tidefin, a wall rears up out of the floor, throws its lip
 * over and goes; whoever it takes rides in the foam at its foot. A thin sheet
 * laced with foam drains away behind it.
 *
 * What players must read is in `fx.essential`: the lane, as wide as the
 * server's, and the line the water has reached.
 */
const HIGH = 82,
  /** The swell under Tidefin as it lets go. */
  SWELL = 16.4;
/** Seconds: a wall no swell went before (the second) fades in as it comes up
 * as high as one, and its foam and its lane come with it. */
const RISES = 0.1;
/** How far down the lane is marked: as it is let go, then ahead of the wall. */
const MARKED = 520,
  AHEAD = 360,
  /** Where it is marked no further, its mark thins out over this. */
  THINS = 90;
/** Seconds: up out of the floor, then its lip comes over. */
const REAR = 0.2,
  OVER = 0.34;
/** How long the floor stays wet behind it: dry when the second wave comes. */
export const WET = 0.65;
/**
 * The server strikes from this far behind the front up to the front itself:
 * a surge of white water on the floor, with whoever it carries in it. The
 * wall stands behind it, so it never hides them.
 */
const SURGE = 60;
/** The water's own depth: the sheet starts behind it. */
export const DEEP = SURGE + 74;

const laneOf = (z: Zone) => laneAt(z.x, z.y, z.angle ?? 0, z.radius);

/**
 * The lane from `from` to `to`, marked; where it runs on past that (to `end`),
 * the mark thins out: cut off square it looked like the end of the lane.
 */
function laneAhead(
  fx: Fx,
  l: Lane,
  from: number,
  to: number,
  end: number,
  color: number,
  fill: number,
  edge: number,
) {
  laneMark(fx, l, from, Math.min(end, to), color, fill, edge);
  const steps = fx.lavish ? 6 : 3,
    long = THINS / steps;
  for (let i = 0; i < steps; i++) {
    const left = 1 - (i + 1) / (steps + 1),
      at = to + i * long;
    laneMark(
      fx,
      l,
      Math.max(from, at),
      Math.min(end, at + long),
      color,
      fill * left,
      edge * left,
    );
  }
}

/** The lane from `from` to `to` along it, filled, with its two true edges. */
function laneMark(
  fx: Fx,
  l: Lane,
  from: number,
  to: number,
  color: number,
  fill: number,
  edge: number,
) {
  if (to - from < 2) return;
  fillLane(fx.floorSolid.fillStyle(color, fill), l, from, to);
  const a = onLane(l, from, -l.half),
    b = onLane(l, to, -l.half),
    c = onLane(l, to, l.half),
    d = onLane(l, from, l.half);
  for (const [width, tone, share] of [
    [5.5, WATER.ink, 0.45],
    [2.6, mixColour(color, WATER.white, 0.35), 1],
  ])
    fx.floorSolid
      .lineStyle(width, tone, share * edge)
      .lineBetween(a.x, a.y, b.x, b.y)
      .lineBetween(d.x, d.y, c.x, c.y);
}

const ripple = new SmoothLine();
/** A foam edge of water on the floor, right across the lane. */
function tideLine(
  fx: Fx,
  l: Lane,
  along: number,
  bow: number,
  time: number,
  alpha: number,
) {
  const n = 22,
    g = fx.floorSolid;
  ripple.begin();
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * 2 - 1,
      p = onLane(
        l,
        along + bow * (1 - s * s) + 3.5 * Math.sin(i * 1.9 + time * 6),
        s * l.half,
      );
    ripple.add(p.x, p.y);
  }
  ripple.fill(g.fillStyle(WATER.deep, 0.4 * alpha), 8);
  ripple.fill(g.fillStyle(WATER.foam, 0.95 * alpha), 4.5);
}

/** Foam arrowheads down the lane: the way the wall will go. */
function arrows(fx: Fx, l: Lane, long: number, now: number, shown: number) {
  const run = fx.reduced ? 0 : now / 700;
  for (let i = 0; i < 4; i++) {
    const t = ((run + i / 4) % 1) * long,
      tip = onLane(l, t, 0),
      show = shown * fadeInOut(t / long, 0.15, 0.7);
    for (const side of [-1, 1]) {
      const end = onLane(l, t - 24, side * l.half * 0.5);
      fx.floorSolid
        .lineStyle(4, WATER.foam, show)
        .lineBetween(end.x, end.y, tip.x, tip.y);
    }
  }
}

/** Rolling away from the camera it stays low: it stands between the camera
 * and whoever it carries. */
const lowered = (l: Lane) => 1 - 0.62 * Math.max(0, -Math.sin(l.angle));

/** Where each scene's last swell was, and when (the engine's time, ms). */
const swells = new WeakMap<
  Phaser.Scene,
  { x: number; y: number; at: number }
>();
/** Longer than a wall takes to follow its swell (ms), a slow network too. */
const FOLLOWS = 400,
  SAME_SPOT = 6;
/** Whether the wall that starts here is the swell just drawn, let go. */
function swelled(scene: Phaser.Scene, z: Zone) {
  const last = swells.get(scene);
  return (
    !!last &&
    fxFor(scene).time - last.at < FOLLOWS &&
    Math.hypot(last.x - z.x, last.y - z.y) < SAME_SPOT
  );
}

/** The swell under Tidefin, `up` of it out of the floor. */
const swellUp = (
  fx: Fx,
  l: Lane,
  color: number,
  up: number,
  time: number,
  alpha: number,
) =>
  breakingWave(
    fx,
    l,
    { front: 0, high: SWELL * up * lowered(l), curl: 0, time, seed: 1 },
    color,
    alpha,
  );

function windup(
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  _ax: number,
  _ay: number,
  color: number,
  k: number,
  now: number,
) {
  const fx = fxFor(g.scene),
    l = laneAt(x, y, angle, a.radius),
    long = Math.min(a.range, MARKED) * (0.4 + k * 0.6),
    time = now / 1000;
  fx.essential(() => {
    laneAhead(fx, l, 0, long, a.range, color, 0.1 + k * 0.12, 0.4 + 0.6 * k);
    arrows(fx, l, long, now, 0.3 + k * 0.5);
  });
  swells.set(g.scene, { x, y, at: fx.time });
  // The sea draws back under Tidefin, and swells there.
  const back = 230 * (1 - ease(k)) + 16;
  // From under the swell, whose foot bows back at its two ends.
  laneMark(fx, l, -16, back, mixColour(color, WATER.deep, 0.4), 0.3 * k, 0);
  tideLine(fx, l, back, 14, time, 0.4 + 0.6 * k);
  swellUp(fx, l, color, smoothstep(0.35, 1, k), time, 1);
  fx.glow(x, y - 12, 22 + k * 20, color, 0.3 + k * 0.3);
}

/** Each fleck of the surge: how far behind its edge, how far aside, how big. */
const FLECKS = Array.from({ length: 96 }, (_, i) => ({
  deep: hash(i * 4.1) ** 1.7,
  aside: hash(i * 2.9),
  big: 0.75 + 0.5 * hash(i * 1.7),
}));

/** White water rushing ahead of the wall: all of the band that strikes. */
function surge(
  fx: Fx,
  l: Lane,
  z: Zone,
  front: number,
  time: number,
  boils: number,
) {
  const back = Math.max(0, front - SURGE - 10);
  if (front - back < 4) return;
  const g = fx.floorSolid,
    n = fx.lavish ? FLECKS.length : 40,
    // Fewer of them are bigger, so that they still fill it.
    size = (FLECKS.length / n) ** 0.4;
  g.fillStyle(mixColour(z.color, WATER.deep, 0.15), 0.75 * boils);
  fillLane(g, l, back, front);
  // Foam: packed along its edge, broken into flecks further back.
  for (let i = 0; i < n; i++) {
    const { deep, aside, big } = FLECKS[i],
      sway = 4 * Math.sin(time * 9 + i * 2.2),
      along = Math.max(back, front - 5 - deep * (SURGE - 8) + sway * deep),
      across = (((i + aside) / n) * 2 - 1) * (l.half - 5),
      r = (9 - 6 * deep) * big * size * boils;
    g.fillStyle(
      i % 4 ? WATER.foam : WATER.white,
      0.95 - 0.35 * deep,
    ).fillEllipse(
      l.x + l.dx * along - l.dy * across,
      l.y + l.dy * along + l.dx * across,
      r * 2.2,
      r * 1.5,
      10,
    );
  }
}

/**
 * The floor it has crossed: a thin sheet of water with foam lace lying where
 * the wall left it, draining. `front` runs on past the lane's end while it
 * dries.
 */
function wake(fx: Fx, l: Lane, z: Zone, front: number) {
  const g = fx.floorSolid,
    speed = z.ability.speed,
    step = 46,
    sheet = mixColour(z.color, WATER.deep, 0.35),
    end = Math.min(front - DEEP, z.ability.range),
    // Wet floor older than this has dried.
    from = Math.max(0, front - DEEP - speed * WET),
    dry = (d: number) => (front - DEEP - d) / (speed * WET);
  if (end <= from) return;
  wetSheet(fx, l, sheet, from, end, dry);
  for (let i = Math.floor(from / step); i * step < end; i++) {
    const d0 = Math.max(from, i * step),
      d1 = Math.min(end, (i + 1) * step),
      age = dry((d0 + d1) / 2),
      wet = wetAt(age);
    if (wet <= 0.02 || !laneInView(fx.scene, l, d0, d1)) continue;
    const half = wetHalf(l, age, hash(i * 1.3 + z.id)),
      // Its sides run on from one step to the next.
      side = (d: number, n: number) => wetHalf(l, dry(d), hash(n * 1.3 + z.id));
    wetSides(g, l, sheet, d0, d1, [side(d0, i), side(d1, i + 1)], dry);
    if (fx.reduced) continue;
    const lace: Lace = fx.lavish
      ? { cells: 5, step, width: 3 * (1 - 0.6 * age), seed: z.id }
      : { cells: 3, step, width: 2.2, seed: z.id };
    foamLace(g, lace, l, i, fx.lavish ? half : l.half * 0.92, 0.7 * wet);
  }
}

const waves = drawnMemory(
  (z: Zone) => `${z.owner}:${z.id}`,
  (z, scene) => {
    const swell = swelled(scene, z);
    rearUp(fxFor(scene), laneOf(z), z.color);
    return { since: fxFor(scene).time, swell };
  },
  (scene, z) => {
    const fx = fxFor(scene),
      l = laneOf(z),
      { range, speed } = z.ability,
      // The last floor it left, a wall's depth behind its front, dries too.
      dries = WET + DEEP / speed;
    shotOn(scene)(dries * 1000, (k) =>
      wake(fx, l, z, range + speed * dries * k),
    );
  },
);

function zone(g: G, z: Zone, progress: number, now: number) {
  const scene = g.scene,
    fx = fxFor(scene),
    kept = waves.of(scene, z),
    a = z.ability,
    l = laneOf(z),
    life = a.range / Math.max(1, a.speed),
    t = lifeOf(z, progress) * life,
    front = Math.min(a.range, a.speed * t),
    time = now / 1000,
    // By how long it has been seen here: the network can bring it late.
    seen = (fx.time - kept.since) / 1000,
    boils = smoothstep(-RISES / 6, RISES, seen),
    risen = kept.swell ? 1 : boils,
    // Reduce motion: the wall stands at its full height, and fades in.
    grown = fx.reduced ? 1 : risen,
    shown = fx.reduced ? comesIn(seen) : ease(risen),
    rear = fx.reduced ? 1 : smoothstep(0, REAR, t),
    swell = fx.reduced
      ? 0
      : 0.18 * Math.sin(Math.PI * smoothstep(0.05, OVER, t));
  wake(fx, l, z, front);
  fx.essential(() => {
    // The lane still ahead of it (it crosses the whole court): jump it.
    const before = kept.swell ? 1 - smoothstep(0, 0.25, seen) : 0,
      ahead = AHEAD + (MARKED - AHEAD) * before;
    laneAhead(
      fx,
      l,
      front,
      front + ahead,
      a.range,
      z.color,
      0.13 * risen,
      0.9 * risen,
    );
    if (before > 0) arrows(fx, l, MARKED, now, 0.8 * before);
    tideLine(fx, l, front, 0, time, risen);
  });
  const high = (SWELL * grown + HIGH * (0.8 * rear + swell)) * lowered(l),
    // Where the wall stands: it drops back behind the surge as it rears.
    wall = front - SURGE * rear;
  // It crosses the whole court: rolled off the screen, it is only its lane.
  if (!laneInView(scene, l, wall - DEEP, front + high, high * 2)) return;
  if (!fx.reduced) surge(fx, l, z, front, time, boils);
  shade(fx, l, wall, high, Math.min(risen, shown));
  // The swell goes as fast as the wall comes: kept longer, its slices stand
  // in front of the wall's and show as dark wedges in it.
  if (fx.reduced && kept.swell) swellUp(fx, l, z.color, 1, time, 1 - shown);
  breakingWave(
    fx,
    l,
    {
      front: wall,
      high,
      curl: fx.reduced ? 1 : smoothstep(REAR * 0.7, OVER, t),
      time,
      seed: z.id % 7,
    },
    z.color,
    shown,
  );
  if (!fx.reduced) foot(fx, l, z, wall, high, boils);
}

/** Its shadow on the floor in front: it leans over, and light is above. */
function shade(fx: Fx, l: Lane, front: number, high: number, shown: number) {
  const g = fx.floorSolid,
    near = front + high * 0.22,
    side = l.half * 0.96;
  fillLane(
    g.fillStyle(WATER.ink, 0.33 * shown),
    l,
    front - 20,
    near,
    l.half,
    side,
  );
  fillLane(
    g.fillStyle(WATER.ink, 0.16 * shown),
    l,
    near,
    front + high * 0.42,
    side,
  );
}

/** Foam boiling at the foot of the wall just drawn, and spray torn off the lip. */
function foot(
  fx: Fx,
  l: Lane,
  z: Zone,
  front: number,
  high: number,
  boils: number,
) {
  const g = fx.floorSolid,
    n = fx.lavish ? 24 : 12,
    puffs = Array.from({ length: n + 1 }, (_, i) => {
      const beat = 0.5 + 0.5 * Math.sin(front / 23 + i * 2.1);
      return {
        ...onLane(
          l,
          front - 9 + 9 * beat * hash(i * 1.7),
          ((i / n) * 2 - 1) * l.half,
        ),
        r: (8 + 7 * hash(i * 3.3) + 2 * beat) * (24 / n) ** 0.5 * boils,
      };
      // Rolling across the screen, the wall stands before most of it.
    }).filter((p) => !behindWave(p.x, p.y + 1.5, p.r * 1.1, p.r * 0.8 + 1.5));
  // One bank of foam: its shade first, then its white tops.
  for (const [tone, drop, share] of [
    [mixColour(z.color, WATER.deep, 0.45), 3, 1],
    [mixColour(z.color, WATER.foam, 0.65), 0, 0.94],
    [WATER.white, -2, 0.62],
  ])
    for (const p of puffs)
      g.fillStyle(tone, 1).fillEllipse(
        p.x,
        p.y + drop,
        p.r * 2.2 * share,
        p.r * 1.6 * share,
        14,
      );
  fx.trail(`rw${z.id}`, 0.03, () => {
    const at = onLane(l, front, (Math.random() * 2 - 1) * l.half);
    fx.burst({
      x: at.x,
      y: at.y,
      z: high * (0.5 + 0.4 * Math.random()),
      count: 2,
      kind: "drop",
      color: [WATER.foam, z.color],
      angle: l.angle,
      spread: 0.7,
      speed: [160, 420],
      up: [60, 210],
      life: [0.35, 0.55],
      size: [1.6, 2.8],
      grav: 1100,
    });
  });
}

/** Water thrown up along the line it breaks out of. */
function rearUp(fx: Fx, l: Lane, color: number) {
  const n = fx.lavish ? 9 : 4;
  for (let i = 0; i < n; i++) {
    const p = onLane(l, -10, (((i + 0.5) / n) * 2 - 1) * l.half);
    fx.burst({
      x: p.x,
      y: p.y,
      z: 30,
      count: 4,
      kind: "drop",
      color: [WATER.foam, WATER.white, color],
      speed: [20, 120],
      up: [260, 480],
      life: [0.45, 0.75],
      size: [1.6, 3],
      grav: 1200,
    });
  }
}

const cast: NonNullable<FxKit["cast"]>[string] = (
  scene,
  _a,
  x,
  y,
  _angle,
  color,
  shot,
) => {
  const fx = fxFor(scene);
  fx.ultimate(color);
  fx.shake(240, 0.005);
  shot(fx.reduced ? 160 : 460, (k) => {
    fx.glow(x, y - 20, 34, WATER.foam, 0.4 * (1 - k) ** 2);
    if (fx.reduced) return;
    // The floor rings like a pool where the sea came from.
    for (let i = 0; i < 3; i++) {
      const kk = Math.min(1, Math.max(0, k * 1.4 - i * 0.18));
      if (kk <= 0 || kk >= 1) continue;
      const r = 26 + kk * 110;
      fx.floorSolid
        .lineStyle(6 * (1 - kk), WATER.deep, 0.4 * (1 - kk))
        .strokeEllipse(x, y + 11, r * 2, r * 2 * SQ)
        .lineStyle(3.5 * (1 - kk), WATER.foam, 0.9 * (1 - kk))
        .strokeEllipse(x, y + 8, r * 2, r * 2 * SQ);
    }
  });
};

/** Carried into a wall: the water bursts up it round them. */
const impact: NonNullable<FxKit["impact"]>[string] = (
  scene,
  _a,
  x,
  y,
  color,
  shot,
) => {
  const fx = fxFor(scene);
  fx.burst({
    x,
    y: y + 10,
    z: 16,
    count: 22,
    kind: "drop",
    color: [color, WATER.foam],
    speed: [120, 360],
    up: [160, 380],
    life: [0.45, 0.8],
    size: [1.6, 3],
    grav: 1100,
  });
  fx.mark({ look: WET_PATCH, x, y: y + 10, r: 60 });
  fx.shake(160, 0.005);
  shot(fx.reduced ? 200 : 480, (k) => {
    const up = Math.sin(Math.PI * Math.min(1, 0.16 + k * 0.9)),
      fade = 1 - smoothstep(0.7, 1, k);
    // Tall behind them, low in front: they are never covered.
    crown(fx.stand(y - 17), x, y + 12, 34 + 26 * k, 92 * up, color, fade);
    crown(fx.stand(y + 34), x, y + 32, 30 + 24 * k, 20 * up, color, fade);
  });
};

export const RIPTIDE_WAVE = { windup, cast, zone, impact };
