import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { BandShape } from "../graphics-list/band-shape";
import { SmoothLine } from "../graphics-list/smooth-line";
import { smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import {
  TAU,
  ease,
  hash,
  lifeOf,
  skyOver,
  type FxKit,
  type G,
  type Shot,
} from "../fx-kits";
import { floorEdge, struckEdge } from "./floor-edge";
import { SQ, landingOf, onRing, type Pt } from "./solids";
import { mothBody, mothWings, type WingLook } from "./moth-wings";
import { comesIn } from "./still-fade";

/**
 * Lumoth · Radiant Flare: "A flare at your aim draws nearby enemies in for 2
 * seconds, then bursts and stuns." The flare is a moth-lantern: a paper
 * lantern with a moth's wings, hung in the air over the spot. Bands of light
 * curl in to it over the floor, small moths fly to it, and when it bursts it
 * opens its wings over exactly the floor it hits.
 *
 * What players must read is in `fx.essential` and at the server's sizes: the
 * floor it pulls from (`radius`), the floor it bursts over (`explosion`),
 * and how soon (the wing-scales closing on that edge).
 */
const SUN = 0xfff3b0,
  WHITE = 0xffffff,
  INK = 0x3a2208,
  GOLD = 0xffc23d;
const PAPER = { deep: 0xd9711c, mid: 0xffa93a, lit: 0xffd873, core: 0xfff6cf };
const WOOD = { base: 0x7a3f1d, lit: 0xc9823f };
/** How high the lantern's middle hangs: over a name and health bar, lower
 * only where the screen ends. */
const HANG = 158,
  HANG_LOW = 118;
const hangAt = (scene: Phaser.Scene, y: number) =>
  skyOver(scene, y, HANG, HANG_LOW);

const wingLook = (color: number): WingLook => ({
  ink: INK,
  wing: color,
  light: WHITE,
  gold: GOLD,
});

const line = new SmoothLine();
/** The outer edge, where the pull begins: short dashes turning inward. */
function pullEdge(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  color: number,
  turn: number,
  alpha: number,
) {
  const n = 20;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + turn,
      p = (k: number, d: number) => ({
        x: x + Math.cos(a + k) * r * d,
        y: y + Math.sin(a + k) * r * d * SQ,
      });
    line.through(
      [0, 0.25, 0.5, 0.75, 1].map((q) => p(0.19 * q, 1 - 0.04 * q * q)),
    );
    line.fill(fx.floorSolid.fillStyle(INK, 0.35 * alpha), 6);
    line.fill(fx.floorSolid.fillStyle(color, alpha), 3.2);
  }
}

const LIGHT_STEPS = 12;
const wide = new BandShape(),
  bright = new BandShape();
/** Ribbons of light on the floor, curling in to the middle, thin to broad. */
function lightBands(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  color: number,
  turn: number,
  alpha: number,
) {
  const arms = fx.lavish ? 5 : 3,
    g = fx.floorSolid;
  for (let arm = 0; arm < arms; arm++) {
    wide.begin();
    bright.begin();
    for (let i = 0; i <= LIGHT_STEPS; i++) {
      const k = i / LIGHT_STEPS,
        d = r * (0.97 - 0.82 * k),
        mid = (arm / arms) * TAU + turn + k * 1.9,
        // It ends in points: sin's own is a hair under 0, which has no power.
        aside = 0.15 * Math.max(0, Math.sin(k * Math.PI)) ** 0.8,
        near = onRing(x, y, d, mid + aside),
        far = onRing(x, y, d, mid - aside),
        lit = onRing(x, y, d, mid + 0.35 * aside);
      wide.add(near.x, near.y, far.x, far.y);
      bright.add(near.x, near.y, lit.x, lit.y);
    }
    g.fillStyle(color, 0.3 * alpha);
    wide.fill(g);
    g.fillStyle(SUN, 0.5 * alpha);
    bright.fill(g);
  }
}

/**
 * A small moth flying in along a curl, its shadow on the floor under it. On
 * the layer under the fighters: it passes behind a face, never over one.
 */
function smallMoth(
  fx: Fx,
  x: number,
  y: number,
  high: number,
  beat: number,
  look: WingLook,
  alpha: number,
) {
  fx.floorSolid.fillStyle(INK, 0.28 * alpha).fillEllipse(x, y, 13, 6);
  const top = y - high;
  mothWings(
    fx.floorSolid,
    x,
    top,
    9.5,
    0.35 + 0.65 * Math.abs(beat),
    look,
    alpha,
  );
  fx.floorSolid.fillStyle(INK, alpha).fillEllipse(x, top, 3.4, 9);
}

/**
 * The lantern at (x, y): ribbed paper lit from inside, dark wood caps, a
 * tassel and feelers, a moth's wings behind it. `size` 1 is 44 px across.
 * The wings and feelers are as strong as `wings`, the rest as `alpha`.
 */
function lantern(
  fx: Fx,
  x: number,
  y: number,
  size: number,
  open: number,
  light: number,
  look: WingLook,
  alpha: number,
  wings = alpha,
) {
  const g = fx.solid,
    w = 22 * size,
    h = 25 * size;
  mothWings(g, x, y - 2 * size, 58 * size, open, look, wings);
  // Feelers, feathered and curling out over the cap.
  for (const side of [-1, 1]) {
    const curl = [0, 0.35, 0.7, 1].map((k) => ({
      x: x + side * (3 + 17 * k) * size,
      y: y - h - (1 + 23 * Math.sin(k * 2.2)) * size,
    }));
    g.lineStyle(3.6 * size, INK, wings).strokePoints(curl);
    g.lineStyle(1.5 * size, GOLD, wings).strokePoints(curl);
    g.fillStyle(GOLD, wings).fillCircle(curl[3].x, curl[3].y, 2.6 * size);
  }
  // The tassel under it.
  g.lineStyle(3 * size, INK, alpha).lineBetween(x, y + h, x, y + h + 8 * size);
  g.fillStyle(INK, alpha).fillTriangle(
    x - 6 * size,
    y + h + 21 * size,
    x + 6 * size,
    y + h + 21 * size,
    x,
    y + h + 5 * size,
  );
  g.fillStyle(PAPER.deep, alpha).fillTriangle(
    x - 3.8 * size,
    y + h + 19 * size,
    x + 3.8 * size,
    y + h + 19 * size,
    x,
    y + h + 7 * size,
  );
  // The paper: brighter toward its middle, in shade at its sides and foot.
  g.fillStyle(INK, alpha).fillEllipse(x, y, 2 * w + 6, 2 * h + 6);
  g.fillStyle(PAPER.deep, alpha).fillEllipse(x, y, 2 * w, 2 * h);
  g.fillStyle(PAPER.mid, alpha).fillEllipse(x, y - 1, 1.72 * w, 1.84 * h);
  g.fillStyle(PAPER.lit, alpha).fillEllipse(
    x,
    y,
    (1 + 0.4 * light) * w,
    (1.2 + 0.4 * light) * h,
  );
  g.fillStyle(PAPER.core, alpha).fillEllipse(
    x,
    y + 2 * size,
    (0.45 + 0.55 * light) * w,
    (0.6 + 0.6 * light) * h,
  );
  // Its ribs, bowed round it.
  for (const k of [-0.55, 0, 0.55]) {
    const ry = y + k * h,
      half = w * Math.sqrt(1 - k * k);
    g.lineStyle(1.7 * size, PAPER.deep, 0.75 * alpha).strokePoints(
      [-1, -0.6, 0, 0.6, 1].map((u) => ({
        x: x + u * half,
        y: ry + 3.4 * size * (1 - u * u),
      })),
    );
  }
  // Wood caps, lit along their tops.
  for (const [cy, cw] of [
    [y - h + 1, 13],
    [y + h - 1, 11],
  ]) {
    g.fillStyle(INK, alpha).fillEllipse(x, cy, (cw * 2 + 5) * size, 12 * size);
    g.fillStyle(WOOD.base, alpha).fillEllipse(x, cy, cw * 2 * size, 8 * size);
    g.fillStyle(WOOD.lit, alpha).fillEllipse(
      x - 2 * size,
      cy - 1.6 * size,
      cw * 1.3 * size,
      3 * size,
    );
  }
}

/** How lit the floor it will pull from is, fully wound up. */
const WOUND = 0.18;
/** The light Lumoth gathers, `k` 0 to 1; `left` 1 to 0 once it is let go. */
const gathered = (fx: Fx, { x, y }: Pt, k: number, left: number) =>
  fx.glow(x, y - 30, 20 + k * 26, SUN, (0.3 + k * 0.4) * left);
/** Charging: where it will hang, and all the floor it will pull from. */
function windup(
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  aimX: number,
  aimY: number,
  color: number,
  k: number,
  now: number,
) {
  const fx = fxFor(g.scene),
    spot = landingOf(a, x, y, angle, aimX, aimY),
    look = wingLook(color);
  gathered(fx, { x, y }, k, 1);
  fx.floorSolid
    .fillStyle(color, 0.08 + k * (WOUND - 0.08))
    .fillEllipse(spot.x, spot.y, a.radius * 2, a.radius * 2 * SQ);
  pullEdge(fx, spot.x, spot.y, a.radius, color, now / 1400, 0.4 + 0.5 * k);
  // The lantern gathers over it, its wings still shut.
  lantern(
    fx,
    spot.x,
    hangAt(g.scene, spot.y),
    0.35 + 0.45 * ease(k),
    0.14 + 0.12 * k,
    0.1,
    look,
    Math.min(1, k * 2.5),
  );
}

/** Let go: Lumoth's own wings open in light behind it. */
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
  fx.ultimate(SUN);
  const still = fx.reduced,
    lasts = still ? 320 : 420;
  shot(lasts, (k) => {
    const p = at?.() ?? { x, y };
    gathered(fx, p, 1, 1 - smoothstep(0, 0.4, k));
    mothWings(
      fx.floorSolid,
      p.x,
      p.y - 22,
      46 + 22 * (still ? 1 : ease(k)),
      still ? 1 : ease(Math.min(1, k * 2.2)),
      wingLook(color),
      0.9 *
        (still
          ? comesIn((k * lasts) / 1000) * (1 - smoothstep(0.4, 1, k))
          : smoothstep(-0.02, 0.14, k) * (1 - k)),
    );
  });
  fx.burst({
    x,
    y: y - 30,
    z: 30,
    count: 10,
    kind: "mote",
    color: [SUN, color],
    speed: [40, 120],
    up: [60, 140],
    life: [0.5, 0.9],
    size: [1.2, 2.2],
    drag: 1.5,
  });
};

/**
 * How far a flare's burst reaches. A snapshot names a zone's ability by id,
 * so its burst comes at the usual size; the zone's own radius is the real
 * one, and a Kindled flare draws in and bursts wider by the same share.
 */
const burstOf = (z: Zone) =>
  ((z.ability.explosion ?? 160) * z.radius) / z.ability.radius;
/** A flare hanging in the air, as it was last drawn. */
interface Hung {
  id: number;
  x: number;
  y: number;
  /** The floor it pulls from, and the floor it will burst over. */
  radius: number;
  burst: number;
  color: number;
  /** 0 to 1 of its time, and the clock it moves by (ms). */
  k: number;
  tick: number;
  /** When it was first seen here (the engine's time, ms). */
  since: number;
}
/** What hangs in each scene: a burst's event says neither its size nor what
 * hung there. */
const hanging = new WeakMap<Phaser.Scene, Hung[]>();
/** The zone's place is rounded on its way here, and the event's apart. */
const SAME_SPOT = 6;
const hungAt = (scene: Phaser.Scene, x: number, y: number) =>
  hanging.get(scene)?.find((f) => Math.hypot(f.x - x, f.y - y) <= SAME_SPOT);
/** The flare of this zone as it hangs now, kept for its burst. */
function hang(scene: Phaser.Scene, z: Zone, k: number, now: number): Hung {
  const fx = fxFor(scene),
    before = hungAt(scene, z.x, z.y),
    hung = {
      id: z.id,
      x: z.x,
      y: z.y,
      radius: z.radius,
      burst: burstOf(z),
      color: z.color,
      k,
      tick: fx.reduced ? 0 : now,
      since: before?.id === z.id ? before.since : fx.time,
    },
    others = (hanging.get(scene) ?? []).filter((f) => f !== before);
  hanging.set(scene, [...others, hung].slice(-8));
  return hung;
}

/** The lure: the lantern hangs, fills with light and opens its wings. */
function lure(g: G, z: Zone, progress: number, now: number) {
  const fx = fxFor(g.scene),
    hung = hang(g.scene, z, lifeOf(z, progress), now),
    seen = (fx.time - hung.since) / 1000,
    come = smoothstep(-0.02, COMES, seen);
  // Where it will burst is told at once; where it pulls from never goes.
  lureFloor(fx, hung, come, smoothstep(-0.05, TOLD, seen), 1);
  hungLantern(fx, hung, come, 1);
}
/** Seconds: what the wind-up didn't show comes with a fade, and all of it
 * goes with one as the wings of the burst open. */
const COMES = 0.2,
  TOLD = 0.1,
  GOES = 0.16;
/** Seconds: its light fills the lantern, and it is gone under that light. */
const FILLS = { from: 0.02, by: 0.06, goes: 0.09, over: 0.15 },
  /** As wide as its paper, and no wider: nobody is hidden by it. */
  FULL = 28;
/** Seconds until the wings of the burst reach whoever it hits. */
const OPENS = 0.07;

/**
 * The floor it pulls from (its edge `pulls` strong, 0 to 1) and the floor it
 * will hit (`told`), with the light that curls in over them (`shown`).
 */
function lureFloor(
  fx: Fx,
  hung: Hung,
  shown: number,
  told: number,
  pulls: number,
) {
  const { x, y, burst, radius, color, k, tick } = hung;
  fx.essential(() => {
    // What the wind-up lit makes way for the light.
    fx.floorSolid
      .fillStyle(color, WOUND * (1 - shown) * pulls)
      .fillEllipse(x, y, radius * 2, radius * 2 * SQ)
      .fillStyle(GOLD, (0.1 + k * 0.16) * told)
      .fillEllipse(x, y, burst * 2, burst * 2 * SQ);
    pullEdge(fx, x, y, radius, color, tick / 1400, 0.85 * pulls);
    floorEdge(
      fx,
      x,
      y,
      burst,
      { width: 3 + k * 2.5, color: GOLD, ink: INK },
      (0.65 + k * 0.35) * told,
    );
    // Wing-scales closing on the burst's edge: they touch it as it goes.
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12,
        d = burst * (1.24 - k * 0.22),
        p = (da: number, dd: number) => ({
          x: x + Math.cos(a + da) * (d + dd),
          y: y + Math.sin(a + da) * (d + dd) * SQ,
        }),
        scale = [
          p(0, -12),
          p(0.034, -3),
          p(0.04, 5),
          p(0.02, 11),
          p(-0.02, 11),
          p(-0.04, 5),
          p(-0.034, -3),
        ];
      line
        .through(scale)
        .fill(fx.floorSolid.fillStyle(INK, 0.7 * told), 3.4, true);
      fx.floorSolid
        .fillStyle(SUN, (0.6 + k * 0.4) * told)
        .fillPoints(scale, true);
    }
  });
  lightBands(fx, x, y, radius, color, tick / 900, (0.6 + 0.4 * k) * shown);
  // Its light on the floor.
  fx.glow(x, y, burst * 0.55, GOLD, (0.16 + k * 0.2) * shown, true);
}

/**
 * The lantern over it, its light falling and the moths that fly to it:
 * `come` 0 to 1 since the wind-up, `stays` 1 to 0 as the burst opens it, and
 * `whole` 1 to 0 as its paper goes.
 */
function hungLantern(
  fx: Fx,
  hung: Hung,
  come: number,
  stays: number,
  whole = stays,
) {
  const { x, y: floor, id, burst, radius, k, tick } = hung,
    look = wingLook(hung.color),
    sway = Math.sin(tick / 420) * 3,
    y = hangAt(fx.scene, floor) + Math.sin(tick / 300) * 3,
    // It swells as its light gets out.
    size =
      (0.8 + 0.3 * k + 0.04 * k * Math.sin(tick / 90)) *
      (1 + 0.35 * (1 - stays)),
    // From as far as the wind-up had them open.
    flap = 0.26 + (0.24 + 0.4 * k + 0.09 * Math.sin(tick / 150)) * come;
  // The cone of its light, round where it meets the floor.
  const cone = Array.from({ length: 13 }, (_, i) => {
    const a = (i / 12) * Math.PI;
    return {
      x: x + Math.cos(a) * burst * 0.36,
      y: floor + Math.sin(a) * burst * 0.36 * SQ,
    };
  });
  fx.floor
    .fillStyle(SUN, (0.06 + k * 0.05) * come * stays)
    .fillPoints([{ x: x + sway, y }, ...cone], true);
  const moths = fx.lavish ? 7 : 3;
  for (let i = 0; i < moths; i++) {
    const t = (((tick / 1500 + hash(i * 3 + id)) % 1) + 1) % 1,
      a = hash(i * 7 + id) * TAU + t * 1.9,
      d = radius * 0.95 * (1 - t);
    smallMoth(
      fx,
      x + Math.cos(a) * d,
      floor + Math.sin(a) * d * SQ,
      18 + (floor - y - 24) * t * t,
      Math.sin(tick / 55 + i * 2),
      look,
      Math.min(1, t * 6, (1 - t) * 6) * come * stays,
    );
  }
  fx.essential(() =>
    fx.glow(x + sway, y, 46 + k * 30, GOLD, (0.35 + k * 0.3) * come * stays),
  );
  // Its wings go more slowly than its paper: no light covers them.
  const lit = 0.1 + (k - 0.1) * come;
  lantern(fx, x + sway, y, size, flap, lit, look, whole, stays);
}
/** The light that fills it at the burst: it goes under that, not see-through. */
function lanternFills(fx: Fx, x: number, y: number, t: number) {
  const lit =
    smoothstep(FILLS.from, FILLS.by, t) *
    (1 - smoothstep(FILLS.goes, FILLS.over, t));
  if (lit <= 0) return;
  fx.solid
    .fillStyle(GOLD, 0.8 * lit)
    .fillCircle(x, y, FULL + 2)
    .fillStyle(SUN, lit)
    .fillCircle(x, y, FULL);
}

/** How much of its paper is scraps by now: none while it is still whole. */
const tornBy = (t: number) => smoothstep(FILLS.by, FILLS.goes, t);
/** The paper it was, torn and drifting out and down from `top`, `k` 0 to 1. */
function scraps(fx: Fx, { x, y }: Pt, top: number, k: number, alpha: number) {
  if (alpha <= 0) return;
  for (let i = 0; i < 9; i++) {
    const way = hash(i + 3) * TAU,
      d = (18 + 60 * hash(i + 11)) * ease(k),
      px = x + Math.cos(way) * d,
      py = y - (y - top) * (1 - k * k) + Math.sin(way) * d * 0.5,
      spin = way + k * 7,
      s = 6 + 5 * hash(i + 20),
      scrap = [0, 1.9, 3.3, 4.7].map((q) => ({
        x: px + Math.cos(spin + q) * s,
        y: py + Math.sin(spin + q) * s * 0.7,
      }));
    fx.solid
      .lineStyle(2.6, INK, alpha)
      .strokePoints(scrap, true)
      .fillStyle(i % 2 ? PAPER.mid : PAPER.lit, alpha)
      .fillPoints(scrap, true);
  }
}

/** The burst: wings of light open over the floor it hits, to its edge. */
function burstOpen(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    hung = hungAt(scene, x, y),
    r = hung?.burst ?? a.explosion ?? 160,
    look = wingLook(color),
    top = hangAt(scene, y);
  fx.burst({
    x,
    y: y - 20,
    z: 60,
    count: 34,
    kind: "mote",
    color: [SUN, GOLD, color],
    speed: [120, 420],
    up: [60, 260],
    life: [0.4, 0.9],
    size: [1.4, 2.6],
    drag: 1.6,
  });
  fx.shake(200, 0.005);
  const lasts = fx.reduced ? 420 : 620;
  shot(lasts, (k) => {
    // Reduce motion: the wings lie open, and fade in.
    const t = (k * lasts) / 1000,
      stays = 1 - smoothstep(0, GOES, t),
      come = fx.reduced ? comesIn(t) : 1,
      out = fx.reduced ? 1 : ease(Math.min(1, t / OPENS)),
      gone = come * Math.min(1, (1 - k) * 2.2);
    fx.glow(x, y - 30, 56, WHITE, 0.6 * come * Math.max(0, 1 - k / 0.16));
    fx.glow(x, y, r * 0.9, GOLD, 0.35 * come * (1 - k), true);
    // All it hits lights up at the hit: the wings unfold inside it.
    fx.essential(() => {
      fx.floorSolid
        .fillStyle(GOLD, 0.3 * gone)
        .fillEllipse(x, y, r * 2, r * 2 * SQ);
      floorEdge(
        fx,
        x,
        y,
        r,
        { width: 6, color: SUN, ink: INK },
        gone * struckEdge(t),
      );
    });
    // Over it, the edge and the light of the lure go: one turns to the other.
    if (hung && stays > 0) {
      lureFloor(fx, hung, stays, stays, stays);
      hungLantern(fx, hung, 1, stays, fx.reduced ? stays : 1 - tornBy(t));
    }
    mothWings(fx.floorSolid, x, y, r * 0.93 * out, out, look, 0.92 * gone, SQ);
    mothBody(fx.floorSolid, x, y, r * 0.93 * out, look, 0.92 * gone, SQ);
    if (fx.lavish) scraps(fx, { x, y }, top, k, gone * tornBy(t));
    if (!fx.reduced) lanternFills(fx, x, top, t);
  });
}

export const RADIANT_FLARE = { windup, cast, lure, burst: burstOpen };
