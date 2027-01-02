import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import { TAU, ease, lifeOf, shotOn, type FxKit, type G } from "../fx-kits";
import { clamp01 } from "../skins/fx-timing";
import { cutAtFloor, type Pen } from "./cut-at-floor";
import { drawnMemory } from "./drawn-memory";
import { standHidingNoOne } from "./fighter-spots";
import { edgeLeft, floorEdge } from "./floor-edge";
import { SQ, onRing, type Pt } from "./solids";
import { comesIn, givesWay } from "./still-fade";
import {
  bowing,
  hoodLight,
  noticeReap,
  tookSomebody,
  type Taking,
} from "./wraith-bow";
import {
  WRAITH,
  wraithFigure,
  wraithHands,
  type WraithPose,
} from "./wraith-figure";
import {
  SWEEP,
  scythe,
  scytheHeld,
  sweepAngle,
  sweepGone,
  type Blow,
} from "./wraith-scythe";

/**
 * Duskveil · Wraith Hunt: "A wraith hunts the nearest enemy." A slit of cold
 * light opens in the floor and a wraith climbs out of it, flies after its
 * prey leaning into its flight, and stands over them: each time its touch
 * hurts, its scythe sweeps round. At the end the slit opens under it and it
 * goes back down, whole. When it takes somebody it bows over them
 * (wraith-bow.ts).
 *
 * What players must read is in `fx.essential`: how far it touches. It stands
 * behind that circle, so whoever is in it stays in sight.
 */
/**
 * The hood's height over its spot, and the cloak below it: its face looks
 * down from over its prey's name.
 */
const TALL = 134,
  LONG = 90;
/** Half the width of its cloak, with its arms. */
const CLOAK = 46;
/** Seconds to climb out, and to go down again. */
const CLIMB = 0.5,
  GOES = 0.66;
/** From the hem of its cloak at rest to the tip of its scythe, and past it. */
const DEEP = 192;
/**
 * The sweep starts this long before its touch hurts. A hit shows some two
 * frames after its time, and the blade crosses its prey just then, not past it.
 */
export const BEFORE = 0.07;

/** Where the tear it climbs out of was last drawn, and when (`fx.time`). */
const tears = new WeakMap<Phaser.Scene, Pt & { time: number }>();
/**
 * Where a wraith let go at `z` comes out of the floor: at the tear drawn for
 * its call, since the server's spot can be a few steps from the fighter's.
 */
function tearOf(scene: Phaser.Scene, z: Pt): Pt {
  const tear = tears.get(scene),
    its =
      tear &&
      fxFor(scene).time - tear.time < 150 &&
      Math.hypot(tear.x - z.x, tear.y - z.y) < 60;
  return its ? { x: tear.x, y: tear.y } : { x: z.x, y: z.y };
}

interface Hunt extends Taking {
  /** Where it came out of the floor, and how far that is from its spot. */
  from: Pt;
  off: Pt;
  at: Pt;
  /** How it flies, smoothed (units a second). */
  fly: Pt;
  face: number;
  time: number;
  /** When it was first drawn (the engine's time, ms). */
  since: number;
  /** Its scythe's side, following its face: -1 to 1. */
  turn: number;
  /** Its latest blow: when it began (seconds of its life), from which side. */
  blow?: { began: number; side: number; held: boolean };
  /** How long it has hunted. */
  age: number;
}
const hunts = drawnMemory(
  (z: Zone) => `${z.owner}:${z.id}`,
  (z, scene): Hunt => {
    const from = tearOf(scene, z);
    return {
      from,
      off: { x: from.x - z.x, y: from.y - z.y },
      at: { x: z.x, y: z.y },
      fly: { x: 0, y: 0 },
      face: 1,
      turn: 1,
      age: 0,
      time: fxFor(scene).time,
      since: fxFor(scene).time,
    };
  },
  (scene, z, kept) => goDown(scene, z, kept),
);

/** Follows where the server has it: how fast it flies, which way it looks. */
function follow(kept: Hunt, z: Zone, now: number) {
  const dt = Math.min(0.1, (now - kept.time) / 1000);
  if (dt > 0.001) {
    const k = 1 - Math.exp(-dt * 7);
    kept.fly.x += ((z.x - kept.at.x) / dt - kept.fly.x) * k;
    kept.fly.y += ((z.y - kept.at.y) / dt - kept.fly.y) * k;
    if (Math.abs(kept.fly.x) > 25) {
      const way = Math.sign(kept.fly.x);
      kept.face += (way - kept.face) * Math.min(1, dt * 12);
    }
    const aim = kept.face < 0 ? -1 : 1,
      left = aim - kept.turn;
    kept.turn += Math.sign(left) * Math.min(Math.abs(left), dt * 9);
  }
  kept.at = { x: z.x, y: z.y };
  kept.time = now;
}

/** Half how high each layer of a tear in the floor is, wide open. */
const TEAR = { ink: 21, cold: 14, white: 9, hollow: 6.5 };
/** How many sides a tear's outline has. */
const SIDES = 16;
/**
 * The outline of a tear, `w` and `h` half its size: pointed at its two ends.
 * Its front half comes first, from its right end to its left.
 */
const tearShape = (x: number, y: number, w: number, h: number): Pt[] =>
  Array.from({ length: SIDES }, (_, i) => {
    const a = (i / SIDES) * TAU,
      up = Math.sin(a);
    return {
      x: x + Math.cos(a) * w,
      y: y + Math.sign(up) * Math.abs(up) ** 1.7 * h,
    };
  });

/** A tear in the floor, `open` 0 to 1, with `lit` of its cold light in it. */
function slit(
  fx: Fx,
  x: number,
  y: number,
  wide: number,
  open: number,
  lit = open,
) {
  if (open <= 0.02) return;
  const g = fx.floorSolid,
    lay = (color: number, alpha: number, w: number, h: number) =>
      g
        .fillStyle(color, alpha)
        .fillPoints(tearShape(x, y, wide * w, h * open), true);
  lay(WRAITH.ink, 0.55 * open, 1.2, TEAR.ink);
  lay(WRAITH.cold, lit, 1, TEAR.cold);
  lay(0xffffff, lit, 0.86, TEAR.white);
  lay(WRAITH.hollow, open, 0.78, TEAR.hollow);
}
/**
 * The near lip of that tear, over whatever goes down into it: its hem sinks
 * behind the lip's curve, never cut off straight.
 */
function lip(
  g: Pen,
  x: number,
  y: number,
  wide: number,
  open: number,
  lit = open,
) {
  if (open <= 0.02) return;
  const near = (w: number, h: number) =>
      tearShape(x, y, wide * w, h * open).slice(0, SIDES / 2 + 1),
    inner = near(0.78, TEAR.hollow).reverse();
  g.fillStyle(WRAITH.cold, lit).fillPoints(
    [...near(1, TEAR.cold), ...inner],
    true,
  );
  g.fillStyle(0xffffff, lit).fillPoints(
    [...near(0.86, TEAR.white), ...inner],
    true,
  );
}

/** Seconds its bob and its cloak run on. Reduce motion holds them. */
const stillTime = (fx: Fx, time: number) => (fx.reduced ? 0 : time);
/** How much of it is out of the floor as it is let go. */
const HALF_OUT = 0.42;
/**
 * Where the wraith of whoever is at `at` is drawn, laid at `depth`: it hangs in
 * the air behind them, over a block that is there.
 */
function hauntedStand(fx: Fx, at: Pt, depth: number) {
  const ground = at.y - 17;
  return fx.from(
    () => ({ x: at.x, y: ground }),
    () => fx.stand(depth, { x: at.x, up: 0, ground }),
  );
}
/** It comes up behind Duskveil, `up` 0 to 1 of the way to there. */
const climbing = (fx: Fx, at: Pt, up: number, time: number, alpha: number) =>
  wraithFigure(
    hauntedStand(fx, at, at.y - 17),
    pose(at, up * HALF_OUT, { x: 0, y: 0 }, 1, time, 0),
    [at, at],
    up,
    alpha,
  );

function windup(
  g: G,
  _a: Ability,
  x: number,
  y: number,
  _angle: number,
  _ax: number,
  _ay: number,
  color: number,
  k: number,
  now: number,
) {
  const fx = fxFor(g.scene),
    open = ease(Math.min(1, k * 1.3)),
    floor = y - 12;
  slit(fx, x, floor, 24 + 22 * open, open);
  tears.set(g.scene, { x, y, time: fx.time });
  // Cold light lies round it, off Duskveil's face, and the hood's tip comes
  // up behind.
  fx.glow(x, floor, 24 + 34 * k, WRAITH.cold, 0.25 + 0.3 * k, true);
  const up = smoothstep(0.35, 1, k);
  if (up > 0)
    climbing(fx, { x, y }, up, stillTime(fx, now / 1000), Math.min(1, up * 3));
  if (fx.lavish)
    fx.trail("wraith-call", 0.05, () =>
      fx.burst({
        // Up either side of its head.
        x: x + (Math.random() < 0.5 ? -1 : 1) * (24 + Math.random() * 18),
        y: floor,
        z: 2,
        count: 1,
        kind: "mote",
        color: [WRAITH.cold, WRAITH.rim, color],
        speed: [2, 14],
        up: [60, 150],
        life: [0.4, 0.7],
        size: [1.2, 2],
      }),
    );
}

/** Its reach on the floor: what touches it is hit. */
function reach(fx: Fx, z: Zone, shown: number) {
  const r = z.radius;
  fx.essential(() => {
    fx.floorSolid
      .fillStyle(WRAITH.hollow, 0.36 * shown)
      .fillEllipse(z.x, z.y, r * 2, r * 2, 32);
    floorEdge(
      fx,
      z.x,
      z.y,
      r,
      { width: 3, color: WRAITH.rim, ink: WRAITH.ink },
      shown,
    );
  });
}

/** The figure over the spot `at`, `up` of it out of the floor. */
function pose(
  at: Pt,
  up: number,
  fly: Pt,
  face: number,
  time: number,
  bow = 0,
): WraithPose {
  const bob = 4 * Math.sin(time * 4) * up;
  return {
    // It leans into its flight.
    x: at.x + fly.x * 0.06,
    y: at.y - 14 - (TALL - 14) * up + bob + fly.y * 0.03,
    long: LONG * smoothstep(0.1, 1, up),
    drag: { x: -fly.x * 0.21, y: -Math.abs(fly.x) * 0.06 - fly.y * 0.08 },
    face,
    bow,
    time,
  };
}

/** Where it stands: behind the spot, and whoever its cloak would hide. */
const standsAt = (fx: Fx, z: Zone, p: WraithPose) =>
  standHidingNoOne(fx.fighters(), z.y - 17, {
    left: p.x - CLOAK + Math.min(0, p.drag.x),
    right: p.x + CLOAK + Math.max(0, p.drag.x),
    top: p.y - 20,
    bottom: z.y,
  });

/** When the blow under way began, in seconds of its life, `t` into it. */
function blowBegan(z: Zone, born: number, t: number) {
  const next = z.nextTick - born - BEFORE,
    last = next - (z.ability.tickInterval ?? 0.5);
  return t >= next ? next : last >= 0 ? last : undefined;
}

/** Its blow now: a new one starts with each touch, but not while it bows. */
function blowNow(z: Zone, kept: Hunt, born: number, t: number, bow: number) {
  const began = blowBegan(z, born, t);
  kept.age = t;
  if (
    began !== undefined &&
    (!kept.blow || Math.abs(kept.blow.began - began) > 0.1)
  )
    kept.blow = { began, side: kept.turn < 0 ? -1 : 1, held: bow > 0 };
  return struck(kept, t, bow);
}
/** Its latest blow, `t` into its life. Taking somebody breaks it off. */
const struck = ({ blow }: Hunt, t: number, bow: number): Blow | undefined =>
  blow && !blow.held
    ? { t: t - blow.began, side: blow.side, force: 1 - bow }
    : undefined;

function zone(g: G, z: Zone, progress: number, now: number) {
  // Its time is up: it goes, though a round that ended keeps its zones.
  if (progress >= 1) return;
  const scene = g.scene,
    fx = fxFor(scene),
    kept = hunts.of(scene, z),
    born = z.born ?? z.until - z.ability.duration,
    life = Math.max(0.1, z.until - born),
    t = lifeOf(z, progress) * life,
    time = stillTime(fx, now / 1000),
    seen = (fx.time - kept.since) / 1000,
    up = fx.reduced
      ? 1
      : HALF_OUT + (1 - HALF_OUT) * ease(Math.min(1, t / CLIMB)),
    shown = smoothstep(0, 0.12, t);
  follow(kept, z, fx.time);
  noticeReap(scene, kept, z, fx.time);
  slit(
    fx,
    kept.from.x,
    kept.from.y - 12,
    46,
    1 - smoothstep(CLIMB * 0.6, CLIMB * 1.4, t),
  );
  reach(fx, z, shown);
  const fly = fx.reduced ? { x: 0, y: 0 } : kept.fly,
    bow = bowing(kept, fx.time),
    // Out of its tear, and over to its spot as it climbs.
    still = 1 - smoothstep(0, CLIMB, t),
    at = { x: z.x + kept.off.x * still, y: z.y + kept.off.y * still },
    p = pose(at, up, fly, kept.turn, time, bow.down),
    blow = fx.reduced ? undefined : blowNow(z, kept, born, t, bow.down),
    rear = standsAt(fx, z, p);
  if (blow) cutAir(fx, z, blow, rear);
  // Under the whole figure, which hides it as it comes.
  if (fx.reduced) climbing(fx, kept.at, 1, time, givesWay(seen));
  armed(fx, {
    ...{ z, p, turn: kept.turn, ring: z, blow, rear, light: bow.light },
    alpha: fx.reduced ? comesIn(seen) : 1,
    // It comes to its hands out of the dark, with nothing of it before.
    drawn: comesIn(t),
  });
  // Its light comes on once the hood has climbed clear of Duskveil's head.
  const clear = smoothstep(0.65, 1, up);
  fx.from(
    () => ({ x: z.x, y: rear }),
    () => hoodLight(fx, rear, p, { ...bow, light: bow.light * clear }),
  );
  if (fx.lavish)
    fx.trail(`wr${z.id}`, 0.09, () =>
      fx.burst({
        x: p.x + p.drag.x + (Math.random() - 0.5) * 40,
        y: z.y - 10,
        z: 14 + 20 * Math.random(),
        count: 1,
        kind: "smoke",
        color: [WRAITH.hollow, WRAITH.shade],
        speed: [6, 24],
        up: [6, 24],
        life: [0.4, 0.7],
        size: [5, 9],
      }),
    );
}

interface Armed {
  z: Zone;
  p: WraithPose;
  /** Which side its scythe rests on, -1 to 1. */
  turn: number;
  /** The middle of the circle it sweeps. */
  ring: Pt;
  blow?: Blow;
  /** Where the figure stands. */
  rear: number;
  light: number;
  alpha?: number;
  /** How much of its scythe is there yet, 0 to 1. */
  drawn?: number;
  /** All of it below this is in the ground. */
  floor?: number;
}
/**
 * Where on the court what sweeps `r` wide round `z` is, at `angle`: before
 * whoever it passes in front of, behind whoever stands nearer still.
 */
const sweptAt = (z: Pt, r: number, angle: number) =>
  z.y + r * Math.sin(angle) + NEARER;
/** A little nearer, or the row under a fighter's feet would be a toss-up. */
const NEARER = 8;

/** The figure and its scythe: before its prey while it sweeps past them. */
function armed(fx: Fx, a: Armed) {
  const { z, p, blow, rear, alpha = 1, drawn = 1, floor } = a,
    hold = scytheHeld(p, a.turn, a.ring, z.radius - 4, blow),
    pen = (depth: number): Pen =>
      floor === undefined
        ? hauntedStand(fx, z, depth)
        : cutAtFloor(hauntedStand(fx, z, depth), floor),
    angle = blow && sweepAngle(blow.side, sweepGone(blow.t)),
    front =
      angle !== undefined && blow!.t < SWEEP && Math.sin(angle) > 0
        ? sweptAt(z, z.radius, angle)
        : undefined,
    body = pen(rear);
  wraithFigure(
    body,
    p,
    hold.grips,
    a.light,
    alpha,
    front === undefined ? () => scythe(body, hold, alpha * drawn) : undefined,
  );
  if (front === undefined) return;
  const near = pen(front);
  scythe(near, hold, alpha * drawn);
  wraithHands(near, p, hold.grips, alpha);
}

/** How far in from its edge the middle of that cut is. */
const MIDDLE = 6;
/** The cut its blow leaves in the air: thin where it began, broad at the blade. */
function cutAir(fx: Fx, z: Zone, blow: Blow, rear: number) {
  const s = blow.t / SWEEP;
  if (s >= 1) return;
  const r = z.radius - 4,
    go = sweepGone(blow.t),
    on = (k: number, out: number): Pt => {
      const q = onRing(z.x, z.y, out, sweepAngle(blow.side, k));
      return { x: q.x, y: q.y - 16 };
    },
    n = 16,
    back = Math.max(0, go - 0.62),
    fade = (1 - smoothstep(0.75, 1, s)) * blow.force;
  for (const [share, tone, strong] of [
    [1, WRAITH.rim, 0.55],
    [0.45, 0xffffff, 0.9],
  ]) {
    const out: Pt[] = [],
      inner: Pt[] = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n,
        // Round where the blade is: no straight end once that has lifted off.
        nose = Math.sqrt(1 - clamp01((k - 0.86) / 0.14) ** 2),
        half = (19 / 2) * share * k ** 1.3 * nose;
      out.push(on(back + (go - back) * k, r - MIDDLE + half));
      inner.push(on(back + (go - back) * k, r - MIDDLE - half));
    }
    // Only its near half is in front of them, and low.
    for (let i = 0; i < n; i++)
      hauntedStand(
        fx,
        z,
        out[i].y + 16 > z.y
          ? sweptAt(z, r, sweepAngle(blow.side, back + ((go - back) * i) / n))
          : rear,
      )
        .fillStyle(tone, strong * fade)
        .fillPoints([out[i], out[i + 1], inner[i + 1], inner[i]], true);
  }
}

/**
 * Over: the slit opens under it, its cloak is drawn into it, and all of it
 * goes down through the floor together. Then the slit shuts.
 */
function goDown(scene: Phaser.Scene, z: Zone, kept: Hunt) {
  const fx = fxFor(scene),
    seconds = fx.reduced ? 0.25 : GOES,
    began = fx.time / 1000,
    floor = z.y - 12;
  shotOn(scene)(seconds * 1000, (k) => {
    const calm = 1 - smoothstep(0, 0.2, k),
      fly = fx.reduced
        ? { x: 0, y: 0 }
        : { x: kept.fly.x * calm, y: kept.fly.y * calm },
      time = stillTime(fx, began + k * seconds),
      bow = bowing(kept, fx.time),
      p = pose(z, 1, fly, kept.turn, time, bow.down),
      rear = standsAt(fx, z, p),
      figure = { z, p, turn: kept.turn, rear, light: bow.light };
    reach(fx, z, edgeLeft(k * seconds));
    if (fx.reduced) {
      armed(fx, { ...figure, ring: z, alpha: 1 - k });
      return;
    }
    const open = smoothstep(0, 0.16, k) * (1 - smoothstep(0.76, 1, k));
    // Its light goes out with the wraith; then the dark tear shuts.
    const lit = open * (1 - smoothstep(0.6, 0.82, k));
    slit(fx, z.x, floor, 50, open, lit);
    // Its hem reaches for the slit first: it never hangs loose over it.
    p.long += 26 * smoothstep(0.02, 0.18, k);
    const sunk = DEEP * smoothstep(0.12, 0.88, k) ** 1.5;
    p.y += sunk;
    // A blow it was in the middle of ends as it would have.
    armed(fx, {
      ...figure,
      ring: { x: z.x, y: z.y + sunk },
      blow: struck(kept, kept.age + k * seconds, bow.down),
      // As deep as the tear is open, behind its near lip.
      floor: floor + TEAR.hollow * open,
    });
    lip(hauntedStand(fx, z, rear), z.x, floor, 50, open, lit);
    fx.glow(z.x, floor - 6, 26, WRAITH.cold, 0.3 * lit * Math.sin(Math.PI * k));
  });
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
  fx.ultimate(color, 900, true);
  fx.shake(200, 0.004);
  // Out of the slit's two ends, clear of Duskveil's face between them.
  // Each from its own spot: all at once from one they'd be a white ball.
  const motes = fx.lavish ? 14 : 6;
  for (let i = 0; i < motes; i++) {
    const side = i % 2 ? 1 : -1;
    fx.burst({
      x: x + side * (22 + 26 * Math.random()),
      y: y - 12,
      z: 4 + 30 * Math.random(),
      count: 1,
      fixed: true,
      kind: "mote",
      color: [WRAITH.cold, WRAITH.rim],
      angle: side > 0 ? 0 : Math.PI,
      spread: 1.2,
      speed: [20, 90],
      up: [140, 300],
      life: [0.6, 1],
      size: [1.4, 2.4],
      drag: 1.8,
    });
  }
  shot(fx.reduced ? 200 : 480, (k) => {
    fx.glow(x, y - 12, 44, WRAITH.cold, 0.4 * (1 - k), true);
    if (fx.reduced) return;
    // Cold air rolls out of the slit over the floor.
    const r = 40 + 62 * ease(k),
      seen = smoothstep(0, 0.12, k) * (1 - k);
    fx.floorSolid
      .lineStyle(9 * (1 - k), WRAITH.shade, 0.5 * seen)
      .strokeEllipse(x, y - 4, r * 2, r * 2 * SQ)
      .lineStyle(3 * (1 - k), WRAITH.cold, 0.8 * seen)
      .strokeEllipse(x, y - 6, r * 2, r * 2 * SQ);
  });
};

/** It takes somebody: `zone` draws it bowing over them. */
const impact: NonNullable<FxKit["impact"]>[string] = (scene, _a, x, y) => {
  const fx = fxFor(scene);
  fx.shake(200, 0.005);
  tookSomebody(scene, { x, y, time: fx.time });
};

export const WRAITH_HUNT = { windup, cast, zone, impact };
