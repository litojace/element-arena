import type Phaser from "phaser";
import type { Ability, Projectile } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { fadeInOut, smoothstep } from "../../animation/fade-curves";
import { fxFor } from "../../fx-engine";
import { aimedAway, aimedLayer, shotLayer } from "../../fx-bits/aimed";
import { pawToward } from "../../fx-bits/landmarks";
import { flightTo, noteFlight } from "../../fx-bits/flight";
import { ease, type Follow, type G, type Shot } from "../../fx-kits";
import { burnFigure, strokePieces, type Pt } from "../../ultimate-fx/lightning";
import { SQ, footShade } from "../../ultimate-fx/solids";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { ARC, INK, boltTones, type BoltTones } from "../../fx-bits/current";
import type { MoveFx } from "../move";
import { cutBolt } from "./bolt";
import { paralysed } from "./paralysed";

/**
 * Voltkit · Static Lance: a barbed javelin of lightning, one blue arc wound
 * round its shaft. Where it hits it drops its point and stands in the floor,
 * runs into the ground there, and splits down its length.
 */
const LONG = 104,
  WHITE = 0xffffff;
/** The upper half of it, tip at (0, 0), pointing right; the lower mirrors it. */
const HALF: Pt[] = [
  { x: 0, y: 0 },
  { x: -25, y: -9.5 },
  { x: -18, y: -3.4 },
  { x: -52, y: -3.6 },
  { x: -LONG, y: -0.8 },
  { x: -LONG, y: 0 },
];

export interface Lance {
  /** Its tip. */
  x: number;
  y: number;
  angle: number;
}
/**
 * The javelin, lit from above. `split` parts its halves (world units), each
 * turning away from the tip.
 */
export function lance(g: G, l: Lance, tones: BoltTones, alpha = 1, split = 0) {
  if (alpha <= 0.02) return;
  const half = (side: 1 | -1) => {
      const turn = l.angle - side * split * 0.012,
        cos = Math.cos(turn),
        sin = Math.sin(turn);
      return HALF.map((p) => {
        const across = side * (p.y - split);
        return {
          x: l.x + cos * p.x - sin * across,
          y: l.y + sin * p.x + cos * across,
        };
      });
    },
    // Side 1 is above the shaft when it flies right, under it when left.
    up = Math.cos(l.angle) >= 0 ? 1 : -1,
    pale = mixColour(tones.lit, WHITE, 0.45);
  for (const side of [1, -1] as const)
    g.lineStyle(3.4, INK, alpha).strokePoints(half(side), true, true);
  for (const side of [1, -1] as const)
    g.fillStyle(side === up ? pale : tones.body, alpha).fillPoints(
      half(side),
      true,
    );
}

/** The arc wound round the shaft: only the turns in front of it, or behind. */
export function winding(g: G, l: Lance, now: number, front: boolean) {
  const cos = Math.cos(l.angle),
    sin = Math.sin(l.angle),
    steps = 22;
  let last: Pt | undefined;
  for (let i = 0; i <= steps; i++) {
    const u = -28 - (i / steps) * (LONG - 40),
      phase = u / 4.6 + now / 55,
      off = Math.sin(phase) * 7.5,
      p = { x: l.x + cos * u - sin * off, y: l.y + sin * u + cos * off };
    if (last && Math.cos(phase) > 0 === front) {
      g.lineStyle(4, INK, front ? 0.7 : 0.45).lineBetween(
        last.x,
        last.y,
        p.x,
        p.y,
      );
      g.lineStyle(2, ARC, front ? 1 : 0.7).lineBetween(
        last.x,
        last.y,
        p.x,
        p.y,
      );
    }
    last = p;
  }
}

function flying(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    layer = shotLayer(fx, pr),
    angle = Math.atan2(pr.vy, pr.vx),
    l = { x: pr.x + Math.cos(angle) * 8, y: pr.y + Math.sin(angle) * 8, angle },
    clock = fx.reduced ? 0 : now;
  noteFlight(g.scene, pr);
  fx.floorSolid
    .lineStyle(8, INK, 0.16)
    .lineBetween(
      l.x,
      l.y + WORLD_ART.fighterFeet,
      l.x - Math.cos(angle) * LONG * 0.8,
      l.y - Math.sin(angle) * LONG * 0.8 + WORLD_ART.fighterFeet,
    );
  fx.glow(
    l.x - Math.cos(angle) * 20,
    l.y - Math.sin(angle) * 20,
    30,
    pr.color,
    0.3,
  );
  winding(layer, l, clock, false);
  lance(layer, l, boltTones(pr.color));
  winding(layer, l, clock, true);
}

/** Thrown: bolts splay back from the paw like the petals of a flower. */
function thrown(
  scene: Phaser.Scene,
  _a: Ability,
  x: number,
  y: number,
  angle: number,
  color: number,
  shot: Shot,
  at?: Follow,
) {
  const fx = fxFor(scene),
    tones = boltTones(color);
  if (!fx.reduced) fx.shake(90, 0.002);
  shot(190, (k) => {
    const me = at?.() ?? { x, y },
      // Just past the paw, clear of the face.
      hand = pawToward(at, "voltkit", angle) ?? me,
      from = {
        x: hand.x + Math.cos(angle) * 12,
        y: hand.y + Math.sin(angle) * 12,
      },
      out = ease(k),
      alpha = fadeInOut(k, 0.08, 0.55),
      g = aimedLayer(fx, me, angle);
    // On the floor, not over the back of the head, when the paw is behind it.
    fx.glow(from.x, from.y, 26, color, 0.6 * alpha, aimedAway(angle));
    for (const turn of [-1.5, -0.8, 0.8, 1.5]) {
      const way = angle + turn,
        far = 11 + 11 * out;
      cutBolt(
        g,
        {
          x: from.x + Math.cos(way) * far,
          y: from.y + Math.sin(way) * far * 0.8,
          angle: way,
          long: 17 - 4 * k,
          wide: 9 * (1 - 0.5 * k),
        },
        tones,
        alpha,
      );
    }
  });
}

/** It drops its point into the floor, stands, and splits (ms). */
const DROPS = 70,
  STANDS = 230,
  RUNS_OUT = 500,
  /** The burn it leaves stays longer. */
  BURN = 1100,
  BURN_R = 26;

/** The angle it stands at in the floor, the nearest way round from `flew`. */
function steep(flew: number) {
  const down = Math.atan2(0.95, Math.cos(flew) * 0.8);
  return flew + Math.atan2(Math.sin(down - flew), Math.cos(down - flew));
}

/** Kept clear round the middle of its thrower's face (px), and how far above
 * their middle that is. */
const FACE = 30,
  FACE_UP = 12;
/**
 * `stands` turned upright enough to leave a face near by clear: `face` is
 * where it is from the point in the floor, `stands` the way the point goes.
 */
export function clearOf(face: Pt, stands: number) {
  const far = Math.hypot(face.x, face.y),
    room = Math.asin(Math.min(1, FACE / far)),
    toward = Math.atan2(face.y, face.x),
    // Between its tail and the face, the nearest way round.
    off = stands + Math.PI - toward,
    apart = Math.abs(Math.atan2(Math.sin(off), Math.cos(off)));
  if (far > LONG + FACE || apart >= room) return stands;
  return toward + (face.x < 0 ? room : -room) - Math.PI;
}

function strikes(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    tones = boltTones(color),
    flight = flightTo(scene, a.id, x, y),
    flew = flight?.angle ?? 0,
    seed = Math.round(x + y * 3),
    floor = { x, y: y + WORLD_ART.fighterFeet },
    thrower = flight && fx.follow(flight.owner)(),
    leans = steep(flew),
    // Its tail stays on the side it came from, up off the floor.
    stands = thrower
      ? clearOf(
          { x: thrower.x - floor.x, y: thrower.y - FACE_UP - floor.y },
          leans,
        )
      : leans,
    // Too close for its flight to pass its thrower's face: it stands at once.
    comes = stands === leans ? flew : stands,
    burn = burnFigure(seed, 5).map((p) => ({
      ...p,
      a: { x: floor.x + p.a.x * BURN_R, y: floor.y + p.a.y * BURN_R * SQ },
      b: { x: floor.x + p.b.x * BURN_R, y: floor.y + p.b.y * BURN_R * SQ },
    }));
  fx.burst({
    x,
    y,
    count: fx.lavish ? 8 : 4,
    kind: "spark",
    color: [color, ARC],
    speed: [90, 260],
    up: [40, 220],
    life: [0.25, 0.5],
    size: [1, 1.6],
    grav: 1000,
    bounce: 0.35,
  });
  shot(RUNS_OUT, (k) => {
    const t = k * RUNS_OUT,
      drop = smoothstep(0, DROPS, t),
      parts = smoothstep(STANDS, RUNS_OUT, t),
      quiver = fx.reduced
        ? 0
        : 0.09 * drop * Math.exp(-(t - DROPS) / 60) * Math.cos(t / 9),
      l = {
        x,
        y: y + WORLD_ART.fighterFeet * drop,
        angle: comes + (stands - comes) * drop + quiver,
      },
      alpha = 1 - smoothstep(0.3, 1, parts),
      g = fx.stand(floor.y + 6),
      clock = fx.reduced ? 0 : t;
    footShade(fx, floor.x, floor.y, 20, drop * alpha);
    // The floor lights up as the point goes in.
    fx.glow(
      floor.x,
      floor.y,
      64,
      color,
      0.7 * smoothstep(0.5, 1, drop) * (1 - smoothstep(DROPS, 260, t)),
      true,
    );
    if (parts <= 0) winding(g, l, clock, false);
    lance(g, l, tones, alpha, parts * 12);
    if (parts <= 0) winding(g, l, clock, true);
  });
  shot(BURN, (k) => {
    const out = ease(Math.min(1, k / 0.16)),
      show = (p: { far: number }) => (p.far <= out ? 1 : 0),
      hot = 1 - smoothstep(0.1, 0.5, k);
    strokePieces(
      fx.floorSolid,
      burn,
      5,
      INK,
      0.5 * (1 - smoothstep(0.6, 1, k)),
      show,
    );
    strokePieces(fx.floorSolid, burn, 2.4, color, hot, show);
  });
}

export const staticLance: MoveFx = {
  cast: thrown,
  projectile: flying,
  impact: strikes,
  hit: paralysed(460),
};
