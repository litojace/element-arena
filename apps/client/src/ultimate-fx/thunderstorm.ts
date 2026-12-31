import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { fadeInOut, smoothstep } from "../animation/fade-curves";
import { inBackOf } from "../fx-bits/around";
import { StillDrawings } from "../graphics-list/still-drawings";
import { fxFor, type Fx } from "../fx-engine";
import {
  TAU,
  ease,
  hash,
  lifeOf,
  shotOn,
  skyOver,
  type FxKit,
  type G,
} from "../fx-kits";
import { faded } from "../boss-skills/kit/calm";
import { floorEdge } from "./floor-edge";
import { laidOver } from "./laid-over";
import { SQ } from "./solids";
import { standHidingNoOne } from "./fighter-spots";
import { comesIn, givesWay } from "./still-fade";
import {
  SOLID,
  burnFigure,
  feeler,
  forkedBolt,
  strokePieces,
  type Piece,
  type Pt,
} from "./lightning";
import { ROOT, stormCloud, type Fog } from "./storm-cloud";
import { thundercloud } from "./thundercloud";

/**
 * Voltkit · Thunderstorm: "Four bolts strike the enemy nearest your aim." One
 * thundercloud gathers over Voltkit, drifts from mark to mark after its prey
 * and is spent with the fourth bolt. Each bolt stands a moment, cools, and
 * leaves a lightning flower burnt into the floor out to the edge it hit.
 *
 * What players must read is in `fx.essential` and at the server's size: the
 * floor a bolt hits (`radius`) and how soon (the ring and prongs closing).
 */
const WHITE = 0xffffff,
  PALE = 0xfff6c2,
  INK = 0x17132b,
  DUSK = 0x1d1b3c,
  EMBER = 0xff7a1a,
  GOLD = 0xffd02e,
  DYING = 0xa02c12,
  RAIN = 0xb9d4ff;
/** How high the cloud's base hangs over a mark. */
const HIGH = 270,
  LOW = 165;
const skyAt = (scene: Phaser.Scene, y: number) => skyOver(scene, y, HIGH, LOW);
/** Its half width, and what it has gathered to when it leaves Voltkit. */
const CLOUD = 108,
  GATHERED = 0.55;
/** A bolt comes down beside the name over whoever it strikes, not behind it. */
const BESIDE = { x: 74, y: 84 };
/** One layer behind the cloud over the same spot. */
const BEHIND = 17;
/**
 * How long the cloud stays over a bolt, the one called up and each that falls
 * (ms): until the bolt has gone out at its top, so none hangs from no cloud.
 */
const CALLED = 200,
  FALLEN = 300;
/** How long it then takes to get up to speed (ms): it never darts off. */
const SETS_OFF = 140;
/** Seconds a bolt stands whole, and until it has thinned to nothing. */
const STANDS = 0.1,
  OUT = 0.3;
/** Thinner than this (px) it fades too: a hairline breaks up into dots. */
const HAIR = 3;
/** How far below its spot a fighter has its feet. */
const FOOT = 12;
/**
 * Seconds a burn glows, and stays. Out before the next bolt falls on it, then
 * dark and matt: a mark left behind never looks like floor that still hits.
 */
const BURNS = 0.5,
  STAYS = 1.5;

/** The cloud over whoever stands at `floor`: today's, or a trial (A, B). */
function hang(fx: Fx, floor: number, x: number, sky: number, look: Fog) {
  const layer = fx.stand(floor),
    trial = ({ A: "heap", B: "front" } as const)[
      (globalThis as { __cloud?: "A" | "B" }).__cloud!
    ];
  if (trial) stormCloud(fx, trial, x, sky, layer.depth, look);
  else thundercloud(layer, x, sky, look);
}

// ───────────── The storm: one cloud from the cast to the last bolt ─────────────
interface Storm {
  owner: string;
  /** The cloud's base, drifting; `to` is the mark it is after. */
  x: number;
  y: number;
  to: Pt;
  /** Its bolts by zone id, in turn: fallen yet? */
  fallen: Map<number, boolean>;
  /** Lightning inside it, 0..1. */
  charge: number;
  /** Where in it that lightning is, 1 its half width: by the bolt to come. */
  root: number;
  /** Where its next bolt leaves it. */
  next: number;
  /** It stays where it is until then (`fx.time`): a bolt stands under it. */
  stays: number;
  /** When a zone of this storm was last drawn: it goes once none is. */
  seen: number;
}
const storms = new WeakMap<Phaser.Scene, Map<string, Storm>>();
/** A storm none of whose zones was drawn for this long is over. */
const GONE = 180;
/** How long its cloud then takes to thin out (ms). */
const THINS = 560;

function stormOf(scene: Phaser.Scene, z: Zone): Storm {
  const fx = fxFor(scene);
  let mine = storms.get(scene);
  if (!mine) storms.set(scene, (mine = new Map()));
  let storm = mine.get(z.owner);
  if (!storm) {
    storm = {
      owner: z.owner,
      x: z.x,
      y: z.y,
      to: { x: z.x, y: z.y },
      fallen: new Map(),
      // The bolt called up into it lights it.
      charge: 1,
      root: 0,
      next: 0,
      stays: fx.time + CALLED,
      seen: fx.time,
    };
    mine.set(z.owner, storm);
    float(scene, storm);
  }
  storm.seen = fx.time;
  return storm;
}

/** Draws the cloud every frame until its storm is over and it has thinned. */
function float(scene: Phaser.Scene, storm: Storm) {
  const fx = fxFor(scene),
    born = fx.time;
  let last = fx.time,
    left = 1;
  shotOn(scene)(6000, () => {
    const dt = Math.min(100, fx.time - last);
    last = fx.time;
    const over = fx.time - storm.seen > GONE;
    if (over) {
      left -= dt / THINS;
      // Only itself: its owner may have called the next one by now.
      const mine = storms.get(scene);
      if (mine?.get(storm.owner) === storm) mine.delete(storm.owner);
    }
    if (left <= 0) return;
    // It runs after its mark and is over it well before the bolt falls.
    const age = fx.time - born,
      pull =
        smoothstep(0, SETS_OFF, fx.time - storm.stays) *
        (1 - Math.exp(-dt / 75));
    storm.x += (storm.to.x - storm.x) * pull;
    storm.y += (storm.to.y - storm.y) * pull;
    storm.charge *= Math.exp(-dt / 260);
    storm.root += (storm.next - storm.root) * (1 - Math.exp(-dt / 90));
    hang(fx, storm.y, storm.x, skyAt(scene, storm.y), {
      wide: CLOUD,
      heap: GATHERED + (1 - GATHERED) * ease(Math.min(1, age / 420)),
      charge: storm.charge,
      apart: 1 - left,
      alpha: 0.94,
      time: fx.reduced ? 0 : fx.time,
      root: storm.root,
    });
    if (fx.lavish)
      // Out before the cloud is: no rain falls from an empty sky.
      rain(
        fx,
        storm,
        skyAt(scene, storm.y),
        smoothstep(0.6, 1, left) * Math.min(1, age / 300),
      );
  });
}

/** How far the cloud's belly hangs under its base: rain comes out below it. */
const BELLY = 18;
/** Slanting rain under the cloud, each drop ending in a small splash. */
function rain(fx: Fx, storm: Storm, sky: number, alpha: number) {
  if (alpha <= 0) return;
  for (let i = 0; i < 22; i++) {
    const t = fx.time / (300 + 120 * hash(i)) + hash(i * 5),
      k = t % 1,
      n = Math.floor(t) * 22 + i,
      a = hash(n) * TAU,
      d = CLOUD * 0.85 * Math.sqrt(hash(n + 0.5)),
      x = storm.x + Math.cos(a) * d,
      y = storm.y + Math.sin(a) * d * SQ,
      lay = fx.stand(y),
      fall = Math.min(1, k / 0.8),
      top = sky + (y - storm.y) * 0.3,
      py = top + (y - top) * fall,
      px = x - (y - py) * 0.12,
      out = Math.min(34, py - sky - BELLY);
    if (fall < 1) {
      if (out <= 0) continue;
      lay
        .lineStyle(2.4, RAIN, 0.75 * alpha * Math.min(1, fall * 4))
        .lineBetween(px, py, px - (4 * out) / 34, py - out);
      continue;
    }
    const s = (k - 0.8) / 0.2;
    fx.floorSolid
      .lineStyle(1.6, RAIN, 0.6 * alpha * (1 - s))
      .strokeEllipse(x, y, 5 + 13 * s, (5 + 13 * s) * 0.5, 12);
  }
}

// ───────────── Each bolt: its warning, then the strike ─────────────
/** The mark: all the floor it hits, and how soon. */
function warning(fx: Fx, z: Zone, k: number) {
  const r = z.radius,
    c = z.color;
  fx.essential(() => {
    // Its colour over dusk, so it reads on a light court and a dark one.
    const lit = laidOver(
      { color: c, alpha: 0.08 + k * 0.12 },
      { color: DUSK, alpha: 0.16 + k * 0.16 },
    );
    fx.floorSolid
      .fillStyle(lit.color, lit.alpha)
      .fillEllipse(z.x, z.y, r * 2, r * 2);
    const line = { width: 3 + k * 1.5, color: c, ink: INK };
    floorEdge(fx, z.x, z.y, r, line, 0.7 + k * 0.3);
    floorEdge(
      fx,
      z.x,
      z.y,
      r * (1 - k * 0.8),
      { width: 2, color: PALE, ink: INK },
      0.5 + k * 0.5,
    );
    // Four prongs closing on the mark, like a sight: where it will strike.
    const come = Math.min(1, k / 0.16);
    for (let i = 0; i < 4; i++) {
      const a = (i * TAU) / 4 + Math.PI / 4,
        out = r * (1.05 - k * 0.45),
        put = (d: number, side: number) => ({
          x: z.x + Math.cos(a) * d - Math.sin(a) * side,
          y: z.y + Math.sin(a) * d + Math.cos(a) * side,
        }),
        prong = [
          put(out - r * 0.25, 0),
          put(out - 3, 8),
          put(out + 4, 0),
          put(out - 3, -8),
        ];
      fx.floorSolid
        .lineStyle(4, INK, 0.75 * come)
        .strokePoints(prong, true, true);
      fx.floorSolid
        .fillStyle(mixColour(c, WHITE, k * 0.6), (0.75 + k * 0.25) * come)
        .fillPoints(prong, true);
    }
  });
}

/**
 * Feelers climb from the floor to meet the bolt just before it falls, `show`
 * 0 to 1 how strongly: behind whoever stands there, never across a face.
 */
function feelers(fx: Fx, z: Zone, sky: number, k: number, show = 1) {
  const up = smoothstep(0.55, 1, k);
  if (up <= 0) return;
  const fighters = [...fx.fighters()];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + hash(z.id + i) * 0.8,
      d = i ? z.radius * (0.3 + 0.45 * hash(z.id * 3 + i)) : 0,
      x = z.x + Math.cos(a) * d,
      y = z.y + Math.sin(a) * d,
      tall = (y - sky) * (i ? 0.3 : 0.45) * up,
      lean = (i % 2 ? 1 : -1) * tall * 0.16,
      line = feeler({ x, y }, { x: x + lean, y: y - tall }, z.id * 7 + i),
      lay = fx.stand(
        standHidingNoOne(fighters, y, {
          left: Math.min(x, x + lean) - 6,
          right: Math.max(x, x + lean) + 6,
          top: y - tall,
          bottom: y,
        }),
      );
    strokePieces(lay, line, 9, INK, 0.5 * up * show);
    strokePieces(lay, line, 5, mixColour(z.color, WHITE, 0.45), up * show);
  }
}

/** A strike's burn where it lies, and round (0, 0) to be cut once. */
interface Burn {
  here: Piece[];
  still: Piece[];
  /** Its strokes once it has run out, by how wide and whether solid. */
  cut: StillDrawings<string>;
}
const laidAt = (figure: Piece[], x: number, y: number, r: number): Piece[] =>
  figure.map((p) => ({
    ...p,
    a: { x: x + p.a.x * r, y: y + p.a.y * r },
    b: { x: x + p.b.x * r, y: y + p.b.y * r },
  }));
/** All of a burn that has run out, `wide` across: only its colour changes. */
function putBurn(
  g: G,
  z: Zone,
  burn: Burn,
  wide: number,
  color: number,
  alpha: number,
) {
  const solid = alpha > SOLID;
  burn.cut.put(
    g,
    `${wide} ${solid}`,
    z.x,
    z.y,
    alpha,
    (g, alpha, color) =>
      strokePieces(g, burn.still, wide, color, alpha, undefined, solid),
    { color },
  );
}

/** Which side of the cloud its `nth` bolt leaves, and how far out. */
const sideOf = (nth: number) => (nth % 2 ? 1 : -1);

/** One strike: the bolt stands and cools, the flower burns into the floor. */
function strike(scene: Phaser.Scene, z: Zone, storm: Storm) {
  const fx = fxFor(scene),
    { x, y, color: c, radius: r, id } = z,
    nth = storm.fallen.size,
    last = nth >= (z.ability.count ?? 4),
    size = last ? 1.35 : 1 + 0.08 * (nth - 1),
    // Its root is up inside the cloud, which hangs in front of it.
    sky = skyAt(scene, storm.y) - 14,
    side = sideOf(nth),
    bolt = forkedBolt(
      { x: storm.x + side * CLOUD * ROOT, y: sky },
      { x, y },
      fx.lavish ? (last ? 5 : 3) : 1,
      id,
      { x: x + side * BESIDE.x, y: y - BESIDE.y },
    ),
    figure = burnFigure(id, fx.lavish ? 7 : 5),
    // Behind everyone it comes down past, for as long as it stands.
    rear = standHidingNoOne(fx.fighters(), y - BEHIND, reachOf(bolt)),
    burn: Burn = {
      here: laidAt(figure, x, y, r),
      still: laidAt(figure, 0, 0, r),
      cut: new StillDrawings(6),
    };
  storm.charge = 1;
  storm.stays = fx.time + FALLEN;
  fx.shake(last ? 190 : 120, last ? 0.006 : 0.004);
  chips(fx, x, y, c, last);
  const seconds = fx.reduced ? 0.7 : STAYS;
  shotOn(scene)(seconds * 1000, (k) => {
    const t = k * seconds;
    // The mark gives way to the strike, never in one frame: Reduce motion
    // fades the strike in over it.
    const come = fx.reduced ? comesIn(t) : 1,
      mark = givesWay(fx.reduced ? t : t * 2);
    if (mark > 0) {
      warning(faded(fx, mark), z, 1);
      if (fx.lavish) feelers(fx, z, sky, 1, mark);
    }
    lightningFlower(fx, z, burn, t, seconds, come);
    boltStands(fx, bolt, rear, c, size, t, come);
    if (t < 0.1) fx.glow(x, y, 15, PALE, 0.6 * come * (1 - t / 0.1));
    if (t < 0.45)
      fx.glow(x, y, r * 0.75, c, 0.45 * come * (1 - t / 0.45), true);
  });
}

/** What of the court a bolt is drawn over. */
const reachOf = (bolt: Piece[]) => {
  const xs = bolt.flatMap(({ a, b }) => [a.x, b.x]),
    ys = bolt.flatMap(({ a, b }) => [a.y, b.y]);
  return {
    left: Math.min(...xs),
    right: Math.max(...xs),
    top: Math.min(...ys),
    bottom: Math.max(...ys),
  };
};

/**
 * The bolt: ink round it, gold, pale, a white core. It cools and thins to
 * nothing all along at once, its two ends in the cloud and in its burn.
 */
function boltStands(
  fx: Fx,
  bolt: Piece[],
  /** Where on the court it stands. */
  rear: number,
  c: number,
  size: number,
  t: number,
  /** How strongly it shows, 0 to 1. */
  come: number,
) {
  if (t >= OUT) return;
  const g = fx.stand(rear),
    cool = smoothstep(STANDS, OUT, t),
    left = 1 - cool,
    wide = 15 * size * left,
    alpha = come * Math.min(1, wide / HAIR);
  strokePieces(g, bolt, wide + 6 * left, INK, alpha);
  strokePieces(g, bolt, wide, mixColour(c, EMBER, 0.35 * cool), alpha);
  strokePieces(g, bolt, wide * 0.62, PALE, alpha);
  strokePieces(g, bolt, wide * 0.3, WHITE, alpha);
}

/** The burn: it runs out to the true edge, glows, cools and stays a while. */
function lightningFlower(
  fx: Fx,
  z: Zone,
  burn: Burn,
  t: number,
  seconds: number,
  /** How strongly it shows, 0 to 1: with Reduce motion it doesn't run out. */
  come: number,
) {
  const g = fx.floorSolid,
    out = fx.reduced ? 1 : ease(Math.min(1, t / 0.14)),
    stroke = (g: G, wide: number, color: number, alpha: number) =>
      out < 1
        ? strokePieces(g, burn.here, wide, color, alpha, (p) =>
            p.far <= out ? 1 : 0,
          )
        : putBurn(g, z, burn, wide, color, alpha),
    stay = come * (1 - smoothstep(seconds * 0.72, seconds, t)),
    heat = 1 - smoothstep(0.12, BURNS, t),
    white = 1 - smoothstep(0.06, 0.2, t);
  // The floor it hit, lit to its edge as it hits.
  const hit = come * (1 - smoothstep(0.05, 0.42, t));
  if (hit > 0)
    fx.essential(() => {
      g.fillStyle(z.color, 0.3 * hit).fillEllipse(
        z.x,
        z.y,
        z.radius * 2,
        z.radius * 2,
      );
      floorEdge(
        fx,
        z.x,
        z.y,
        z.radius,
        { width: 5, color: PALE, ink: INK },
        hit,
      );
    });
  stroke(g, 9, INK, 0.5 * stay);
  if (heat <= 0) return;
  // White hot, gold, then ember before it is only a burn.
  const glow = mixColour(
    mixColour(DYING, EMBER, Math.min(1, heat * 2.5)),
    mixColour(GOLD, WHITE, white),
    smoothstep(0.35, 0.8, heat),
  );
  if (fx.lavish) stroke(fx.floor, 15, z.color, 0.2 * come * heat);
  stroke(g, 5.4, glow, come * Math.min(1, heat * 2.5));
  if (heat > 0.6) stroke(g, 2, WHITE, come * Math.min(1, (heat - 0.6) * 4));
}

/** Bits of floor thrown up, and sparks that skip away. */
function chips(fx: Fx, x: number, y: number, c: number, last: boolean) {
  fx.burst({
    x,
    y,
    z: 4,
    count: last ? 14 : 8,
    kind: "debris",
    color: [0x4a4660, 0x6d6884, 0x2c2940],
    speed: [70, 210],
    up: [160, 380],
    life: [0.5, 0.9],
    size: [2.4, 4.6],
    grav: 1100,
    bounce: 0.35,
  });
  fx.burst({
    x,
    y,
    z: 8,
    count: last ? 20 : 12,
    kind: "spark",
    // Coloured, not white: they all start on whoever is hit.
    color: [c, GOLD, EMBER],
    speed: [220, 460],
    up: [80, 340],
    life: [0.3, 0.65],
    size: [1, 2],
    grav: 1000,
    bounce: 0.4,
  });
}

/** The storm itself has no area: it keeps its cloud. A bolt warns, then falls. */
function zone(g: G, z: Zone, progress: number) {
  const storm = stormOf(g.scene, z);
  if (z.radius <= 0) return;
  const fx = fxFor(g.scene);
  if (!storm.fallen.has(z.id)) {
    storm.fallen.set(z.id, false);
    storm.to = { x: z.x, y: z.y };
    storm.next = sideOf(storm.fallen.size) * ROOT;
  }
  const life = Math.max(0.01, z.until - (z.born ?? z.until)),
    strikeAt = Math.min(0.99, (z.ability.tickDelay ?? 0.55) / life),
    k = lifeOf(z, progress) / strikeAt;
  if (k >= 1) {
    if (!storm.fallen.get(z.id)) {
      storm.fallen.set(z.id, true);
      strike(g.scene, z, storm);
    }
    return;
  }
  warning(fx, z, k);
  storm.charge = Math.max(storm.charge, 0.75 * k * k);
  if (fx.lavish) feelers(fx, z, skyAt(g.scene, z.y), k);
}

// ───────────── Voltkit calls it ─────────────
/** Charging: static climbs from the floor into the first wisps overhead. */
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
    sky = skyAt(g.scene, y);
  statics(fx, { x, y }, color, k);
  hang(fx, y, x, sky, {
    wide: CLOUD,
    heap: GATHERED * ease(k),
    charge: k * 0.6,
    apart: 0.5 * (1 - k),
    alpha: 0.94 * smoothstep(0, 0.5, k),
    time: fx.reduced ? 0 : now,
  });
  fx.glow(x, y - 30, 22 + k * 24, color, 0.3 + k * 0.4);
}
/**
 * Static that runs up round Voltkit, `k` 0 to 1 charged: each thread its own
 * beat, there and gone softly. `left` 1 to 0: letting go once it is cast.
 */
function statics(fx: Fx, { x, y }: Pt, color: number, k: number, left = 1) {
  const threads = fx.lavish ? 6 : 2;
  for (let i = 0; i < threads; i++) {
    const t = fx.time / 260 + i / threads,
      n = Math.floor(t) * threads + i,
      kk = t % 1,
      a = hash(n) * TAU,
      d = 24 + 26 * hash(n + 0.3),
      px = x + Math.cos(a) * d,
      py = y + FOOT + Math.sin(a) * d * 0.5,
      tall = (24 + 46 * k) * (0.6 + 0.4 * hash(n + 0.7)),
      show = fadeInOut(kk, 0.3, 0.4) * (0.4 + 0.6 * k) * left,
      line = feeler(
        { x: px, y: py },
        { x: px + (x - px) * 0.35, y: py - tall },
        n,
      ),
      // Behind Voltkit, all of them: never across its face.
      lay = fx.stand(Math.min(py, inBackOf(y)));
    strokePieces(lay, line, 5, INK, 0.4 * show);
    strokePieces(lay, line, 3, mixColour(color, WHITE, 0.35), show);
  }
}

/** Let go: one bolt up into the cloud, which lights it and sends it off. */
const cast: NonNullable<FxKit["cast"]>[string] = (
  scene,
  _a,
  x,
  y,
  _angle,
  color,
  shot,
) => {
  const fx = fxFor(scene),
    up = forkedBolt(
      { x: x + 4, y: skyAt(scene, y) - 14 },
      { x, y: y - 34 },
      fx.lavish ? 3 : 1,
      Math.round(x + y),
    );
  fx.ultimate(color, 2200, true);
  fx.shake(200, 0.004);
  fx.burst({
    x,
    y: y - 30,
    z: 20,
    count: 14,
    kind: "spark",
    color: [color, PALE, GOLD],
    angle: -Math.PI / 2,
    spread: 0.9,
    speed: [60, 200],
    up: [260, 520],
    life: [0.35, 0.7],
    size: [0.7, 1.2],
    grav: 700,
  });
  const lasts = fx.reduced ? 220 : 300;
  shot(lasts, (k) => {
    const come = fx.reduced ? comesIn((k * lasts) / 1000) : 1;
    boltStands(fx, up, y - BEHIND, color, 0.75, 0.06 + k * 0.38, come);
    const left = 1 - smoothstep(0, 0.4, k);
    if (left > 0) statics(fx, { x, y }, color, 1, left);
    fx.glow(x, y - 30, 44, PALE, 0.6 * come * (1 - k) ** 2);
  });
};

export const THUNDERSTORM = { windup, cast, zone };
