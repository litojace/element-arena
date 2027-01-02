import { SCORCH } from "../floor-marks/looks/fire";
import { leftBurnt } from "../fire/left-burnt";
import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { smoothstep } from "../animation/fade-curves";
import { inBackOf } from "../fx-bits/around";
import { StillDrawings } from "../graphics-list/still-drawings";
import { fxFor, type Fx } from "../fx-engine";
import {
  TAU,
  ease,
  hash,
  lifeOf,
  shotOn,
  type FxKit,
  type G,
} from "../fx-kits";
import { fireBed, flamesTogether, type Flame } from "../fire/burning";
import { fireRing } from "../fire/ring";
import { smokeTrail } from "../fire/smoke";
import { burr, huskQuarter, roastedNut } from "./burr";
import { drawnMemory } from "./drawn-memory";
import { standHidingNoOne } from "./fighter-spots";
import { COALS } from "../fire/tones";
import { flameTongue } from "./flames";
import { struckEdge, floorEdge } from "./floor-edge";
import { onRing, type Pt } from "./solids";
import { viewTop } from "./view-top";

/**
 * Pyranda · Chestnut Storm: "Five chestnut blasts creep along your aim."
 * One great burr a mark, spinning down with fire in its seams, which open as
 * it falls. It splits in four like a flower and the roasted nut jumps out
 * and bounces on to the next mark: that is what makes the storm creep. The
 * husks rock on the scorched floor and burn down to ash.
 *
 * What players must read is in `fx.essential`: each blast's area at the
 * server's radius, and a ring that closes as its burr comes down.
 */
const RADIUS = 25,
  /** How high a burr starts: at least this, and from out of the picture. */
  HIGH = 430,
  /** The fire over a falling burr. */
  FIRE_TAIL = 86;
/**
 * After it lands (seconds): the fire is out and the husks are dark, so floor
 * that is over never looks as if it still burns; and all of it is gone.
 */
const FLAMES = 0.5,
  ASHES = 1.5;
/** How far out a blast scorches the floor, of its radius. */
const BURNT = 0.84;
/** The husk splits before its fire and its nut come out (seconds). */
const SPLITS = 0.04;
/** When the husks begin to come to rest, and lie still (seconds). */
const SLOWS = 0.35,
  RESTS = 0.6;
/** How far the last nut hops: past where the one before it comes to lie. */
export const LAST_HOP = 72;
/** Where a nut comes to lie, in its first hops. */
export const ROLLS = 1.34;
/** How small a husk crumbles, and at how many sizes on the way it is drawn. */
const CRUMBLED = 0.45,
  CUTS = 8;

/** Seconds from a mark to the burr that lands on it. */
const fallOf = (z: Zone) => z.ability.tickDelay ?? 0.6;
const creepOf = (a: Ability) => a.creep ?? { start: 160, step: 150, gap: 0.2 };

/** Which way each storm was called, for its nuts to bounce along. */
interface Called extends Pt {
  angle: number;
  at: number;
}
const calls = new WeakMap<Phaser.Scene, Called[]>();
function remember(scene: Phaser.Scene, call: Called) {
  const recent = (calls.get(scene) ?? []).filter((c) => call.at - c.at < 3000);
  calls.set(scene, [...recent, call]);
}
/** The storm this mark belongs to: the last call whose aim runs through it. */
function callOf(scene: Phaser.Scene, z: Zone) {
  const runsThrough = (c: Called) => {
    const dx = z.x - c.x,
      dy = z.y - c.y,
      cos = Math.cos(c.angle),
      sin = Math.sin(c.angle);
    return dx * cos + dy * sin > 0 && Math.abs(dy * cos - dx * sin) < 40;
  };
  return [...(calls.get(scene) ?? [])].reverse().find(runsThrough);
}

/** How strong a mark's colour is as its burr lands. */
const MARKED = 0.24;
/** A blast's true area, `k` of the way to its landing. */
function mark(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  color: number,
  k: number,
  alpha: number,
) {
  fx.essential(() => {
    fx.floorSolid
      .fillStyle(color, (0.08 + (MARKED - 0.08) * k) * alpha)
      .fillEllipse(x, y, r * 2, r * 2, 40);
    floorEdge(
      fx,
      x,
      y,
      r,
      { width: 3, color: k > 0.7 ? COALS.gold : color, ink: COALS.ink },
      alpha,
    );
  });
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
) {
  const fx = fxFor(g.scene),
    c = creepOf(a),
    r = a.explosion ?? 105;
  for (let i = 0; i < (a.count ?? 5); i++) {
    const d = c.start + c.step * i,
      // One after the other down the line: the way it will creep.
      shown = smoothstep(0, 0.45, k * 1.5 - i * 0.12);
    mark(
      fx,
      x + Math.cos(angle) * d,
      y + Math.sin(angle) * d,
      r,
      color,
      0,
      0.3 + 0.55 * shown,
    );
  }
  hotTail(fx, x - Math.cos(angle) * 18, y, k, k * 14);
}
/** Pyranda's tail heats up like a roasting pan. */
function hotTail(fx: Fx, x: number, y: number, heat: number, turn: number) {
  if (heat <= 0.02) return;
  for (let i = 0; i < 3; i++)
    flameTongue(
      fx.stand(y - 17),
      x + (i - 1) * 9,
      y - 14,
      6 * heat,
      (20 + 7 * (i % 2)) * heat,
      turn + i * 2,
      1,
      { tones: COALS, seed: i },
    );
}

const blasts = drawnMemory(
  (z: Zone) => `${z.owner}:${z.id}`,
  () => ({ landed: false }),
  (scene, z, kept) => {
    if (!kept.landed) land(scene, z);
  },
);

function zone(g: G, z: Zone, progress: number, now: number) {
  const scene = g.scene,
    fx = fxFor(scene),
    kept = blasts.of(scene, z),
    born = z.born ?? z.until - z.ability.duration,
    life = Math.max(0.1, z.until - born),
    k = Math.min(1, (lifeOf(z, progress) * life) / fallOf(z));
  if (kept.landed) return;
  if (k >= 1) {
    // The burr is still whole in the frame it lands in.
    kept.landed = true;
    land(scene, z);
  }
  mark(fx, z.x, z.y, z.radius, z.color, k, 0.85 + 0.15 * k);
  if (k <= 0) return;
  fx.essential(() => {
    // The ring that closes on the spot as it comes down.
    const w = z.radius * 2 * (1 - 0.8 * k);
    fx.floorSolid
      .lineStyle(5, COALS.ink, 0.35)
      .strokeEllipse(z.x, z.y + 1, w, w, 40)
      .lineStyle(3, COALS.gold, 0.5 + 0.5 * k)
      .strokeEllipse(z.x, z.y, w, w, 40);
    // Its shadow: small and faint, then as big as it is.
    const s = 14 + 52 * k * k;
    fx.floorSolid
      .fillStyle(0x140803, 0.18 + 0.36 * k)
      .fillEllipse(z.x, z.y + 4, s, s * 0.6, 20);
  });
  falling(fx, z, k, now / 1000, viewTop(scene, z.y));
}

/** Where a burr is, 0 to 1 of the way down from `high` over its mark. */
const driftOf =
  (z: Zone, high: number) =>
  (k: number): Pt => ({
    x: z.x + 58 * (1 - k),
    y: z.y - 12 - high * (1 - k ** 2.1),
  });
/** A step behind the burr, on the layer it stands on. */
const FIRE_BEHIND = 1e-8;
/** From over the top of the picture: it falls into view, never fades in. */
const highOver = (z: Zone, sky: number) => Math.max(HIGH, z.y - sky);

/** Seconds the fire over it takes to go once it is down. */
const FIRE_GOES = 0.22;
/** The fire over a burr `k` of its way down; `left` 1 to 0 as it goes. */
function fireOver(
  fx: Fx,
  g: G,
  z: Zone,
  high: number,
  k: number,
  time: number,
  left: number,
) {
  const drift = driftOf(z, high),
    p = drift(k),
    from = drift(Math.max(0, k - 0.1)),
    fast = Math.min(1, k * 2.2);
  const burns = (off: number, wide: number, tall: number, seed: number) => ({
    x: p.x + off + (from.x - p.x) * 0.2,
    y: p.y + 12,
    wide,
    tall: tall * fast * left,
    seed: z.id + seed,
    time: time * 1000,
    tones: COALS,
    alpha: left,
    turn: Math.atan2(from.x - p.x, p.y - from.y),
    depth: g.depth - FIRE_BEHIND,
  });
  // One fire, streaming up off it: it wraps the burr and is torn away above.
  flamesTogether(fx, [
    burns(-9, 58, 66, 1),
    burns(10, 54, 58, 2),
    burns(0, 72, 100, 3),
  ]);
}

/** The smoke it leaves on its way, `since` seconds after it was called down. */
const smokeBehind = (fx: Fx, g: G, z: Zone, high: number, since: number) =>
  smokeTrail(fx, {
    at: (seconds) => driftOf(z, high)(seconds / fallOf(z)),
    since,
    falls: fallOf(z),
    seed: z.id,
    depth: g.depth - 2 * FIRE_BEHIND,
  });

/** Where it comes down: the zone's middle, on top of a block that is there. */
const landsOn = (fx: Fx, z: Zone): Zone => {
  const { x, y } = fx.resting(z, RADIUS);
  return { ...z, x, y };
};

/**
 * The burr on its way down, fire and smoke drawn out above it. It falls
 * behind whoever it falls on or past, so it never hides them.
 */
function falling(fx: Fx, z: Zone, k: number, time: number, sky: number) {
  const high = highOver(z, sky),
    on = landsOn(fx, z),
    p = driftOf(on, high)(k),
    g = fx.stand(
      standHidingNoOne(fx.fighters(), inBackOf(z.y), {
        left: p.x - RADIUS,
        right: p.x + RADIUS,
        top: p.y - FIRE_TAIL,
        bottom: p.y + RADIUS,
      }),
      { x: p.x, up: on.y - p.y, r: RADIUS, ground: z.y },
    );
  if (!fx.reduced) {
    smokeBehind(fx, g, on, high, k * fallOf(z));
    fireOver(fx, g, on, high, k, time, 1);
  }
  fx.glow(p.x, p.y, 36, COALS.body, 0.3 + 0.25 * k);
  burr(g, p.x, p.y, RADIUS, z.id + k * 7, k * k);
}

/** It lands: the husk splits, fire runs out to the true edge. */
function land(scene: Phaser.Scene, z: Zone) {
  const fx = fxFor(scene),
    { x, y, radius: r, color } = z,
    a = z.ability,
    call = callOf(scene, z),
    c = creepOf(a),
    // The last nut has no mark to go to.
    index = call
      ? Math.round((Math.hypot(x - call.x, y - call.y) - c.start) / c.step)
      : 0,
    last = !call || index >= (a.count ?? 5) - 1,
    hop = !call
      ? { x: 0, y: 0 }
      : {
          x: Math.cos(call.angle) * (last ? LAST_HOP : c.step),
          y: Math.sin(call.angle) * (last ? LAST_HOP : c.step),
        },
    seconds = fx.reduced ? 0.45 : ASHES,
    quarters = quartersOf(z.id),
    lying: Lying = new StillDrawings(quarters.length * 2 + 1),
    high = highOver(z, viewTop(scene, y)),
    fire = lightUp(scene, z);
  fx.shake(150, 0.005);
  leftBurnt(fx, SCORCH, COALS, { x, y, r: r * BURNT });
  fx.burst({
    x,
    y,
    z: 14,
    count: fx.lavish ? 16 : 8,
    kind: "ember",
    color: [COALS.gold, COALS.pale, COALS.body],
    speed: [60, 260],
    up: [160, 380],
    life: [0.5, 0.9],
    size: [1.6, 3],
    grav: 900,
  });
  shotOn(scene)(seconds * 1000, (k) => {
    const t = k * seconds,
      gone = 1 - smoothstep(seconds - 0.35, seconds, t);
    fx.essential(() => {
      // The mark's own colour goes as the fire runs out over it.
      const marked = MARKED * (1 - smoothstep(0, 0.2, t));
      if (marked > 0)
        fx.floorSolid
          .fillStyle(color, marked)
          .fillEllipse(x, y, r * 2, r * 2, 40);
      floorEdge(
        fx,
        x,
        y,
        r,
        { width: 4, color: COALS.gold, ink: COALS.ink },
        struckEdge(t),
      );
    });
    const on = landsOn(fx, z);
    if (t < 0.1) fx.glow(on.x, on.y - 8, 30, COALS.pale, 0.9 * (1 - t / 0.1));
    if (!fx.reduced) {
      const behind = fx.stand(inBackOf(y));
      smokeBehind(fx, behind, on, high, fallOf(z) + t);
      if (t < FIRE_GOES)
        fireOver(
          fx,
          behind,
          on,
          high,
          1,
          fx.time / 1000,
          1 - smoothstep(0, FIRE_GOES, t),
        );
    }
    firesOut(fx, fire, r, t, z.id);
    husks(fx, x, y, t, quarters, lying, gone);
    if (!fx.reduced) nut(fx, x, y, hop, last, t, seconds, lying);
  });
}

/** A blast's fire as it burns now: how far it has run, how much is left. */
interface Burning extends Pt {
  reach: number;
  left: number;
}
const alight = new WeakMap<Phaser.Scene, Set<Burning>>();
function lightUp(scene: Phaser.Scene, { x, y }: Pt) {
  const all = alight.get(scene) ?? new Set<Burning>(),
    fire = { x, y, reach: 0, left: 0 };
  alight.set(scene, all.add(fire));
  return fire;
}
/** Where two blasts overlap the wall inside of the other's fire dies down. */
function wallLeft(
  all: ReadonlySet<Burning>,
  own: Burning,
  x: number,
  y: number,
) {
  let left = 1;
  for (const o of all)
    if (o !== own && o.reach > 0) {
      const away = Math.hypot(x - o.x, y - o.y) / o.reach;
      left = Math.min(left, 1 - o.left * (1 - smoothstep(0.78, 1, away)));
    }
  return left;
}
/** Fire running out over the floor and standing up at the true edge. */
function firesOut(fx: Fx, fire: Burning, r: number, t: number, seed: number) {
  const { x, y } = fire,
    all = alight.get(fx.scene)!,
    // The husk opens first, and the fire comes out of it.
    out = fx.reduced ? 1 : ease(smoothstep(SPLITS, 0.2, t)),
    stands = fx.reduced ? 1 : smoothstep(SPLITS, 0.12, t),
    fade = 1 - smoothstep(0.12, FLAMES, t);
  if (t >= FLAMES) all.delete(fire);
  if (out <= 0 || t >= FLAMES) return;
  fire.reach = r * out;
  fire.left = smoothstep(0, 0.35, fade);
  const time = fx.reduced ? 0 : t * 1000,
    alpha = fire.left,
    high = stands * (0.35 + 0.65 * fade),
    room = (x: number, y: number) => wallLeft(all, fire, x, y);
  fireBed(fx, {
    x,
    y,
    r: r * out * 0.94,
    seed,
    time,
    tones: COALS,
    alpha: 0.65 * fade,
  });
  fireRing(fx, {
    x,
    y,
    r: r * out,
    tall: 58,
    high,
    apart: fx.lavish ? 48 : 70,
    seed,
    time,
    tones: COALS,
    alpha,
    room,
  });
  // Inside it only runs low over the coals: whoever is in it, and the husks,
  // stand clear of it.
  const spots = fx.lavish ? 4 : 2;
  flamesTogether(
    fx,
    Array.from({ length: spots }, (_, i): Flame => {
      const a = ((i + 0.6 * hash(seed + i)) / spots) * TAU,
        away = r * out * (0.46 + 0.16 * hash(seed + i * 3)),
        at = { x: x + Math.cos(a) * away, y: y + Math.sin(a) * away };
      return {
        ...at,
        wide: 46 + 22 * hash(seed + i * 5),
        tall: (15 + 9 * hash(seed + i * 7)) * high * room(at.x, at.y),
        seed: seed + i * 2.1,
        time,
        tones: COALS,
        alpha,
        depth: fx.standDepth(at.y),
        low: true,
      };
    }).sort((p, q) => p.y - q.y),
  );
}

/** One quarter of a husk: which, and the way it falls. */
interface Quarter {
  i: number;
  angle: number;
}
/** A burr's four, the far ones first. */
const quartersOf = (seed: number): Quarter[] =>
  Array.from({ length: 4 }, (_, i) => ({
    i,
    angle: Math.PI / 4 + (i * TAU) / 4 + 0.35 * (hash(seed + i) - 0.5),
  })).sort((p, q) => Math.sin(p.angle) - Math.sin(q.angle));
/** What a burst burr leaves lying still, by what it is and its size. */
type Lying = StillDrawings<string>;
/** How long a quarter of the husk is. */
const LONG = 40;

/** A quarter with its shadow, its foot at (x, y), `size` of its whole self. */
function lyingQuarter(
  floor: G,
  husk: G,
  x: number,
  y: number,
  angle: number,
  tilt: number,
  ash: number,
  /** How far it has fallen open. */
  open: number,
  size: number,
  alpha: number,
) {
  floor
    .fillStyle(0x140803, 0.34 * alpha * open)
    .fillEllipse(
      x + Math.cos(angle) * 18 + 3,
      y + Math.sin(angle) * 15 + 5,
      44 * size,
      24 * size,
      16,
    );
  huskQuarter(husk, x, y, LONG * size, angle, Math.max(0.05, tilt), ash, alpha);
}

/** The four quarters fall open, rock, come to rest and burn down to ash. */
function husks(
  fx: Fx,
  x: number,
  y: number,
  t: number,
  quarters: Quarter[],
  lying: Lying,
  gone: number,
) {
  const open = fx.reduced ? 1 : smoothstep(0, 0.17, t),
    ash = smoothstep(0.2, FLAMES, t),
    crumble = 1 - (1 - CRUMBLED) * smoothstep(1.1, ASHES, t),
    // Its lines keep their width as it shrinks: drawn anew at a few sizes,
    // and no more than a twentieth wider or narrower than drawn in between.
    cut = Math.round((Math.log(crumble) / Math.log(CRUMBLED)) * CUTS),
    size = CRUMBLED ** (cut / CUTS),
    near = crumble / size,
    flat = 0.2;
  for (const q of quarters) {
    // On a block the middle of it lies on the top (Fx.resting).
    const middle = (from: number) => onRing(x, y, from + LONG / 2, q.angle),
      lies = {
        ...fx.restingBetween(middle(9), middle(26), open, LONG / 2),
        // It stands by its foot, behind whoever it came down on.
        ground: onRing(x, y, 9 + 17 * open, q.angle).y,
      },
      at = onRing(lies.x, lies.y, -LONG / 2, q.angle),
      floor = fx.shadeLayer(lies);
    if (t >= RESTS) {
      lying.put(
        floor,
        `${q.i} ${cut}`,
        at.x,
        at.y,
        gone,
        (g, alpha) =>
          lyingQuarter(g, g, 0, 0, q.angle, flat, 1, 1, size, alpha),
        { wider: near, higher: near },
      );
      continue;
    }
    const swing = t > 0.17 ? 1 - smoothstep(SLOWS, RESTS, t) : 0,
      rock = 0.34 * Math.exp(-t * 3.2) * Math.sin(t * 15 + q.i) * swing,
      // They lie on the floor, under whoever stands there.
      husk = open < 1 ? fx.restLayer(lies) : floor,
      tilt = 1.45 + (flat - 1.45) * open + rock;
    lyingQuarter(floor, husk, at.x, at.y, q.angle, tilt, ash, open, 1, gone);
    if (fx.lavish && t > 0.2 && t < FLAMES)
      flameTongue(
        fx.stand(at.y),
        at.x + Math.cos(q.angle) * 24,
        at.y + Math.sin(q.angle) * 20,
        5,
        16 * Math.sin((Math.PI * (t - 0.2)) / (FLAMES - 0.2)),
        t * 18 + q.i * 2,
        1,
        { tones: COALS, seed: q.i },
      );
  }
}

/** The roasted nut jumps out and goes on, in smaller and smaller hops. */
function nut(
  fx: Fx,
  x: number,
  y: number,
  hop: Pt,
  last: boolean,
  t: number,
  seconds: number,
  lying: Lying,
) {
  const hops = [
      { from: 0, to: 1, secs: 0.42, high: last ? 64 : 82 },
      { from: 1, to: 1.24, secs: 0.24, high: 22 },
      { from: 1.24, to: ROLLS, secs: 0.14, high: 7 },
    ],
    alpha = 1 - smoothstep(seconds - 0.4, seconds, t);
  let left = t - SPLITS,
    at = 0,
    high = 0;
  if (left < 0) return;
  for (const h of hops) {
    if (left <= h.secs) {
      const k = left / h.secs;
      at = h.from + (h.to - h.from) * k;
      high = h.high * 4 * k * (1 - k);
      break;
    }
    left -= h.secs;
    at = h.to;
  }
  const size = 10.5,
    lies = fx.restingBetween(
      { x, y: y + 10 },
      { x: x + hop.x * ROLLS, y: y + hop.y * ROLLS + 10 },
      at / ROLLS,
      size,
    ),
    { x: px, y: py } = lies,
    way = hop.x < 0 ? -1 : 1;
  fx.shadeLayer(lies)
    .fillStyle(0x140803, 0.4 * alpha * (1 - high / 130))
    .fillEllipse(px + 3, py + 4, size * 2.4, size * 1.2, 16);
  const g = fx.restLayer(lies, high);
  if (fx.lavish && high > 8)
    g.fillStyle(COALS.gold, 0.35)
      .fillCircle(px - way * 12, py - high - size + 3, 6)
      .fillCircle(px - way * 20, py - high - size + 7, 3.6);
  const turn = way * at * 8.2;
  if (at < hops[hops.length - 1].to)
    roastedNut(g, px, py - high - size * 0.7, size, turn, alpha);
  else
    lying.put(g, "nut", px, py - size * 0.7, alpha, (g, alpha) =>
      roastedNut(g, 0, 0, size, turn, alpha),
    );
}

/**
 * Seconds from one burr to the next, and that each is seen going up. The
 * cast's sound pops once for each, as far apart (storm-volley, pyranda.py).
 */
const LAUNCH = 0.055,
  UP = 0.31;
/** How far over her middle the burrs leave her tail. */
const TAIL = 22;

/** One burr on its way up behind her head, `up` 0 → 1, on a streak of fire. */
function launched(fx: Fx, from: Pt, angle: number, nth: number, up: number) {
  const g = fx.stand(inBackOf(from.y + TAIL)),
    rise = up * 1.35,
    way = angle + nth * 0.3,
    x = from.x + Math.cos(way) * rise * 90,
    y = from.y - 380 * rise ** 1.2 + Math.sin(way) * rise * 40,
    // The streak is thin toward the tail it left.
    back = { x: x - (x - from.x) * 0.25, y: y + 46 },
    show = 1 - smoothstep(0.6, 1, up);
  for (const [wide, short, tone, alpha] of [
    [8, 0, COALS.deep, 0.9],
    [4, 14, COALS.gold, 0.95],
  ])
    g.fillStyle(tone, alpha * show).fillTriangle(
      x - wide,
      y,
      x + wide,
      y,
      back.x,
      back.y - short,
    );
  burr(g, x, y, 9 * smoothstep(-0.02, 0.2, up), rise * 12 + nth, 0.4);
}

/** Called: five burrs shoot up off her tail in a fan along the aim. */
const cast: NonNullable<FxKit["cast"]>[string] = (
  scene,
  a,
  x,
  y,
  angle,
  color,
  shot,
  at,
) => {
  const fx = fxFor(scene),
    n = a.count ?? 5,
    /** Its tail, wherever Pyranda has walked to. */
    tail = () => {
      const p = at?.() ?? { x, y };
      return { x: p.x - Math.cos(angle) * 18, y: p.y - TAIL };
    },
    /** Where each burr left it from. */
    left: Pt[] = [];
  remember(scene, { x, y, angle, at: fx.time });
  fx.ultimate(color, 900);
  fx.shake(200, 0.005);
  const seconds = fx.reduced ? 0.16 : LAUNCH * (n - 1) + UP;
  shot(seconds * 1000, (k) => {
    const t = k * seconds,
      from = tail();
    fx.glow(from.x, from.y, 36 * (1 - k * 0.5), color, 0.6 * (1 - k));
    if (fx.reduced) return;
    hotTail(fx, from.x, from.y + TAIL, 1 - smoothstep(0, 0.14, t), 14 + t * 20);
    for (let i = 0; i < n; i++) {
      const up = (t - LAUNCH * i) / UP;
      if (up <= 0) continue;
      left[i] ??= from;
      if (up < 1) launched(fx, left[i], angle, i - (n - 1) / 2, up);
    }
  });
};

export const CHESTNUT_STORM = { windup, cast, zone };
