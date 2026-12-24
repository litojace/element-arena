import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { fxFor, type Fx } from "../fx-engine";
import { TAU, ease, hash, lifeOf, type G, type Shot } from "../fx-kits";
import { BandShape } from "../graphics-list/band-shape";
import { clamp01, pop } from "../skins/fx-timing";
import { StillDrawings } from "../graphics-list/still-drawings";
import { laidOver } from "./laid-over";
import {
  SQ,
  floorArc,
  floorRing,
  landingOf,
  leaf,
  onRing,
  type Pt,
} from "./solids";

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
const SOIL = 0x2b3b22;
const TURF = 0x3f8a43;
const LEAF = 0x5cb552;
const LIT = 0xa8e07a;
const INK = 0x16301d;
const CORAL = 0xff7d68;
const LIME = 0xe2ffa6;

/** The hedge's clumps, two sizes of it, the flowers' heads, a bed, Low's grass. */
const stills = new StillDrawings<string>(260);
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

/** The hedge is a low border: fighters walk over it, so it is no wall. */
const LOW = 0.6;
/** How many flowers open, one after another. */
const BLOOMS = 11;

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
const LUSH = planted(64, 9, 54);
/** Low and Reduce motion: the edge and the flowers, less grass. */
const SPARSE = planted(22, 0, 40);

/** A blade of grass, a frond: broad at its foot, bent by `lean`. */
function blade(
  g: G,
  at: Pt,
  w: number,
  h: number,
  lean: number,
  color: number,
  alpha: number,
) {
  const { x, y } = at,
    // Its two shoulders, the left one a little higher.
    lx = x - w * 0.7 + lean * 0.3,
    ly = y - h * 0.55,
    rx = x + w * 0.7 + lean * 0.3,
    ry = y - h * 0.5;
  // Hundreds are drawn a frame: triangles, where a path would have to be cut.
  g.fillStyle(color, alpha)
    .fillTriangle(x - w, y, lx, ly, x + w, y)
    .fillTriangle(lx, ly, rx, ry, x + w, y)
    .fillTriangle(lx, ly, x + lean, y - h, rx, ry);
}

function tuft(g: G, at: Pt, n: number, up: number, sway: number, alpha = 1) {
  const h = (11 + hash(n) * 7) * up,
    tone = mixColour(TURF, LEAF, hash(n * 3));
  blade(g, { x: at.x, y: at.y + 1 }, 6, h + 2, sway, INK, 0.45 * alpha);
  blade(g, { x: at.x - 3, y: at.y }, 2.6, h * 0.8, sway - 5, tone, alpha);
  blade(g, { x: at.x + 3, y: at.y }, 2.6, h * 0.75, sway + 6, tone, alpha);
  blade(g, at, 2.6, h, sway, mixColour(tone, LIT, 0.45), alpha);
}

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

function fern(g: G, at: Pt, n: number, up: number, sway: number, alpha = 1) {
  for (const [side, high] of [
    [-1.5, 0.55],
    [1.5, 0.55],
    [-0.8, 0.85],
    [0.8, 0.85],
    [0, 1],
  ]) {
    const h = (30 + hash(n) * 8) * high * up,
      lean = side * 17 * up + sway;
    blade(g, at, 5.4, h + 2.5, lean * 1.05, INK, 0.75 * alpha);
    blade(
      g,
      at,
      3.8,
      h,
      lean,
      mixColour(TURF, LIT, 0.25 + 0.2 * (side < 0 ? 1 : 0)),
      alpha,
    );
  }
}

/** A coral flower on its stem, `open` 0 a bud to 1 in full bloom. */
function bloom(
  g: G,
  at: Pt,
  n: number,
  up: number,
  open: number,
  sway: number,
  alpha = 1,
) {
  if (up <= 0.05) return;
  const h = (15 + hash(n * 5) * 9) * up,
    top = { x: at.x + sway, y: at.y - h },
    r = (3.5 + 8.5 * open) * up;
  g.lineStyle(4, INK, 0.8 * alpha).lineBetween(at.x, at.y, top.x, top.y);
  g.lineStyle(2.2, LEAF, alpha).lineBetween(at.x, at.y, top.x, top.y);
  // Between buds that open and flowers that wilt it only sways on its stem.
  if (up === 1 && (open === 0 || open === 1))
    stills.put(g, `bloom ${n} ${open}`, top.x, top.y, alpha, (g, alpha) =>
      flowerHead(g, { x: 0, y: 0 }, n, r, open, alpha),
    );
  else flowerHead(g, top, n, r, open, alpha);
}
/** The flower itself, `r` wide, its middle at `top`. */
function flowerHead(
  g: G,
  top: Pt,
  n: number,
  r: number,
  open: number,
  alpha: number,
) {
  const petals = (grow: number, color: number, dy: number) => {
    g.fillStyle(color, alpha);
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6 + n;
      g.fillCircle(
        top.x + Math.cos(a) * r * 0.62,
        top.y + dy + Math.sin(a) * r * 0.5,
        r * 0.46 + grow,
      );
    }
  };
  petals(1.8, 0x6d2436, 0.6);
  petals(0, mixColour(CORAL, 0x9c3350, 0.35), 0.8);
  petals(-0.6, CORAL, -0.7);
  if (open > 0.3) {
    g.fillStyle(0x8a4a1c, alpha).fillEllipse(top.x, top.y, r * 0.82, r * 0.66);
    g.fillStyle(0xffd65a, alpha).fillEllipse(
      top.x - 0.5,
      top.y - 0.8,
      r * 0.64,
      r * 0.5,
    );
  }
}

/** A clump's leaves: which way each points, how far out, and its tone. */
const LEAVES = [
  [-2.8, 0.7, 0],
  [-0.35, 0.7, 0],
  [0.75, 0.42, 0],
  [2.3, 0.42, 0],
  [-1.1, 0.72, 1],
  [-1.9, 0.76, 2],
  [-2.6, 0.36, 1],
] as const;
/** What shows between them: the leaves underneath, in one piece. */
const HEDGE_SHADE = mixColour(TURF, INK, 0.24);
const HEDGE_TONES = [
  mixColour(TURF, LEAF, 0.4),
  LEAF,
  mixColour(LEAF, LIT, 0.55),
];

/** A clump of the hedge: leaves over its own shade, its foot near the edge. */
function hedge(g: G, at: Pt, n: number, size: number, up: number, alpha = 1) {
  const r = size * (0.92 + hash(n) * 0.24),
    y = at.y - r * 0.7 * up;
  g.fillStyle(HEDGE_SHADE, alpha).fillEllipse(
    at.x,
    y,
    r * 2.05,
    r * 1.8 * up,
    20,
  );
  LEAVES.forEach(([turn, far, tone], i) => {
    const a = turn + (hash(n * 7 + i + 3) - 0.5) * 0.8,
      along = (d: number): Pt => ({
        x: at.x + Math.cos(a) * r * d,
        y: y + Math.sin(a) * r * 0.9 * d * up,
      });
    leaf(
      g,
      along(far - 0.62),
      along(far + 0.5),
      r * 0.3,
      HEDGE_TONES[tone],
      alpha,
    );
  });
}
/** Its ink edge, laid a step behind so it shows round the hedge only. */
function hedgeEdge(g: G, at: Pt, size: number, up: number, alpha: number) {
  g.fillStyle(INK, alpha).fillEllipse(
    at.x,
    at.y - size * 0.7 * up,
    size * 2.5,
    size * 2.2 * up,
    20,
  );
}

/**
 * A clump and its ink edge, drawn once: still where they stand grown, and on
 * Low stretched to the size they have on their way up and down.
 */
function stillHedge(
  fx: Fx,
  at: Pt,
  n: number,
  size: number,
  alpha: number,
  wider = 1,
  higher = 1,
) {
  stills.put(
    fx.stand(at.y - 16),
    `edge ${size}`,
    at.x,
    at.y,
    alpha,
    (g, alpha) => hedgeEdge(g, HERE, size, LOW, alpha),
    { wider, higher },
  );
  stills.put(
    fx.stand(at.y),
    `hedge ${n} ${size}`,
    at.x,
    at.y,
    alpha,
    (g, alpha) => hedge(g, HERE, n, size, LOW, alpha),
    { wider, higher },
  );
}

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
const soilRim = new BandShape();
/** The bed: turned soil at its rim, turf in it, lighter toward the light. */
function bedOfTurf(g: G, at: Pt, r: number, spread: number, alpha: number) {
  const out = r * Math.min(1, spread * 1.1),
    soil = { color: SOIL, alpha: 0.8 * alpha },
    turf = laidOver(
      { color: mixColour(TURF, SOIL, 0.42), alpha: 0.92 * alpha },
      soil,
    );
  // The soil by itself only where it shows, and a little way in.
  soilRim.begin();
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * TAU,
      p = onRing(at.x, at.y, out, a),
      q = onRing(at.x, at.y, out * 0.963, a);
    soilRim.add(p.x, p.y, q.x, q.y);
  }
  soilRim.fill(g.fillStyle(soil.color, soil.alpha));
  g.fillStyle(turf.color, turf.alpha).fillEllipse(
    at.x,
    at.y,
    out * 1.93,
    out * 1.93 * SQ,
    64,
  );
  for (let i = 0; i < 10; i++) {
    const p = onRing(at.x, at.y, out * (0.2 + 0.6 * hash(i * 7)), i * 2.4),
      w = r * (0.2 + 0.2 * hash(i + 4)) * spread;
    g.fillStyle(
      i % 3 ? TURF : mixColour(SOIL, TURF, 0.35),
      0.45 * alpha,
    ).fillEllipse(p.x, p.y, w * 2, w * 1.1, 20);
  }
}

function drawGarden(fx: Fx, at: Pt, r: number, s: Growth) {
  const alive = 1 - s.wilt,
    alpha = 1 - smoothstep(0.55, 1, s.wilt);
  if (s.spread === 1 && alpha === 1)
    stills.put(fx.ground, `bed ${r}`, at.x, at.y, 1, (g) =>
      bedOfTurf(g, HERE, r, 1, 1),
    );
  else bedOfTurf(fx.ground, at, r, s.spread, alpha);
  // The hedge's shade on the floor, to the lower right.
  floorArc(
    fx.floorSolid,
    at.x + 5,
    at.y + 5,
    r - 4,
    0,
    TAU,
    14,
    INK,
    0.24 * (1 - s.hedgeDown) * clamp01((s.spread - 0.8) / 0.2),
  );
  const plants = fx.lavish ? LUSH : SPARSE,
    size = ((r * TAU) / (fx.lavish ? 54 : 40)) * 0.66;
  for (const p of plants) {
    // The hedge is up from its shoots as the turf comes out to it.
    const grown =
        p.kind === "hedge"
          ? (s.spread - 0.4) / 0.6
          : (s.spread * 1.25 - p.d) / 0.25,
      up = pop(clamp01(grown)) * (p.kind === "hedge" ? 1 - s.hedgeDown : alive);
    if (up <= 0.02) continue;
    const inset = p.kind === "hedge" ? r - size * 1.05 : r * p.d,
      foot = onRing(at.x, at.y, inset, p.a),
      g = fx.stand(foot.y),
      sway = Math.sin(s.now / 420 + p.n * 1.7 + foot.x / 60) * 2.4;
    if (p.kind === "tuft" && !fx.lavish) stillTuft(g, foot, p.n, up, alpha);
    else if (p.kind === "tuft") tuft(g, foot, p.n, up, sway, alpha);
    else if (p.kind === "fern") fern(g, foot, p.n, up, sway, alpha);
    else if (p.kind === "hedge" && up === 1)
      stillHedge(fx, foot, p.n, size, alpha);
    else if (p.kind === "hedge") {
      // Small, a clump is a small bush, not a big one pressed flat.
      const wide = Math.min(1, 0.3 + 0.7 * up);
      if (!fx.lavish) {
        stillHedge(fx, foot, p.n, size, alpha, wide, up);
        continue;
      }
      hedgeEdge(
        fx.stand(foot.y - 16),
        foot,
        size * wide,
        (up / wide) * LOW,
        alpha,
      );
      hedge(g, foot, p.n, size * wide, (up / wide) * LOW, alpha);
    } else {
      const turn = p.n / BLOOMS,
        open = pop(clamp01((s.bloom - turn * 0.85) / 0.15));
      bloom(g, foot, p.n, up, open, sway * 0.7, alpha);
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
  fx.essential(() => edge(fx, at, r, color, 0.2 * k, 0));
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

/** The ground it covers, at its real edge, and how near its end is. */
function edge(
  fx: Fx,
  at: Pt,
  r: number,
  color: number,
  fill: number,
  closing: number,
) {
  const g = fx.floorSolid;
  if (fill > 0)
    g.fillStyle(SOIL, fill + 0.08).fillEllipse(
      at.x,
      at.y,
      r * 2,
      r * 2 * SQ,
      64,
    );
  floorRing(g, at, r, 7, INK, 0.55);
  floorRing(
    g,
    at,
    r,
    3 + closing * 3,
    mixColour(mixColour(color, LIT, 0.4), LIME, closing),
    0.95,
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
  fx.essential(() => edge(fx, at, z.radius, z.color, 0, closing));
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

const stem = new BandShape();
/** A thorn vine: out of the ground, up, and over toward the middle. */
function thornVine(
  g: G,
  foot: Pt,
  inward: number,
  high: number,
  k: number,
  alpha: number,
) {
  if (k <= 0.03 || alpha <= 0) return;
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
          w = w0 + (w1 - w0) * (i / (n - 1)),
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
      w = 6 * (1 - i / n) + 3;
    g.fillStyle(INK, alpha).fillTriangle(
      p.x,
      p.y - 5,
      p.x,
      p.y + 5,
      p.x + side * (w + 8),
      p.y - 5,
    );
    g.fillStyle(CORAL, alpha).fillTriangle(
      p.x,
      p.y - 3,
      p.x,
      p.y + 3,
      p.x + side * (w + 5),
      p.y - 4,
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
    const vines = fx.lavish ? VINES : VINES.filter((v) => v.n % 2 === 0);
    for (const v of vines) {
      const foot = onRing(x, y, r * v.d, v.a),
        up = ease(clamp01((k - 0.05 * hash(v.n)) / 0.16)),
        down = smoothstep(0.55, 0.95, k);
      thornVine(
        fx.stand(foot.y),
        foot,
        (Math.cos(v.a) > 0 ? -1 : 1) * (34 + 20 * Math.abs(Math.cos(v.a))),
        (v.d > 0.6 ? 74 : 56) + hash(v.n) * 14,
        up * (1 - down),
        1 - smoothstep(0.85, 1, k),
      );
    }
  });
}
