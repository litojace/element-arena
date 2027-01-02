import type { Ability, Zone } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import { TAU, ease, hash, type G } from "../fx-kits";
import { BandShape } from "../graphics-list/band-shape";
import { clamp01, pop } from "../skins/fx-timing";
import { StillDrawings } from "../graphics-list/still-drawings";
import { clearOfFighters } from "./fighter-spots";
import { warnedAt } from "./floor-edge";
import { hold, type Moment } from "./held";
import { keepFew } from "./keep-few";
import { laidOver } from "./laid-over";
import { settling } from "./settling";
import { SQ, floorRing, landingOf, leaf, onRing, type Pt } from "./solids";
import {
  DRIFT_SIZES,
  FLOWERS,
  driftStretch,
  putDrift,
  putFlower,
  stormPictures,
  type FlowerPlace,
} from "./storm-pictures";
import { DEEP, SHADE, SNOW, WHITE, drift, iceFlower } from "./storm-shapes";

/**
 * Glacelle · Whiteout: "A blizzard at your aim: the first gust freezes, the
 * rest sting." A blizzard has a direction: snow drives across from the left
 * and piles up in drifts along the edge, deepest on the far
 * side. The first gust freezes the edge and the ground at the aim into ice
 * flowers; each gust after it sends a bank of powder across. Then the wind
 * drops, the last flakes settle and it all melts.
 *
 * It comes in gusts, banks of curling ribbons with the floor bare between
 * them, and thins out round every fighter. Drifts and flowers stand
 * among the fighters, no higher than a knee, so nobody is ever lost in it.
 */

/** Seconds it takes to melt. */
const MELTS = 0.8;

/** Its drifts and flowers where they are no pictures: two storms of them. */
const stills = new StillDrawings<string>(100);
const HERE: Pt = { x: 0, y: 0 };

/**
 * How big a thing standing on the edge has grown, 0 to 1, how much wider and
 * higher that is than whole, and as it melts, the share of its height it keeps
 * and how strong it is (settling.ts).
 */
interface Grown {
  share: number;
  wider: number;
  height: number;
  alpha: number;
}
/** One of them: its drawing, and its picture (storm-pictures.ts). */
interface Standing {
  name: string;
  /** What grows on top of a block too, and how far it reaches to each side. A
   * drift is the floor's: the wind blows none up there. */
  rooted?: number;
  draw: (g: G, foot: Pt, share: number, alpha: number) => void;
  put: (g: G, foot: Pt, share: number) => void;
}
/**
 * A drift or a flower as big as it has grown. Once it stands as it will it is
 * a picture. One that grows is drawn anew, but on Low stretched; one that
 * melts is flattened, never narrower, and drawn, since a picture would not
 * fade shape by shape as it does.
 */
function standAt(
  fx: Fx,
  { name, draw, put, rooted }: Standing,
  spot: Pt,
  { share, wider, height, alpha }: Grown,
) {
  const foot =
      rooted === undefined
        ? { ...spot, ground: spot.y, up: 0 }
        : fx.resting(spot, rooted),
    g = fx.restLayer(foot);
  if (share <= 0.02 || alpha <= 0) return;
  if (rooted !== undefined)
    fx.hidesShots({
      ...{ x: foot.x, y: foot.ground, half: rooted * wider },
      high: 2 * rooted * share * height,
    });
  if (height === 1 && alpha === 1) {
    if (fx.lavish && share !== 1) return draw(g, foot, share, alpha);
    if (stormPictures.fits(g)) return put(g, foot, share);
  }
  stills.put(
    g,
    name,
    foot.x,
    foot.y,
    alpha,
    (g, alpha) => draw(g, HERE, 1, alpha),
    { wider, higher: share * height },
  );
}

/** How many points its rim has, and how ragged each is for this storm. */
const RIM = 96;
const rims = keepFew<Float64Array>(8);
/** Tongues of snow the wind has drawn out, of no even size: how deep each. */
const rimOf = (id: number) =>
  rims(`${id}`, () =>
    Float64Array.from({ length: RIM + 1 }, (_, i) => {
      const a = (i / RIM) * TAU;
      return (
        0.13 +
        0.09 * (0.5 + 0.5 * Math.cos(a)) +
        0.05 * Math.sin(a * 5 + id) +
        0.04 * Math.sin(a * 11 + id * 2.3)
      );
    }),
  );
const snow = new BandShape(),
  /** Its shade, where that shows past it. */
  rimShade = new BandShape();

/**
 * The snow lying on the floor: blown in from the edge, deepest on the far
 * side, its rim ragged. The middle is swept clear by the wind, so whoever
 * stands there stands out.
 */
function lying(fx: Fx, z: Zone, cover: number) {
  if (cover <= 0.01) return;
  if (cover < 1) return snowfield(fx.ground, z, z, cover);
  stills.put(fx.ground, `snow ${z.id} ${z.radius}`, z.x, z.y, 1, (g) =>
    snowfield(g, HERE, z, 1),
  );
}
export function snowfield(g: G, at: Pt, z: Zone, cover: number) {
  // Out to the line of its edge: no strip of bare floor between the two.
  const r = z.radius - 1,
    rim = rimOf(z.id),
    shade = { color: SHADE, alpha: 0.8 * cover },
    white = laidOver({ color: SNOW, alpha: 0.9 * cover }, shade),
    /** `more` further in than the snow, and `lower`. */
    inner = (i: number, more: number, lower: number) => {
      const p = onRing(
        at.x,
        at.y,
        r * (1 - (rim[i] + more) * cover),
        (i / RIM) * TAU,
      );
      p.y += lower;
      return p;
    };
  g.fillStyle(DEEP, 0.34 * cover).fillEllipse(at.x, at.y, r * 2, r * 2, 64);
  snow.begin();
  rimShade.begin();
  for (let i = 0; i <= RIM; i++) {
    const out = onRing(at.x, at.y, r, (i / RIM) * TAU),
      edge = inner(i, 0, 0),
      past = inner(i, 0.025, 2);
    snow.add(out.x, out.y, edge.x, edge.y);
    rimShade.add(edge.x, edge.y, past.x, past.y);
  }
  rimShade.fill(g.fillStyle(shade.color, shade.alpha));
  snow.fill(g.fillStyle(white.color, white.alpha));
}

const shape = new BandShape();

/**
 * One ribbon of driven snow from `tail`: slightly slanted, never straight, its
 * front end curling over. It thins to nothing over a fighter and at the edge.
 */
function ribbon(
  fx: Fx,
  fighters: readonly Pt[],
  z: Zone,
  tail: Pt,
  long: number,
  thick: number,
  seed: number,
  alpha: number,
) {
  const n = fx.lavish ? 18 : 10,
    curl = 2.6 + 1.5 * hash(seed + 1),
    slant = 0.12 + 0.14 * hash(seed + 2);
  let { x, y } = tail,
    seen = 0;
  shape.begin();
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      over = clamp01((u - 0.7) / 0.3),
      heading = slant + 0.3 * Math.sin(u * 4.4 + seed) - curl * over ** 1.4,
      // Shorter steps as it curls: a tight hook, not a wide loop.
      step = (long / n) * (1 - 0.45 * over),
      off = Math.hypot(x - z.x, y - z.y) / z.radius,
      half =
        (thick / 2) *
        Math.sin(Math.PI * Math.min(1, 0.03 + u * 0.97)) ** 0.7 *
        clamp01((0.95 - off) / 0.12) *
        (0.12 + 0.88 * clearOfFighters(fighters, x, y));
    seen = Math.max(seen, half);
    shape.add(
      x + Math.sin(heading) * half,
      y - Math.cos(heading) * half,
      x - Math.sin(heading) * half,
      y + Math.cos(heading) * half,
    );
    x += Math.cos(heading) * step;
    y += Math.sin(heading) * step * SQ;
  }
  if (seen < 0.6) return;
  const g = fx.ground;
  g.fillStyle(SHADE, 0.8 * alpha);
  shape.fill(g, 1, 2.4);
  g.fillStyle(SNOW, 0.95 * alpha);
  shape.fill(g);
}

/**
 * The gusts crossing the floor from the left, two or three at a time (fewer on
 * Low): each a loose bank of ribbons, no two of a size, with the floor bare
 * between one gust and the next.
 */
function gusts(fx: Fx, z: Zone, since: number, tick: number, force: number) {
  if (force <= 0.02) return;
  const every = tick * (fx.lavish ? 1.5 : 2),
    crosses = tick * 3.2,
    ribbons = fx.lavish ? 7 : 4,
    fighters = [...fx.fighters()],
    last = Math.floor(since / every);
  for (let b = last; (since - b * every) / crosses < 1; b--) {
    const k = (since - b * every) / crosses;
    for (let i = 0; i < ribbons; i++) {
      const s = z.id * 3 + b * 41 + i * 7.7,
        v = ((i + 0.15 + 0.7 * hash(s)) / ribbons) * 1.7 - 0.85,
        long = z.radius * (0.3 + 0.45 * hash(s + 3) ** 1.5),
        // Ahead in the middle, where nothing slows it, and ragged.
        front = k * 2.5 - 1.1 - 0.25 * v * v + 0.26 * (hash(s + 5) - 0.5);
      ribbon(
        fx,
        fighters,
        z,
        { x: z.x + front * z.radius - long, y: z.y + v * z.radius },
        long,
        4.5 + 10 * hash(s + 6) ** 1.6,
        s,
        force * smoothstep(0, 0.12, k) * (1 - smoothstep(0.85, 1, k)),
      );
    }
  }
}

/** The flakes its wind-up brings, and what tells one flake from another. */
const FIRST = 12,
  FLAKES = 5;
/**
 * Snow in the air inside the storm's own ground, driven to the right: the
 * first flakes are the wind-up's, still flying, and `more` 0 to 1 is how far
 * the others have come in.
 */
function driven(
  fx: Fx,
  at: Pt,
  r: number,
  now: number,
  force: number,
  count = FIRST,
  more = 0,
) {
  if (force <= 0.02) return;
  const g = fx.solid,
    fighters = [...fx.fighters()];
  for (let i = 0; i < count; i++) {
    const seed = FLAKES,
      v = hash(seed + i) * 1.84 - 0.92,
      wide = Math.sqrt(1 - v * v),
      far = hash(seed + i * 3.1),
      k = (now / (620 + 460 * far) + hash(seed + i * 7.3)) % 1,
      x = at.x + (k * 2 - 1) * wide * r,
      // Each on its own wavering way, as light things fly.
      y = at.y + v * r - (6 + 50 * far) + k * 22 + 5 * Math.sin(k * 9 + i),
      long = i % 4 ? 0 : 14 + 20 * far,
      // Only over the storm's own ground, the whole length of it.
      off = Math.hypot(x - long - at.x, y - at.y) / r,
      shown =
        Math.sin(k * Math.PI) ** 0.7 *
        clamp01((1 - off) / 0.12) *
        force *
        (i < FIRST ? 1 : more) *
        (0.2 + 0.8 * clearOfFighters(fighters, x, y));
    // A dark edge under each, or white would be lost on the snow.
    if (!long) {
      const size = 2 + 2.6 * hash(seed + i * 5.9) ** 2;
      g.fillStyle(DEEP, 0.55 * shown).fillCircle(x, y, size + 1.2);
      g.fillStyle(WHITE, shown).fillCircle(x, y, size);
      continue;
    }
    const thin = 1.6 + far;
    leaf(
      g,
      { x: x - long, y: y - 5 },
      { x: x + 1.5, y: y + 1 },
      thin + 1.3,
      DEEP,
      0.5 * shown,
      0,
    );
    leaf(g, { x: x - long, y: y - 5 }, { x, y }, thin, WHITE, shown, 0);
  }
}

/** The bank of powder a gust pushes across, `k` 0 to 1 of the way. */
function powder(fx: Fx, z: Zone, k: number, strength: number) {
  if (k <= 0 || k >= 1) return;
  const puffs = fx.lavish ? 7 : 4,
    fighters = [...fx.fighters()];
  for (let i = 0; i < puffs; i++) {
    const v = ((i + 0.5) / puffs) * 1.6 - 0.8,
      wide = Math.sqrt(1 - v * v),
      // Its front bows out where nothing slows it.
      x = z.x + (k * 2 - 1 - 0.18 * v * v) * wide * z.radius,
      y = z.y + v * z.radius - 8;
    fx.soft(
      x,
      y,
      z.radius * 0.24,
      SNOW,
      strength * Math.sin(k * Math.PI) * 0.5 * clearOfFighters(fighters, x, y),
      0.7,
    );
  }
}

/** Its true edge: at the server's radius, drawn whatever the level. */
function edge(fx: Fx, at: Pt, r: number, color: number, shown: number) {
  fx.essential(() => {
    fx.floorSolid
      .fillStyle(color, 0.12 * shown)
      .fillEllipse(at.x, at.y, r * 2, r * 2, 64);
    floorRing(fx.floorSolid, at, r, 7, DEEP, 0.6 * shown);
    floorRing(fx.floorSolid, at, r, 3, mixColour(color, WHITE, 0.6), shown);
  });
}

export function whiteoutWindup(
  g: G,
  a: Ability,
  x: number,
  y: number,
  angle: number,
  aimX: number,
  aimY: number,
  color: number,
  k: number,
) {
  const fx = fxFor(g.scene),
    at = landingOf(a, x, y, angle, aimX, aimY),
    begun = warnedAt(k);
  edge(fx, at, a.radius, color, begun);
  driven(fx, at, a.radius, fx.reduced ? 0 : fx.time, 0.7 * k);
  // Glacelle breathes the cold in: flakes drawn to her from all round.
  if (fx.reduced) return;
  for (let i = 0; i < 9; i++) {
    const in_ = (k * 1.6 + hash(i)) % 1,
      a0 = i * 2.4 + in_ * 1.6,
      d = 58 * (1 - in_) + 12,
      p = { x: x + Math.cos(a0) * d, y: y - 20 + Math.sin(a0) * d * SQ },
      // Clearer as it nears, and gone as it is breathed in.
      shown = begun * in_ * Math.min(1, (1 - in_) * 6);
    fx.solid
      .fillStyle(DEEP, 0.4 * shown)
      .fillCircle(p.x, p.y, 3.6)
      .fillStyle(WHITE, shown)
      .fillCircle(p.x, p.y, 2.6);
  }
}

/** Where the storm is in its life, for what stands on its edge. */
interface Storm {
  piled: number;
  frozen: number;
  left: number;
}
/** One thing on the edge or at the middle: where it is from there. */
interface Thing {
  off: Pt;
  draw: (fx: Fx, foot: Pt, storm: Storm) => void;
}
const layouts = keepFew<Thing[]>(8);
/** How long a drift is, `share` of its height piled up: from one spot. */
const spread = (share: number) => Math.min(1, share * 3);

/** Everything standing on the storm's edge and at its middle. */
function standing(fx: Fx, z: Zone, storm: Storm) {
  const name = `${z.id} ${z.radius} ${z.color} ${fx.lavish}`,
    things = layouts(name, () => layOut(z, fx.lavish));
  for (const { off, draw } of things)
    draw(fx, { x: z.x + off.x, y: z.y + off.y }, storm);
}

/** What stands there, the furthest first. */
function layOut({ id, radius: r, color }: Zone, lavish: boolean): Thing[] {
  const rich = lavish ? "lush" : "sparse",
    drifts = DRIFT_SIZES[rich],
    flowers = lavish ? 11 : 7,
    things: Thing[] = [];
  drifts.forEach(({ w, h, steps }, i) => {
    const a = ((i + 0.3 * hash(id + i)) / drifts.length) * TAU,
      wide = w * driftStretch(r),
      thing: Standing = {
        name: `drift ${wide} ${h} ${steps}`,
        draw: (g, foot, share, alpha) =>
          drift(g, foot, wide * spread(share), h * share, alpha, steps),
        put: (g, foot, share) =>
          putDrift(g, foot, rich, i, r * spread(share), share),
      };
    things.push({
      off: onRing(0, 0, r * (0.93 + 0.04 * hash(i * 3)), a),
      draw: (fx, foot, { piled, left }) => {
        const wider = spread(piled);
        standAt(fx, thing, foot, { share: piled, wider, ...settling(left) });
      },
    });
  });
  const flower = (
    off: Pt,
    place: FlowerPlace,
    /** Each storm begins with another of them. */
    n: number,
    grown: (storm: Storm) => number,
  ) => {
    const { size, seed } = FLOWERS[place][n],
      thing: Standing = {
        name: `flower ${size} ${seed} ${color}`,
        rooted: size / 2,
        draw: (g, foot, share, alpha) =>
          iceFlower(g, foot, size * share, seed, color, alpha),
        put: (g, foot, share) => putFlower(g, foot, place, n, share, color),
      };
    things.push({
      off,
      draw: (fx, foot, storm) => {
        const share = grown(storm);
        standAt(fx, thing, foot, {
          ...{ share, wider: share },
          ...settling(storm.left),
        });
      },
    });
  };
  for (let i = 0; i < flowers; i++) {
    const a = ((i + 0.5) / flowers) * TAU + hash(id + i * 9) * 0.3,
      off = onRing(0, 0, r * 0.955, a);
    off.y += 3;
    flower(off, "edge", (i + id) % FLOWERS.edge.length, ({ frozen }) =>
      pop(clamp01(frozen * 1.6 - (0.6 * i) / flowers)),
    );
  }
  // Round the feet of whoever it was aimed at: low, and never over them.
  FLOWERS.middle.forEach((_, i, { length }) =>
    flower(
      onRing(0, 18, 39, (i / length) * TAU + 0.3),
      "middle",
      (i + id) % length,
      ({ frozen }) => pop(frozen),
    ),
  );
  return things.sort((p, q) => p.off.y - q.off.y);
}

/** Frost running out over the floor from the middle as it freezes. */
function frost(fx: Fx, z: Zone, k: number, alpha: number) {
  if (k <= 0 || alpha <= 0) return;
  const g = fx.floorSolid,
    turned = hash(z.id);
  // Six arms, evenly apart: it is a snowflake.
  for (let i = 0; i < 6; i++) {
    const a = ((i + turned) / 6) * TAU,
      // From nothing: how far out it has run, and how far it will.
      out = ease(k),
      // Short of the snow piled up along the edge.
      long = z.radius * 0.6 * out,
      q = onRing(z.x, z.y, 30 * out + long, a);
    // Needles of ice that all grow out of one spot, each to a point.
    leaf(g, z, q, 2.2, WHITE, 0.9 * alpha, 0.9);
    for (const share of [0.35, 0.6, 0.82]) {
      const from = onRing(z.x, z.y, 30 * out + long * share, a);
      for (const side of [-1, 1]) {
        const to = {
          x: from.x + Math.cos(a + side * 0.8) * 24 * (1.1 - share) * k,
          y: from.y + Math.sin(a + side * 0.8) * 24 * (1.1 - share) * k,
        };
        leaf(g, from, to, 1.6, WHITE, 0.8 * alpha);
      }
    }
  }
}

function drawStorm(fx: Fx, { held: z, age, gone }: Moment<Zone>) {
  const { tickDelay = 0.3, tickInterval = 0.45 } = z.ability,
    now = fx.reduced ? 0 : fx.time,
    since = age - tickDelay,
    left = 1 - smoothstep(0.25, 1, gone),
    calm = 1 - smoothstep(0, 0.45, gone),
    frozen = fx.reduced ? Number(since >= 0) : clamp01(since / 0.35),
    beat = since < 0 ? 1 : clamp01((since % tickInterval) / tickInterval),
    first = since >= 0 && since < tickInterval;
  lying(fx, z, smoothstep(0, 0.8, age) * left);
  gusts(
    fx,
    z,
    fx.reduced ? tickInterval * 1.6 : since,
    tickInterval,
    smoothstep(0, 0.4, age) * calm,
  );
  if (calm > 0) edge(fx, z, z.radius, z.color, calm);
  frost(fx, z, frozen, 0.8 * left * (1 - smoothstep(0.45, 1, since)));
  standing(fx, z, {
    piled: 0.25 * smoothstep(0, 0.3, age) + 0.75 * smoothstep(0, 1.6, age),
    frozen,
    left,
  });
  driven(
    fx,
    z,
    z.radius,
    now,
    Math.min(1, 0.7 + age) * calm * (since < 0 ? 1 : 1 - 0.25 * beat),
    fx.lavish ? 52 : 14,
    fx.reduced ? 1 : smoothstep(0, 0.35, age),
  );
  if (!gone && !fx.reduced) powder(fx, z, beat, first ? 1 : 0.7);
}

/** The zone, held while the server keeps it. */
export function whiteout(g: G, z: Zone, progress: number) {
  const fx = fxFor(g.scene),
    { duration, tickDelay = 0.3 } = z.ability;
  if (progress * duration >= tickDelay)
    fx.trail(`whiteout${z.id}`, 999, () => {
      fx.ultimate(z.color, 850);
      fx.shake(240, 0.006);
      // Ice thrown up along the edge as it freezes.
      for (let i = 0; i < (fx.lavish ? 11 : 6); i++)
        fx.burst({
          ...onRing(z.x, z.y, z.radius * 0.95, (i / 11) * TAU),
          z: 6,
          count: 2,
          kind: "debris",
          color: [WHITE, SHADE, z.color],
          speed: [30, 110],
          up: [110, 260],
          life: [0.45, 0.8],
          size: [1.6, 3.2],
          grav: 1000,
          bounce: 0.35,
        });
    });
  hold(g.scene, `whiteout:${z.id}`, z, MELTS, drawStorm);
}
