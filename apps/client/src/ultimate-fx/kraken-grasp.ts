import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import {
  TAU,
  ease,
  hash,
  shotOn,
  type FxKit,
  type G,
  type Shot,
} from "../fx-kits";
import { fillQuad } from "../graphics-list/band-shape";
import { clamp01 } from "../skins/fx-timing";
import { drawnMemory } from "./drawn-memory";
import { floorEdge, warnedAt } from "./floor-edge";
import { inkPool, inkSpan, type InkSpill } from "./ink-pool";
import { clearOfFighters } from "./fighter-spots";
import {
  ARM,
  armHigh,
  betweenPoses,
  krakenArm,
  type ArmPose,
} from "./kraken-arm";
import { coils } from "./kraken-coils";
import { comesIn, givesWay } from "./still-fade";

/**
 * Shadopus · Kraken Grasp: "Seizes the nearest enemy in front, then hurls
 * them." Ink floods the half circle it reaches; as it catches, great arms
 * shoot up all round the shore and close like a fist, one of them coils
 * round whoever is held, and when it throws they fling open and go under.
 *
 * What players must read is in `fx.essential`, at the ability's own range:
 * the floor it takes from, and its edge.
 */
const PALE = 0xe4d6ff;
const ARMS = 8;
/** Seconds of the grasp: up, shut, (held), open, under. */
const UP = 0.14,
  SHUT = 0.32,
  OPEN = 0.5,
  FLUNG = 0.64,
  UNDER = 1.02,
  /** When the ink starts to drain, and how far its shore draws in by the time
   * it has soaked away: pulled all the way in, it ends as a speck. */
  DRAINS = 0.88,
  DRAWS_IN = 0.3;

const spreadOf = (a: Ability) => Math.min(Math.PI, Math.acos(a.arc ?? 0));
/** How much ink an arm has round its root: its hole at its widest. */
const IN_INK = 24;
/** How far round the arms come up: the ink's tips are too thin for a hole. */
const ACROSS = 0.84;
/** Where the arms come up: out of the ink all across it, out by its shore. */
function roots(a: Ability, x: number, y: number, angle: number) {
  const half = spreadOf(a),
    ink = spillOf(a, x, y, angle, 1);
  return Array.from({ length: ARMS }, (_, i) => {
    const ang = angle + half * ACROSS * ((2 * i + 1) / ARMS - 1),
      // Towards its tips the ink lies further out.
      { from, to } = inkSpan(ink, ang) ?? { from: 0, to: a.range },
      edge = Math.min(IN_INK, (to - from) / 2),
      far = a.range * (0.7 + hash(i * 9) * 0.18),
      d = Math.min(Math.max(far, from + edge), to - edge);
    return { i, ang, d, x: x + Math.cos(ang) * d, y: y + Math.sin(ang) * d };
  });
}

/** How far in from its straight sides the dusk is at its full strength. */
export const DUSK_IN = 34;
/**
 * Dusk over the slice of floor it takes from. It comes in softly from the
 * straight sides, which run through the caster: a hard one looks like a cut
 * across its body. The round side is hard, under the edge drawn on it.
 */
export function duskOver(
  g: G,
  { x, y, r, angle, half }: Pick<InkSpill, "x" | "y" | "r" | "angle" | "half">,
  alpha: number,
) {
  const on = (way: number, d: number) =>
      [x + Math.cos(way) * d, y + Math.sin(way) * d] as const,
    // The same slice, its sides moved in: where they meet, and where they end.
    inner = half - Math.asin(DUSK_IN / r),
    tip = on(angle, DUSK_IN / Math.sin(half));
  g.fillStyle(ARM.ink, alpha)
    .beginPath()
    .moveTo(...tip)
    .arc(x, y, r, angle - inner, angle + inner)
    .closePath()
    .fillPath();
  for (const side of [-1, 1]) {
    // The plain style first: Phaser's Canvas renderer knows no other.
    g.fillStyle(ARM.ink, alpha / 2).fillGradientStyle(
      ARM.ink,
      ARM.ink,
      ARM.ink,
      ARM.ink,
      0,
      0,
      alpha,
      alpha,
    );
    fillQuad(
      g,
      x,
      y,
      ...tip,
      ...on(angle + side * inner, r),
      ...on(angle + side * half, r),
    );
  }
}

/** The floor it takes from: dusk over all of it, and its true edge. */
function reachEdge(
  fx: Fx,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  dusk: number,
  alpha: number,
) {
  const half = spreadOf(a),
    from = angle - half,
    to = angle + half,
    g = fx.floorSolid;
  fx.essential(() => {
    duskOver(g, { x, y, r: a.range, angle, half }, dusk * alpha);
    for (const [width, tone, share] of [
      [6.5, ARM.ink, 0.5],
      [3.5, color, 1],
    ]) {
      g.lineStyle(width, tone, share * alpha)
        .beginPath()
        .arc(x, y, a.range, from, to)
        .strokePath();
    }
  });
}

/** The ink it floods that floor with, `reach` of the way out. */
const spillOf = (
  a: Ability,
  x: number,
  y: number,
  angle: number,
  reach: number,
): InkSpill => ({ x, y, r: a.range, angle, half: spreadOf(a), reach, seed: 3 });

/** Ink parts round an arm where it breaks the surface. */
function surface(fx: Fx, x: number, y: number, w: number, alpha: number) {
  if (alpha <= 0 || w <= 0) return;
  fx.floorSolid
    .fillStyle(0x8f78e6, 0.8 * alpha)
    .fillEllipse(x, y + 1, w * 3.1, w * 1.5, 20);
  fx.floorSolid
    .fillStyle(ARM.ink, alpha)
    .fillEllipse(x, y + 2, w * 2.7, w * 1.2, 20);
}

/**
 * How open (0 to 1) an arm's hole is in ink that has run out to `now`: it
 * opens and closes with the ink round it, so none lies on the bare floor.
 */
function holeIn(now: InkSpill, root: { ang: number; d: number }) {
  const span = inkSpan(now, root.ang);
  if (!span) return 0;
  return clamp01(Math.min(root.d - span.from, span.to - root.d) / IN_INK);
}

type Root = ReturnType<typeof roots>[number];
/** How wide its hole is while an arm only feels about. */
const FEELS_IN = 15;
/** Charging: the tip of an arm, `up` 0 to 1 out of the ink, feels about. */
const feeling = (r: Root, up: number, time: number): ArmPose => ({
  x: r.x,
  y: r.y,
  toward: r.ang + Math.PI,
  long: 60,
  wide: 11,
  rise: Math.PI / 2,
  bend: 1.5 + 0.5 * Math.sin(time / 130 + r.i),
  sway: 9 * Math.sin(time / 170 + r.i * 2),
  sunk: 44 * (1 - up) + 12,
});
/** 0 to 1: from there it shoots up into the grasp, `t` seconds into it. */
const shoots = (t: number) => smoothstep(0, 0.1, t);
/** That tip and the water round it; `hole` 0 to 1 is how far it is in ink. */
function armTip(
  fx: Fx,
  r: Root,
  up: number,
  hole: number,
  time: number,
  color: number,
  alpha: number,
) {
  surface(fx, r.x, r.y, FEELS_IN * up * hole, 0.9 * alpha);
  standingArm(fx, r.y, feeling(r, up, time), color, alpha);
}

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
    time = fx.reduced ? 0 : now,
    begun = warnedAt(k);
  const shown = (0.55 + 0.45 * k) * begun;
  reachEdge(fx, a, x, y, angle, color, 0.2 + 0.2 * k, shown);
  const ink = spillOf(a, x, y, angle, ease(k));
  inkPool(fx, ink, 0.9 * begun);
  // The ink heaves where each arm is coming, and its tip feels about.
  for (const r of roots(a, x, y, angle)) {
    const up = smoothstep(0.35 + 0.3 * hash(r.i), 1, k);
    if (up <= 0) continue;
    armTip(fx, r, up, holeIn(ink, r), time, color, 1);
  }
  fx.glow(x, y - 30, 30 + k * 26, color, 0.3 + k * 0.35);
}

/** How near its caster it holds whoever it caught: clear of the arms as is. */
const HELD = 75;
/**
 * How far an arm keeps down (0 to 1) so as not to come over a fighter who
 * stands behind it: it would hide their face for as long as it is shut.
 */
export function keepsDown(
  root: { x: number; y: number },
  caster: { x: number; y: number },
  fighters: Iterable<{ x: number; y: number }>,
) {
  // It bends over toward the caster's side, about this far as seen.
  const over = Math.sign(caster.x - root.x) * 42;
  let down = 0;
  for (const f of fighters) {
    if (Math.hypot(f.x - caster.x, f.y - caster.y) < HELD) continue;
    const behind = root.y - f.y,
      aside = Math.abs(f.x - (root.x + over));
    down = Math.max(
      down,
      smoothstep(-6, 8, behind) *
        (1 - smoothstep(95, 130, behind)) *
        (1 - smoothstep(60, 90, aside)),
    );
  }
  return down;
}

/** One arm at `t` seconds into the grasp. */
export function gripping(
  r: Root,
  t: number,
  range: number,
  time: number,
  down: number,
): ArmPose {
  const late = 0.035 * hash(r.i * 5),
    up = ease(smoothstep(0, UP, t - late)),
    shut = smoothstep(UP * 0.8, SHUT, t - late),
    flung = ease(smoothstep(OPEN, FLUNG, t)),
    under = smoothstep(FLUNG, UNDER, t - late),
    // The near ones are shorter: they never reach over whoever is held.
    near = Math.max(0, Math.sin(r.ang)),
    size =
      (range / 200) *
      (0.88 + 0.24 * hash(r.i * 3)) *
      (1 - 0.36 * near) *
      (1 - 0.62 * down),
    // It rears back, comes over like a finger, and is thrown open again.
    fist = shut * (1 - flung);
  const grips: ArmPose = {
    x: r.x,
    y: r.y,
    toward: r.ang + Math.PI,
    long: 158 * size,
    wide: 17 * size * (1 + 0.5 * down),
    rise: Math.PI / 2 + 0.42 * (1 - fist) - 0.12 * fist,
    bend: -0.7 * (1 - fist) + 3.05 * fist,
    sway:
      5 * Math.sin(time / 60 + r.i) * fist +
      12 * Math.sin(time / 150 + r.i) * flung,
    // The tips that felt about in the wind-up are where they shoot from.
    sunk: 158 * size * (0.74 * (1 - up) + 1.02 * under),
  };
  return betweenPoses(feeling(r, 1, time), grips, shoots(t));
}

const cast: NonNullable<FxKit["cast"]>[string] = (
  scene,
  a,
  x0,
  y0,
  angle,
  color,
  shot,
  at,
) => {
  // From where the caster is drawn, not the server's older position.
  const fx = fxFor(scene),
    // A copy: `at` may hand out the one point its caster is moved by.
    begun = { x: x0, y: y0, ...at?.() },
    arms = roots(a, begun.x, begun.y, angle)
      .sort((p, q) => p.y - q.y)
      .map((root) => ({ ...root, down: 0 })),
    seconds = fx.reduced ? 0.68 : UNDER + 0.1,
    // Reduce motion: the arms stand shut, and the tips give way to them.
    goes = fx.reduced ? 0.24 : 0.14;
  fx.ultimate(color, 800, true);
  fx.shake(260, 0.008);
  for (const arm of arms) splash(fx, arm.x, arm.y, 4);
  let origin = begun;
  shot(seconds * 1000, (k) => {
    const t = k * seconds;
    // It walks with its caster, who carries the catch, until the throw.
    if (t < FLUNG) origin = at?.() ?? origin;
    const { x, y } = origin,
      time = fx.reduced ? 0 : fx.time,
      // The pool soaks into the floor once the arms are all but under.
      drain = fx.reduced ? 0 : smoothstep(DRAINS, UNDER + 0.1, t),
      ink = spillOf(a, x, y, angle, 1 - DRAWS_IN * drain),
      stay = fx.reduced
        ? 1 - smoothstep(seconds - goes, seconds, t)
        : 1 - drain,
      come = fx.reduced ? comesIn(t) : 1,
      tips = fx.reduced ? givesWay(t) : 0;
    // The dusk is the warning's and goes with the catch; its line stays longer.
    reachEdge(
      fx,
      a,
      x,
      y,
      angle,
      color,
      0.3 * (1 - smoothstep(0, 0.2, t)),
      1 - smoothstep(0.3, 0.55, t),
    );
    inkPool(fx, ink, stay);
    catching(fx, a, x, y, angle, color, t);
    for (const arm of arms) {
      const r = { ...arm, x: arm.x + x - begun.x, y: arm.y + y - begun.y };
      // Not once they open: whoever is thrown flies past them.
      if (t < OPEN) arm.down = keepsDown(r, origin, fx.fighters());
      const pose = fx.reduced
        ? { ...gripping(r, SHUT, a.range, 0, arm.down), sunk: 0 }
        : gripping(r, t, a.range, time, arm.down);
      const above = 1 - smoothstep(0.75, 0.97, pose.sunk / pose.long);
      const open = above * holeIn(ink, r);
      if (tips > 0) armTip(fx, r, 1, holeIn(ink, r), 0, color, tips);
      const hole = fx.reduced ? 1 : shoots(t),
        wide = FEELS_IN + (pose.wide * 0.9 - FEELS_IN) * hole;
      surface(fx, r.x, r.y, wide * open, stay * come);
      standingArm(fx, r.y, pose, color, fx.reduced ? stay * come : 1);
    }
  });
};

/** The catch runs out over the floor to its edge, once. */
function catching(
  fx: Fx,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  t: number,
) {
  const k = t / 0.3;
  if (k >= 1) return;
  const half = spreadOf(a),
    r = a.range * ease(k);
  for (const [width, tone, share] of [
    [13, color, 0.4],
    [5, PALE, 0.9],
  ])
    fx.floorSolid
      .lineStyle(width * (1 - k), tone, share * (1 - k))
      .beginPath()
      .arc(x, y, r, angle - half, angle + half)
      .strokePath();
}

function splash(fx: Fx, x: number, y: number, count: number) {
  fx.burst({
    x,
    y,
    z: 4,
    count,
    kind: "drop",
    color: [ARM.ink, ARM.belly, ARM.body],
    speed: [40, 150],
    up: [140, 320],
    life: [0.45, 0.8],
    size: [2, 4],
    grav: 1000,
  });
}

// ───────────── Whoever is held: one great arm coils round them ─────────────
export interface KrakenHold {
  /** The caster's id, and the two as they are drawn. */
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
  color: number;
}
/** Seconds for the arm that threw to whip over, and to be gone. */
const WHIPS = 0.18,
  THREW = 0.5;
/** Seconds its coils take to whip off whoever they held. */
const UNWINDS = 0.16;
/** How wide its hole is round its root. */
const ROOTED = 15;
/** Seconds the arm that held fades for, with Reduce motion. */
const LETS_GO = 0.18;
interface Holding {
  since: number;
  /** Where they were held: `to` is live, and by the end they are in the air. */
  at: { x: number; y: number };
  /** The arm that holds, as it was last drawn. */
  arm?: ArmPose;
}

/**
 * The arm that holds somebody at `to`, and its coils: `grip` 0 under the
 * floor to 1 round them; `shown` 0 to 1 as it fades. Returns the arm's pose.
 */
function holding(
  fx: Fx,
  h: KrakenHold,
  to: { x: number; y: number },
  grip: number,
  shown: number,
): ArmPose {
  surface(fx, to.x, to.y + 14, 22 * grip, shown);
  // The arm itself comes up behind them and bows over toward its master.
  const aside = to.x >= h.from.x ? 1 : -1,
    arm: ArmPose = {
      x: to.x + 24 * aside,
      y: to.y - 4,
      toward: aside > 0 ? Math.PI : 0,
      long: 118,
      wide: 14,
      rise: Math.PI / 2 + 0.35,
      bend: 2.5 + (fx.reduced ? 0 : 0.12 * Math.sin(fx.time / 70)),
      sway: 0,
      sunk: 110 * (1 - grip),
    };
  surface(fx, arm.x, arm.y, ROOTED * grip, shown);
  standingArm(fx, rootedAt(arm), arm, h.color, shown);
  wound(fx, to, grip, shown);
  return arm;
}

/** The arm that holds, thrown over the way its prey went, then under. */
const holds = drawnMemory(
  (h: KrakenHold) => h.id,
  (h, scene): Holding => ({ since: fxFor(scene).time, at: { ...h.to } }),
  (scene, h, { at, arm }) => {
    const fx = fxFor(scene);
    if (fx.reduced)
      return shotOn(scene)(LETS_GO * 1000, (k) => {
        holding(fx, h, at, 1, givesWay(k * LETS_GO));
      });
    if (!arm) return;
    const thrown: ArmPose = {
      ...arm,
      toward: Math.atan2(at.y - h.from.y, at.x - h.from.x),
      long: 150,
      wide: 16,
      rise: Math.PI / 2 - 0.4,
      bend: 0.6,
      sway: 0,
    };
    splash(fx, at.x, at.y, 6);
    shotOn(scene)(THREW * 1000, (k) => {
      const t = k * THREW,
        over = smoothstep(0, WHIPS, t),
        under = smoothstep(0.4, 1, k),
        pose = betweenPoses(arm, thrown, over);
      // The hole it held them over closes; its own stays until it is under.
      surface(fx, at.x, at.y + 14, 22 * (1 - over), 1);
      surface(fx, pose.x, pose.y, ROOTED * (1 - under), 1);
      pose.sunk += 150 * under;
      standingArm(fx, rootedAt(pose), pose, h.color, 1);
      // Open at once: whoever it held is already on their way.
      wound(fx, at, 1 - ease(Math.min(1, t / UNWINDS)));
    });
  },
);
/** It stands behind whoever it holds. */
const rootedAt = (arm: ArmPose) => arm.y - 18;
/** An arm up out of the floor, among the fighters at ground `y`. */
function standingArm(
  fx: Fx,
  y: number,
  pose: ArmPose,
  color: number,
  shown: number,
) {
  fx.hidesShots({ x: pose.x, y, half: pose.wide, high: armHigh(pose) });
  krakenArm(fx.stand(y), pose, color, shown, fx.lavish);
}
/** Its coils round somebody at `at`, behind them and before them. */
function wound(fx: Fx, at: { x: number; y: number }, grip: number, shown = 1) {
  coils(fx.stand(at.y - 18), at, "behind", grip, shown);
  coils(fx.stand(at.y + 38), at, "before", grip, shown);
}

/** Called each frame while Shadopus holds somebody. */
export function krakenHold(scene: Phaser.Scene, h: KrakenHold) {
  const fx = fxFor(scene),
    kept = holds.of(scene, h),
    age = fx.time - kept.since,
    still = fx.reduced,
    grip = still ? 1 : ease(Math.min(1, age / 130));
  kept.at = { ...h.to };
  kept.arm = holding(fx, h, h.to, grip, still ? comesIn(age / 1000) : 1);
  if (fx.lavish)
    fx.trail(`kraken-drip:${h.id}`, 0.09, () =>
      fx.burst({
        x: h.to.x + (Math.random() - 0.5) * 44,
        y: h.to.y + 16,
        z: 22,
        count: 1,
        kind: "drop",
        color: [ARM.ink, ARM.belly],
        speed: [5, 25],
        up: [0, 30],
        life: [0.3, 0.5],
        size: [1.6, 2.6],
        grav: 1100,
      }),
    );
}

// ───────────── They land ─────────────
function impact(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    r = a.explosion ?? 90;
  splash(fx, x, y, 22);
  fx.burst({
    x,
    y,
    z: 4,
    count: 10,
    kind: "debris",
    color: [0x6b5a78, 0x4a3b58],
    speed: [80, 220],
    up: [150, 320],
    life: [0.5, 0.8],
    size: [1.6, 3],
    grav: 1100,
    bounce: 0.35,
  });
  fx.shake(200, 0.007);
  const seconds = fx.reduced ? 0.5 : 0.95;
  shot(seconds * 1000, (k) => {
    const t = k * seconds,
      // Reduce motion: the pool lies there, and fades in.
      come = fx.reduced ? comesIn(t) : 1,
      out = fx.reduced ? 1 : ease(Math.min(1, t / 0.16)),
      stay = come * (1 - smoothstep(seconds * 0.62, seconds, t));
    inkPool(
      fx,
      { x, y, r, angle: 0, half: Math.PI, reach: out, seed: 7 },
      stay,
    );
    fx.essential(() =>
      floorEdge(
        fx,
        x,
        y,
        r,
        { width: 5, color, ink: ARM.ink },
        come * out * (1 - smoothstep(0.2, 0.5, t)),
      ),
    );
    if (t < 0.12) fx.glow(x, y - 8, 28, PALE, 0.7 * (1 - t / 0.12));
    if (!fx.reduced) crown(fx, x, y, r, t);
  });
}

/**
 * The ink stands up in a crown round the fall: tongues thrown outward, each
 * with a drop flung off its tip, that sink back into the pool. The drops fade
 * at their size, and the tongues before they are slivers.
 */
function crown(fx: Fx, x: number, y: number, r: number, t: number) {
  const up = Math.sin(Math.PI * smoothstep(0, 0.52, t));
  if (up <= 0.02) return;
  const n = fx.lavish ? 11 : 6,
    fighters = [...fx.fighters()],
    round = r * (0.42 + 0.3 * ease(Math.min(1, t / 0.4))),
    lobes = Array.from({ length: n }, (_, i) => {
      const ang = ((i + 0.3 * hash(i)) / n) * TAU;
      return {
        i,
        x: x + Math.cos(ang) * round,
        y: y + Math.sin(ang) * round,
        out: Math.cos(ang),
      };
    }).sort((p, q) => p.y - q.y);
  for (const p of lobes) {
    // Low where it would stand before somebody.
    const clear = 0.35 + 0.65 * clearOfFighters(fighters, p.x, p.y - 20);
    tongue(
      fx.stand(p.y),
      p,
      (26 + 24 * hash(p.i * 5)) * up * clear,
      (9 + 4 * hash(p.i * 7)) * Math.sqrt(up),
      p.out * 26 * up,
      // The drop leaves its tip as it stops rising.
      5 * up + 24 * smoothstep(0.1, 0.5, t),
      3 + 2 * hash(p.i * 11),
      { tongue: sinking(up, t), drop: 1 - smoothstep(0.3, 0.46, t) },
    );
  }
}
/** How solid the crown is: whole as it rises, faded by the time it is low. */
const sinking = (up: number, t: number) =>
  t < 0.26 ? 1 : smoothstep(0.15, 0.6, up);
/** A tongue of ink `h` high from `at`, bent by `lean`, its drop `off` its tip. */
function tongue(
  g: G,
  at: { x: number; y: number },
  h: number,
  w: number,
  lean: number,
  off: number,
  drop: number,
  shown: { tongue: number; drop: number },
) {
  const spine = Array.from({ length: 8 }, (_, j) => {
      const k = j / 7;
      return {
        x: at.x + lean * k * k,
        y: at.y - h * k,
        // Broad where it leaves the pool, drawn out to a point.
        half: w * (1 - k) ** 1.35,
      };
    }),
    shape = (grow: number) => [
      ...spine.map((p) => ({ x: p.x - p.half - grow, y: p.y })),
      { x: at.x + lean * 1.06, y: at.y - h - 3 - grow },
      ...spine.map((p) => ({ x: p.x + p.half + grow, y: p.y })).reverse(),
    ],
    tip = { x: at.x + lean * (1.1 + off / 60), y: at.y - h - 3 - off };
  for (const [tone, grow] of [
    [ARM.ink, 2.2],
    [ARM.belly, 0],
  ]) {
    // Its foot is round, as it swells out of the pool.
    g.fillStyle(tone, shown.tongue)
      .fillEllipse(at.x, at.y, (w + grow) * 2, (w + grow) * 0.8, 16)
      .fillPoints(shape(grow), true);
    if (shown.drop > 0)
      g.fillStyle(tone, shown.drop).fillEllipse(
        tip.x,
        tip.y,
        (drop + grow) * 2,
        (drop + grow) * 2.3,
        12,
      );
  }
  if (shown.drop > 0)
    g.fillStyle(ARM.back, shown.drop).fillEllipse(
      tip.x - drop * 0.3,
      tip.y - drop * 0.35,
      drop * 0.8,
      drop * 0.7,
      8,
    );
  g.lineStyle(2, ARM.body, 0.9 * shown.tongue).lineBetween(
    at.x - w * 0.42,
    at.y - h * 0.08,
    at.x - w * 0.12 + lean * 0.36,
    at.y - h * 0.6,
  );
}

export const KRAKEN_GRASP = { windup, cast, impact };
