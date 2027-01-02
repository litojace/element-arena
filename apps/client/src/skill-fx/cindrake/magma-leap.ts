import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import { TAU, ease, hash, type Follow, type Shot } from "../../fx-kits";
import { leftBurnt } from "../../fire/left-burnt";
import { SCORCH } from "../../floor-marks/looks/fire";
import { fireTones, type FireTones } from "../../fire/tones";
import { flameTail, type FlameShape } from "../../ultimate-fx/flames";
import { floorEdge, struckEdge } from "../../ultimate-fx/floor-edge";
import { SQ, footShade, onDisc, onRing } from "../../ultimate-fx/solids";
import { lavaFloor } from "../../ultimate-fx/lava-floor";
import { landmark } from "../../fx-bits/landmarks";
import type { MoveFx } from "../move";
import { crustSlab } from "./crust-slab";
import { scorched } from "../scorched";

/**
 * Cindrake · Magma Leap: it jumps with fire streaming behind it, and the
 * floor gives way where it lands. Slabs of crust are bent up round a pit of
 * lava, blobs of it splash as far as the blast reaches, and it all crusts over.
 */
const ERUPTS = 900,
  SLABS = 7,
  /** The pit's share of the blast. */
  PIT = 0.6,
  /** How far out it scorches the floor, of its radius. */
  BURNT = 0.84;

/** The fire off its tail: a long tongue between two shorter, all to a point. */
const STREAMS: readonly {
  /** Which side of the middle one. */
  aside: number;
  wide: number;
  long: number;
  shape: FlameShape;
}[] = [
  { aside: -1, wide: 7, long: 48, shape: "curl" },
  { aside: 1, wide: 7, long: 56, shape: "lick" },
  { aside: 0, wide: 12, long: 88, shape: "fork" },
];
/** Fire streams off the flame on its tail for as long as it flies. */
function takeOff(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    tones = fireTones(color, "molten");
  let was = { ...(at?.() ?? { x, y }) },
    streams = 0,
    back = angle + Math.PI;
  fx.burst({
    x,
    y,
    z: 4,
    count: 6,
    kind: "debris",
    color: [0x6e4032, 0x3f2018, tones.body],
    speed: [60, 170],
    up: [120, 260],
    life: [0.4, 0.7],
    size: [2, 4],
    grav: 1000,
    bounce: 0.3,
  });
  shot((a.range / (a.speed ?? 900)) * 1000 + 120, () => {
    const me = at?.();
    if (!me) return;
    const dx = me.x - was.x,
      dy = me.y - was.y,
      moved = Math.hypot(dx, dy);
    was = { ...me };
    // It burns up as it moves and goes out as it stops.
    streams += ((moved > 2 ? 1 : 0) - streams) * 0.4;
    if (streams < 0.05 || fx.reduced) return;
    if (moved > 2) back = Math.atan2(-dy, -dx);
    // The tail is where it was last drawn: a step behind this one.
    const tail = landmark(at, "cindrake", "tail"),
      from = tail ? { x: tail.x + dx, y: tail.y + dy } : me;
    for (const { aside, wide, long, shape } of STREAMS)
      flameTail(
        fx.stand(me.y - 2),
        from.x - Math.sin(back) * aside * 9,
        from.y + Math.cos(back) * aside * 9,
        wide,
        long * (0.5 + 0.5 * streams),
        back + aside * 0.16,
        fx.time / 60 + aside * 2,
        streams,
        tones,
        shape,
      );
  });
}

/** Lava thrown out of the pit: a heavy drop on its way, a splat where it ends. */
function blobs(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  t: number,
  seed: number,
  tones: FireTones,
) {
  const n = fx.lavish ? 8 : 5;
  for (let i = 0; i < n; i++) {
    const s = seed + i * 13,
      // They leave in two gulps.
      from = 0.03 + (i % 2) * 0.08,
      flies = 0.34 + 0.1 * hash(s),
      k = (t - from) / flies;
    if (k <= 0) continue;
    const way = ((i + 0.6 * hash(s + 1)) / n) * TAU,
      size = 5.5 + 4 * hash(s + 2),
      // Its splat lies inside of what is hit.
      far = r * (0.68 + 0.2 * hash(s + 3)) - size,
      p = onRing(x, y, far * Math.min(1, k), way);
    if (k < 1) {
      const high = 62 * 4 * k * (1 - k),
        fall = (k - 0.5) * 2,
        g = fx.stand(p.y, { x: p.x, up: high });
      footShade(fx, p.x, p.y, size * 1.6, 0.7);
      const drop = (grow: number, tone: number, dx = 0, dy = 0) =>
        g
          .fillStyle(tone, 1)
          .fillEllipse(
            p.x + dx,
            p.y - high + dy,
            size * 2 - 1 + grow,
            size * 2 * (1 + 0.35 * Math.abs(fall)) + grow,
            14,
          );
      drop(4, tones.ink);
      drop(0, tones.deep);
      drop(-size * 0.5, tones.body, -size * 0.12, -size * 0.16);
      drop(-size * 1.25, tones.gold, -size * 0.26, -size * 0.4);
      continue;
    }
    const lain = t - from - flies,
      cools = smoothstep(0, 0.16, lain),
      left = 1 - smoothstep(0.1, 0.36, lain),
      g = fx.ground;
    g.fillStyle(tones.ink, 0.8 * left).fillEllipse(
      p.x,
      p.y,
      size * 4,
      size * 4 * SQ * 0.8,
      16,
    );
    g.fillStyle(
      mixColour(tones.deep, tones.ink, 0.7 * cools),
      left,
    ).fillEllipse(p.x, p.y, size * 3.2, size * 3.2 * SQ * 0.8, 16);
    g.fillStyle(tones.gold, left * (1 - cools)).fillEllipse(
      p.x,
      p.y,
      size * 1.6,
      size * 1.6 * SQ * 0.8,
      12,
    );
  }
}

function erupts(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    tones = fireTones(color, "molten"),
    r = a.explosion ?? 110,
    seed = Math.round(x * 3 + y * 7);
  fx.shake(170, 0.005);
  leftBurnt(fx, SCORCH, tones, { x, y, r: r * BURNT });
  fx.burst({
    x,
    y,
    z: 10,
    count: fx.lavish ? 16 : 8,
    kind: "ember",
    color: [tones.gold, tones.body, tones.pale],
    speed: [60, 240],
    up: [180, 420],
    life: [0.5, 0.95],
    size: [1.4, 2.6],
    grav: 420,
  });
  shot(ERUPTS, (k) => {
    const t = (k * ERUPTS) / 1000,
      // What hits is over at once: the pit is dark a third of a second on.
      hot = 1 - smoothstep(0.14, 0.36, t),
      left = 1 - smoothstep(0.5, 1, k),
      opens = fx.reduced ? 1 : ease(Math.min(1, t / 0.09));
    fx.essential(() => {
      const shows = struckEdge(t);
      fx.floorSolid
        .fillStyle(tones.body, 0.2 * shows)
        .fillEllipse(x, y, r * 2, r * 2, 56);
      floorEdge(
        fx,
        x,
        y,
        r,
        { width: 4, color: tones.gold, ink: tones.ink },
        shows,
      );
    });
    lavaFloor(fx, x, y, r * PIT, hot, left, seed, {
      grown: opens,
      round: onDisc,
    });
    fx.glow(x, y, r * 0.75, tones.body, 0.6 * hot, true);
    if (!fx.reduced) blobs(fx, x, y, r, t, seed, tones);
    // Bent up as it breaks, then they fall back outward and lie.
    const falls = smoothstep(0.2, 0.5, t);
    for (let i = 0; i < SLABS; i++) {
      const s = seed + i * 17,
        way = ((i + 0.35 * hash(s)) / SLABS) * TAU,
        foot = onDisc(x, y, r * PIT * 0.94 * opens, way);
      crustSlab(
        // Flat on the floor it is floor: whoever stands there stands on it.
        falls < 1 ? fx.stand(foot.y) : fx.ground,
        {
          foot,
          way,
          long: r * (0.32 + 0.1 * hash(s + 1)),
          wide: r * (0.4 + 0.12 * hash(s + 2)),
          tilt: (1.1 + 0.25 * hash(s + 3)) * opens * (1 - falls) + 0.05,
          seed: s,
        },
        hot,
        tones,
        left,
      );
    }
  });
}

export const magmaLeap: MoveFx = {
  cast: takeOff,
  impact: erupts,
  hit: scorched(3, "molten"),
};
