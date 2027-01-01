import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import { GARDEN_LEFT } from "../floor-marks/looks/plant";
import { TAU, ease, hash, lifeOf, type G, type Shot } from "../fx-kits";
import { BandShape } from "../graphics-list/band-shape";
import { clamp01, easeIn, pop } from "../skins/fx-timing";
import { StillDrawings } from "../graphics-list/still-drawings";
import { warnedAt } from "./floor-edge";
import { bedOfTurf } from "./garden-bed";
import { fern, flowerHead, flowerWidth, tuft } from "./garden-plants";
import { GARDEN } from "./garden-tones";
import { BLOOMS, HEDGE, putBed, putFlower, putHedge } from "./garden-pictures";
import { settling } from "./settling";
import { floorRing, landingOf, onRing, type Pt } from "./solids";

/**
 * Mossloth · Overgrowth: "Grow a whole garden." Turf spreads from the middle
 * out to a hedge on the very edge of what it hurts; grass and ferns push up
 * behind it and coral flowers open one after another, the last as the
 * garden's time runs out. Then it snaps shut: thorn vines whip up out of the
 * ground it covers, curl over and wither with it.
 *
 * It stands among the fighters (`fx.stand`): behind those in front of it.
 * The edge and the last second's warning are in `fx.essential`.
 */
const {
  ink: INK,
  turf: TURF,
  leaf: LEAF,
  lit: LIT,
  soil: SOIL,
  coral: CORAL,
} = GARDEN;
const LIME = 0xe2ffa6;

/** Low's grass. */
const stills = new StillDrawings<string>(60);
const HERE: Pt = { x: 0, y: 0 };

/** Where a plant stands: angle, share of the way out, and its own number. */
interface Spot {
  a: number;
  d: number;
  n: number;
}
/** `n` spots spread evenly over a round bed, the furthest back first. */
const bed = (n: number, from: number, to: number, turn: number): Spot[] =>
  Array.from({ length: n }, (_, i) => ({
    a: turn + i * 2.39996 + hash(i + turn) * 0.5,
    d: Math.sqrt(from ** 2 + (to ** 2 - from ** 2) * ((i + 0.5) / n)),
    n: i,
  })).sort((p, q) => Math.sin(p.a) * p.d - Math.sin(q.a) * q.d);
const hedgeOf = (n: number): Spot[] =>
  Array.from({ length: n }, (_, i) => ({ a: (i * TAU) / n, d: 1, n: i })).sort(
    (p, q) => Math.sin(p.a) - Math.sin(q.a),
  );

type Plant = Spot & { kind: "tuft" | "fern" | "bloom" | "hedge" };
/** The whole garden, back to front: the same every time it is grown. */
const planted = (tufts: number, ferns: number, hedge: number): Plant[] => {
  const as = (kind: Plant["kind"], spots: Spot[]) =>
    spots.map((s) => ({ ...s, kind }));
  return [
    ...as("tuft", bed(tufts, 0.1, 0.9, 0.4)),
    ...as("fern", bed(ferns, 0.34, 0.86, 1.9)),
    ...as("bloom", bed(BLOOMS, 0.26, 0.84, 3.1)),
    ...as("hedge", hedgeOf(hedge)),
  ].sort((p, q) => Math.sin(p.a) * p.d - Math.sin(q.a) * q.d);
};
const LUSH = planted(64, 9, HEDGE.lush);
/** Low and Reduce motion: the edge and the flowers, less grass. */
const SPARSE = planted(22, 0, HEDGE.sparse);

/** On Low a tuft is drawn once and grows by stretching: it doesn't sway. */
function stillTuft(g: G, at: Pt, n: number, up: number, alpha = 1) {
  if (up <= 0.02) return;
  stills.put(
    g,
    `tuft ${n}`,
    at.x,
    at.y,
    alpha,
    (g, alpha) => tuft(g, HERE, n, 1, 0, alpha),
    { higher: up },
  );
}

/** A coral flower on its stem, `open` 0 a bud to 1 in full bloom. */
function bloom(
  g: G,
  at: Pt,
  n: number,
  up: number,
  /** On its way down its stem goes under; the flower keeps its size. */
  height: number,
  open: number,
  sway: number,
  alpha = 1,
) {
  if (up <= 0.05) return;
  const h = (15 + hash(n * 5) * 9) * up * height,
    top = { x: at.x + sway, y: at.y - h },
    r = flowerWidth(open) * up;
  g.lineStyle(4, INK, 0.8 * alpha).lineBetween(at.x, at.y, top.x, top.y);
  g.lineStyle(2.2, LEAF, alpha).lineBetween(at.x, at.y, top.x, top.y);
  // Between buds that open and flowers that wilt it only sways on its stem.
  if (up === 1 && alpha === 1 && (open === 0 || open === 1))
    putFlower(g, top, n, open);
  else flowerHead(g, top, n, r, open, alpha);
}
/** How far the garden has spread when its hedge starts to rise. */
export const HEDGE_FROM = 0.4;
/**
 * How far out its turf is, a share of the bed: at the hedge's foot by the time
 * the hedge rises, so no bare floor shows between the two.
 */
export const turfOut = (spread: number) => Math.min(1, spread * 2.4);
/** How large a clump of the hedge is round a bed `r` wide, of `n` clumps. */
export const clumpSize = (r: number, n: number) => ((r * TAU) / n) * 0.66;

/** How the garden stands this moment. */
interface Growth {
  /** How far out it has spread, 0 to 1. */
  spread: number;
  /** Its flowers: the first opens at 0, the last at 1. */
  bloom: number;
  /** Going back into the ground, 0 to 1. */
  wilt: number;
  /** The hedge's own way down: it stands only while the ground does something. */
  hedgeDown: number;
  now: number;
}
function drawGarden(fx: Fx, at: Pt, r: number, s: Growth) {
  // Going, all of it settles and then fades, at its own width.
  const { height, alpha } = settling(1 - s.wilt),
    hedgeGoes = settling(1 - s.hedgeDown);
  if (alpha === 1) putBed(fx, at, r * turfOut(s.spread));
  else bedOfTurf(fx.ground, at, r, alpha);
  // The hedge's shade on the floor, to the lower right.
  floorRing(
    fx.floorSolid,
    { x: at.x + 5, y: at.y + 5 },
    r - 4,
    14,
    INK,
    0.24 * (1 - s.hedgeDown) * clamp01((s.spread - 0.8) / 0.2),
  );
  const plants = fx.lavish ? LUSH : SPARSE,
    size = clumpSize(r, fx.lavish ? HEDGE.lush : HEDGE.sparse);
  for (const p of plants) {
    const grown =
        p.kind === "hedge"
          ? (s.spread - HEDGE_FROM) / (1 - HEDGE_FROM)
          : (s.spread * 1.25 - p.d) / 0.25,
      up =
        p.kind === "hedge" ? pop(smoothstep(0, 1, grown)) : pop(clamp01(grown)),
      high = up * height;
    if (up <= 0.02) continue;
    const inset = p.kind === "hedge" ? r - size * 1.05 : r * p.d,
      foot = onRing(at.x, at.y, inset, p.a);
    // The turf lies under a block, so nothing grows out of its front or top.
    // The hedge marks the edge: what of it is taller is seen behind the block.
    if (p.kind !== "hedge" && fx.resting(foot).up) continue;
    const g = fx.stand(foot.y),
      sway = Math.sin(s.now / 420 + p.n * 1.7 + foot.x / 60) * 2.4;
    if (p.kind === "tuft" && !fx.lavish) stillTuft(g, foot, p.n, high, alpha);
    else if (p.kind === "tuft") tuft(g, foot, p.n, high, sway, alpha);
    else if (p.kind === "fern") fern(g, foot, p.n, high, sway, alpha);
    // Small, a clump is a small bush, not a big one pressed flat.
    else if (p.kind === "hedge")
      putHedge(fx, foot, p.n, size, {
        wide: Math.min(1, 0.05 + 1.3 * up),
        high: up * hedgeGoes.height,
        alpha: hedgeGoes.alpha,
      });
    else {
      const turn = p.n / BLOOMS,
        open = pop(clamp01((s.bloom - turn * 0.85) / 0.15));
      bloom(g, foot, p.n, up, height, open, sway * 0.7, alpha);
    }
  }
}

/** Charging: the bed's edge, and shoots coming through along it. */
export function gardenWindup(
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
    r = a.radius;
  fx.essential(() =>
    edge(fx, at, r, color, SOWN * warnedAt(k), 0, warnedAt(k)),
  );
  shoots(fx, at, r, (i) => ease(clamp01(k * 1.6 - hash(i) * 0.6)));
}

/** Young shoots all along the edge: the hedge grows out of them. */
function shoots(fx: Fx, at: Pt, r: number, up: (i: number) => number) {
  for (let i = 0; i < 40; i++) {
    const p = onRing(at.x, at.y, r - 4, (i * TAU) / 40);
    if (fx.lavish) tuft(fx.stand(p.y), p, i, 0.75 * up(i), 0);
    else stillTuft(fx.stand(p.y), p, i, 0.75 * up(i));
  }
}

/** How dark the ground is where it will grow. */
const SOWN = 0.24;
/** The ground it covers, at its real edge, and how near its end is. */
function edge(
  fx: Fx,
  at: Pt,
  r: number,
  color: number,
  fill: number,
  closing: number,
  shown = 1,
) {
  const g = fx.floorSolid;
  if (fill > 0)
    g.fillStyle(SOIL, fill).fillEllipse(at.x, at.y, r * 2, r * 2, 64);
  floorRing(g, at, r, 7, INK, 0.55 * shown);
  floorRing(
    g,
    at,
    r,
    3 + closing * 3,
    mixColour(mixColour(color, LIT, 0.4), LIME, closing),
    0.95 * shown,
  );
}

/** The garden while it grows. */
export function garden(g: G, z: Zone, progress: number, now: number) {
  const fx = fxFor(g.scene),
    k = lifeOf(z, progress),
    at = { x: z.x, y: z.y },
    spread = ease(clamp01(k / 0.2)),
    closing = clamp01((k - 0.6) / 0.4);
  if (spread < 1)
    shoots(fx, at, z.radius, () => 1 - smoothstep(0.7, 1, spread));
  drawGarden(fx, at, z.radius, {
    spread,
    bloom: clamp01((k - 0.14) / 0.8),
    wilt: 0,
    hedgeDown: 0,
    now,
  });
  // The ground's shade goes as the turf comes over it.
  const sown = SOWN * (1 - smoothstep(0.1, 0.6, spread));
  fx.essential(() => edge(fx, at, z.radius, z.color, sown, closing));
  // The vines are on their way before they snap.
  const late = (z.until - (z.born ?? z.until - z.ability.duration)) * (1 - k);
  vines(fx, at, z.radius, () => PEEKS * easeIn(clamp01(1 - late / PEEKING)));
  // Pollen off the open flowers.
  if (fx.lavish && k > 0.25)
    fx.trail(`pollen${z.id}`, 0.13, () => {
      const p = onRing(
        z.x,
        z.y,
        z.radius * 0.85 * Math.sqrt(Math.random()),
        Math.random() * TAU,
      );
      fx.burst({
        ...p,
        z: 18,
        count: 1,
        kind: "mote",
        color: [0xffe38a, CORAL],
        speed: [4, 16],
        up: [18, 40],
        life: [0.8, 1.3],
        size: [1.2, 2],
        drag: 0.6,
      });
    });
}

/**
 * How far out the vines are as they strike, and how long they take to get
 * there (s): whoever is hurt is hurt by vines they see, not by stubs.
 */
const PEEKS = 0.8,
  PEEKING = 0.3;
const stem = new BandShape();
/** All the vines, each `up` out of the ground. */
function vines(fx: Fx, at: Pt, r: number, up: (v: Spot) => number, alpha = 1) {
  for (const v of VINES) {
    if (!fx.lavish && v.n % 2) continue;
    const foot = onRing(at.x, at.y, r * v.d, v.a);
    thornVine(
      fx.stand(foot.y),
      foot,
      (Math.cos(v.a) > 0 ? -1 : 1) * (34 + 20 * Math.abs(Math.cos(v.a))),
      (v.d > 0.6 ? 74 : 56) + hash(v.n) * 14,
      up(v),
      alpha,
    );
  }
}
/** A thorn vine: out of the ground, up, and over toward the middle. */
export function thornVine(
  g: G,
  foot: Pt,
  inward: number,
  high: number,
  k: number,
  alpha: number,
) {
  if (k <= 0.01 || alpha <= 0) return;
  // Hardly out of the ground, it is slender and its thorns are small.
  const stout = Math.min(1, k * 3);
  // The soil it broke open.
  const torn = Math.min(1, k * 3);
  g.fillStyle(SOIL, alpha).fillEllipse(foot.x, foot.y, 30 * torn, 13 * torn);
  g.fillStyle(mixColour(SOIL, 0x9c7a4a, 0.4), alpha).fillEllipse(
    foot.x - 2,
    foot.y - 2,
    22 * torn,
    8 * torn,
  );
  const n = 11,
    at = (t: number): Pt => ({
      // Leaning out first, then up, over, and curling back under at its tip.
      x:
        foot.x +
        inward *
          (1.25 * t * t -
            0.42 * Math.sin(t * Math.PI) -
            1.1 * Math.max(0, t - 0.72)),
      y: foot.y - 1 - high * Math.sin(t * 2.5),
    }),
    pts = Array.from({ length: n }, (_, i) => at((i / (n - 1)) * k)),
    tube = (w0: number, w1: number, color: number, dx = 0) => {
      stem.begin();
      pts.forEach((p, i) => {
        const q = pts[Math.min(n - 1, i + 1)],
          o = pts[Math.max(0, i - 1)],
          long = Math.max(0.01, Math.hypot(q.x - o.x, q.y - o.y)),
          t = i / (n - 1),
          // It ends in a point, the ink round it too.
          w = (w0 + (w1 - w0) * t) * Math.min(1, (1 - t) * 4) * stout,
          out = ((q.y - o.y) / long) * w,
          up = ((q.x - o.x) / long) * w;
        stem.add(p.x + dx - out, p.y + up, p.x + dx + out, p.y - up);
      });
      g.fillStyle(color, alpha);
      stem.fill(g);
    };
  tube(7.6, 2.8, INK);
  for (let i = 2; i < n - 1; i += 2) {
    const p = pts[i],
      side = i % 4 ? 1 : -1,
      w = 6 * (1 - i / n) + 3,
      s = stout;
    g.fillStyle(INK, alpha).fillTriangle(
      p.x,
      p.y - 5 * s,
      p.x,
      p.y + 5 * s,
      p.x + side * (w + 8) * s,
      p.y - 5 * s,
    );
    g.fillStyle(CORAL, alpha).fillTriangle(
      p.x,
      p.y - 3 * s,
      p.x,
      p.y + 3 * s,
      p.x + side * (w + 5) * s,
      p.y - 4 * s,
    );
  }
  tube(5.8, 1.5, TURF);
  tube(1.9, 0.6, LIT, -1.4);
}
/** Where the vines come up: a ring near the hedge, a few further in. */
const VINES: Spot[] = [
  ...Array.from({ length: 11 }, (_, n) => ({
    a: (n * TAU) / 11 + 0.2,
    d: 0.84,
    n,
  })),
  ...Array.from({ length: 6 }, (_, n) => ({
    a: (n * TAU) / 6 + 0.55,
    d: 0.42,
    n: n + 11,
  })),
].sort((p, q) => Math.sin(p.a) * p.d - Math.sin(q.a) * q.d);

/** How far out leaves and flowers lie once the turf has gone, of its reach. */
const STREWN = 0.8;
/**
 * The vines going back at `k` of that last moment: how far up they still are,
 * and how solid. They are under before the ground they came up through has
 * gone, and faded while they are vines: their last stubs would be twigs.
 */
export function goingUnder(k: number) {
  const under = smoothstep(0.42, 0.74, k);
  return { up: 1 - under, alpha: 1 - smoothstep(0.2, 0.7, under) };
}
/** Its last moment: the vines whip up and root whoever is still on it. */
export function gardenSnap(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  _color: number,
  shot: Shot,
) {
  const fx = fxFor(scene),
    r = a.radius,
    at = { x, y };
  fx.shake(200, 0.006);
  // Under the turf until that has gone (0.95 s).
  fx.mark({ look: GARDEN_LEFT, x, y, r: r * STREWN, life: 2.9 });
  // Petals and torn leaves thrown up as the ground opens.
  for (const v of VINES)
    fx.burst({
      ...onRing(x, y, r * v.d, v.a),
      z: 4,
      count: 2,
      kind: "debris",
      color: [CORAL, LEAF, SOIL],
      speed: [20, 90],
      up: [140, 300],
      life: [0.5, 0.85],
      size: [1.8, 3.2],
      grav: 900,
      bounce: 0.2,
    });
  shot(fx.reduced ? 460 : 950, (k) => {
    drawGarden(fx, at, r, {
      spread: 1,
      bloom: 1,
      wilt: smoothstep(0.35, 1, k),
      hedgeDown: smoothstep(0, 0.32, k),
      now: 0,
    });
    fx.essential(() => {
      const lit = 1 - smoothstep(0, 0.28, k);
      floorRing(fx.floorSolid, at, r, 6, LIME, lit);
    });
    const { up: standing, alpha } = goingUnder(k);
    const whipped = (v: Spot) =>
      PEEKS + (1 - PEEKS) * ease(clamp01((k - 0.02 * hash(v.n)) / 0.08));
    vines(fx, at, r, (v) => whipped(v) * standing, alpha);
  });
}
