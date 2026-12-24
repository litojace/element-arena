import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import { TAU, ease, lifeOf, shotOn, type FxKit, type G } from "../fx-kits";
import { cutAtFloor, type Pen } from "./cut-at-floor";
import { drawnMemory } from "./drawn-memory";
import { standHidingNoOne } from "./fighter-spots";
import { edgeLeft, floorEdge } from "./floor-edge";
import { SQ, onRing, type Pt } from "./solids";
import {
  bowing,
  hoodLight,
  noticeReap,
  tookSomebody,
  type Taking,
} from "./wraith-bow";
import { WRAITH, scythe, wraithFigure, type WraithPose } from "./wraith-figure";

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
/** Seconds to climb out, to go down again, for a sweep of the scythe. */
const CLIMB = 0.5,
  GOES = 0.66,
  SWEEP = 0.28;
/** From the hem of its cloak at rest to the tip of its scythe, and past it. */
const DEEP = 182;
/** The sweep starts this long before its touch hurts. */
const BEFORE = 0.15;

interface Hunt extends Taking {
  /** Where it came out of the floor. */
  from: Pt;
  at: Pt;
  /** How it flies, smoothed (units a second). */
  fly: Pt;
  face: number;
  time: number;
}
const hunts = drawnMemory(
  (z: Zone) => `${z.owner}:${z.id}`,
  (z, scene): Hunt => ({
    from: { x: z.x, y: z.y },
    at: { x: z.x, y: z.y },
    fly: { x: 0, y: 0 },
    face: 1,
    time: fxFor(scene).time,
  }),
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
  }
  kept.at = { x: z.x, y: z.y };
  kept.time = now;
}

/** A tear in the floor with cold light in it, `open` 0 to 1. */
function slit(fx: Fx, x: number, y: number, wide: number, open: number) {
  if (open <= 0.02) return;
  const g = fx.floorSolid,
    n = 16,
    shape = (w: number, h: number) =>
      Array.from({ length: n }, (_, i) => {
        const a = (i / n) * TAU,
          c = Math.cos(a);
        // Pointed at its two ends, as a tear is.
        return {
          x: x + c * w,
          y: y + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 1.7 * h,
        };
      });
  g.fillStyle(WRAITH.ink, 0.55 * open).fillPoints(
    shape(wide * 1.2, 21 * open),
    true,
  );
  g.fillStyle(WRAITH.cold, open).fillPoints(shape(wide, 14 * open), true);
  g.fillStyle(0xffffff, open).fillPoints(shape(wide * 0.86, 9 * open), true);
  g.fillStyle(WRAITH.hollow, open).fillPoints(
    shape(wide * 0.78, 6.5 * open),
    true,
  );
}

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
  // Cold light lies round it, off Duskveil's face, and the hood's tip comes
  // up behind.
  fx.glow(x, floor, 24 + 34 * k, WRAITH.cold, 0.25 + 0.3 * k, true);
  const up = smoothstep(0.35, 1, k);
  if (up > 0)
    wraithFigure(
      fx.stand(y - 17),
      pose({ x, y }, up * 0.42, { x: 0, y: 0 }, 1, now / 1000, 0),
      [
        { x, y },
        { x, y },
      ],
      up,
      Math.min(1, up * 3),
    );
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
      .fillEllipse(z.x, z.y, r * 2, r * 2 * SQ, 32);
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
  seed: number,
  bow = 0,
): WraithPose {
  const bob = 4 * Math.sin(time * 4 + seed) * up;
  return {
    // It leans into its flight.
    x: at.x + fly.x * 0.06,
    y: at.y - 14 - (TALL - 14) * up + bob + fly.y * 0.03,
    long: LONG * smoothstep(0.1, 1, up),
    drag: { x: -fly.x * 0.21, y: -Math.abs(fly.x) * 0.06 - fly.y * 0.08 },
    face: face < 0 ? -1 : 1,
    bow,
    time,
    seed,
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

/** How far through a sweep it is, 0 to 1; undefined between two. */
function sweeping(z: Zone, serverTime: number) {
  const next = serverTime - z.nextTick + BEFORE,
    last = next + (z.ability.tickInterval ?? 0.5),
    s = next >= 0 ? next : last;
  return s >= 0 && s < SWEEP ? s / SWEEP : undefined;
}

function zone(g: G, z: Zone, progress: number, now: number) {
  // Its time is up: it goes, though a round that ended keeps its zones.
  if (progress >= 1) return;
  const scene = g.scene,
    fx = fxFor(scene),
    kept = hunts.of(scene, z),
    born = z.born ?? z.until - z.ability.duration,
    life = Math.max(0.1, z.until - born),
    t = lifeOf(z, progress) * life,
    time = now / 1000,
    up = fx.reduced ? 1 : 0.42 + 0.58 * ease(Math.min(1, t / CLIMB)),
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
    p = pose(z, up, fly, kept.face, time, z.id % 9, bow.down),
    // No blow at someone who is down already.
    s = fx.reduced || bow.down > 0.2 ? undefined : sweeping(z, born + t);
  const rear = standsAt(fx, z, p);
  if (s === undefined) carried(fx.stand(rear), p, bow.light);
  else sweep(fx, z, p, s, bow.light, rear);
  // Its light comes on once the hood has climbed clear of Duskveil's head.
  const clear = smoothstep(0.65, 1, up);
  hoodLight(fx, rear, p, { ...bow, light: bow.light * clear });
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

/** Where its scythe is, and its two hands on it. */
interface Hold {
  foot: Pt;
  head: Pt;
  hook: Pt;
  grips: [Pt, Pt];
}
/** Over its shoulder, both hands on it. */
function shoulder(p: WraithPose): Hold {
  const f = p.face,
    ready = Math.min(1, p.long / LONG),
    grip = { x: p.x + 13 * f, y: p.y + 38 },
    way = { x: -0.42 * f, y: -0.91 },
    on = (d: number): Pt => ({ x: grip.x + way.x * d, y: grip.y + way.y * d }),
    [low, top] = [on(-12), on(16)];
  return {
    foot: on(-40 * ready),
    head: on(78 * ready),
    hook: { x: 52 * f * ready, y: 8 },
    grips: f > 0 ? [low, top] : [top, low],
  };
}
const between = (a: Pt, b: Pt, k: number): Pt => ({
  x: a.x + (b.x - a.x) * k,
  y: a.y + (b.y - a.y) * k,
});
/** The scythe grows with the cloak, and goes with it. */
function carried(g: Pen, p: WraithPose, light: number, alpha = 1) {
  const at = shoulder(p);
  if (p.long > 6) scythe(g, at.foot, at.head, at.hook, alpha);
  wraithFigure(g, p, at.grips, light, alpha);
}

/** The scythe goes right round whoever is in its circle. */
function sweep(
  fx: Fx,
  z: Zone,
  p: WraithPose,
  s: number,
  light: number,
  /** Where the figure stands. */
  rear: number,
) {
  const r = z.radius - 4,
    f = p.face,
    go = s * s * (3 - 2 * s),
    // From behind on one side, across the front, to behind on the other.
    angle = (k: number) =>
      f > 0 ? Math.PI * (1.3 - 1.65 * k) : Math.PI * (-0.3 + 1.65 * k),
    turn = f > 0 ? -1 : 1,
    on = (k: number, out = r, high = 16): Pt => {
      const q = onRing(z.x, z.y, out, angle(k));
      return { x: q.x, y: q.y - high };
    },
    now = angle(go),
    front = Math.sin(now) > 0,
    g = fx.stand(front ? z.y + 40 : rear),
    grip = { x: p.x + Math.cos(now) * 15, y: p.y + 62 },
    head = on(go, r * 0.86, 18),
    rest = shoulder(p),
    // It comes down off the shoulder, and goes back there.
    down = smoothstep(0, 0.22, s) * (1 - smoothstep(0.8, 1, s)),
    grips = [-1, 1].map((side, i) =>
      between(
        rest.grips[i],
        { x: grip.x + 7 * side, y: grip.y + 5 * side },
        down,
      ),
    ) as [Pt, Pt];
  wraithFigure(fx.stand(rear), p, grips, light, 1);
  // The cut left in the air: thin where it began, broad at the blade.
  const n = 16,
    back = Math.max(0, go - 0.62),
    fade = 1 - smoothstep(0.75, 1, s);
  for (const [share, tone, strong] of [
    [1, WRAITH.rim, 0.55],
    [0.45, 0xffffff, 0.9],
  ]) {
    const out: Pt[] = [],
      inner: Pt[] = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      out.push(on(back + (go - back) * k, r));
      inner.push(on(back + (go - back) * k, r - 19 * share * k ** 1.3));
    }
    // Only its near half is in front of them, and low.
    for (let i = 0; i < n; i++)
      fx.stand(out[i].y + 16 > z.y ? z.y + 40 : rear)
        .fillStyle(tone, strong * fade)
        .fillPoints([out[i], out[i + 1], inner[i + 1], inner[i]], true);
  }
  scythe(
    g,
    between(
      rest.foot,
      { x: grip.x + (grip.x - head.x) * 0.25, y: grip.y - 6 },
      down,
    ),
    between(rest.head, head, down),
    between(
      rest.hook,
      {
        x: -Math.sin(now) * turn * 46,
        y: Math.cos(now) * turn * SQ * 46,
      },
      down,
    ),
    1,
  );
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
      bow = bowing(kept, fx.time),
      p = pose(z, 1, fly, kept.face, began + k * seconds, z.id % 9, bow.down),
      g = fx.stand(standsAt(fx, z, p));
    reach(fx, z, edgeLeft(k * seconds));
    if (fx.reduced) {
      carried(g, p, bow.light, 1 - k);
      return;
    }
    slit(
      fx,
      z.x,
      floor,
      50,
      smoothstep(0, 0.16, k) * (1 - smoothstep(0.86, 1, k)),
    );
    // Its hem reaches for the slit first: it never hangs loose over it.
    p.long += 26 * smoothstep(0.02, 0.18, k);
    p.y += DEEP * smoothstep(0.12, 0.88, k) ** 1.5;
    carried(cutAtFloor(g, floor), p, bow.light);
    fx.glow(z.x, floor - 6, 26, WRAITH.cold, 0.3 * Math.sin(Math.PI * k));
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
  for (const side of [-1, 1])
    fx.burst({
      x: x + 34 * side,
      y: y - 12,
      z: 6,
      count: 7,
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
  shot(fx.reduced ? 200 : 480, (k) => {
    fx.glow(x, y - 12, 44, WRAITH.cold, 0.4 * (1 - k), true);
    if (fx.reduced) return;
    // Cold air rolls out of the slit over the floor.
    const r = 40 + 62 * ease(k);
    fx.floorSolid
      .lineStyle(9 * (1 - k), WRAITH.shade, 0.5 * (1 - k))
      .strokeEllipse(x, y - 4, r * 2, r * 2 * SQ)
      .lineStyle(3 * (1 - k), WRAITH.cold, 0.8 * (1 - k))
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
