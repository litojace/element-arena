import type Phaser from "phaser";
import type { Ability, Zone } from "@arena/shared";
import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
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
import {
  PRISM,
  crystalCluster,
  crystalShard,
  crystalTones,
  type CrystalTones,
  type Pt,
} from "./crystal";
import { drawnMemory } from "./drawn-memory";
import { floorEdge, warnedAt, edgeLeft } from "./floor-edge";
import { StillDrawings } from "../graphics-list/still-drawings";
import { SQ, footShade, onRing } from "./solids";

/**
 * Auralynx · Crystal Cage: "Walls enemies in; the ring closes." The floor
 * cracks along the ring and light shows in the crack; crystal goes up from
 * the back both ways round and shuts at the front, with panes of glass
 * between. It ploughs the floor as it closes, and at the end it bursts: the
 * pieces are thrown out, drop, bounce once and lie there.
 *
 * What players must read is in `fx.essential`, at the zone's own radius: the
 * ring they can't pass.
 */
const INK = 0x2c2358,
  WHITE = 0xffffff,
  GLASS = 0xe6f4ff;
const POINTS = 16;
/** The back, where it starts, and the front, where it shuts. */
const BACK = -Math.PI / 2;
/** Seconds: the wave to the front, one point's rise, the flash that shuts. */
const WAVE = 0.3,
  RISE = 0.17,
  SHUT = 0.55;
/** The last moments: cracks run through it (seconds). */
const CRACKS = 0.35;

/** The ring's points from the back round: `way` is 0 there, 1 in front. */
const RING = Array.from({ length: POINTS }, (_, i) => {
  const a = BACK + (i / POINTS) * TAU,
    round = Math.min(i, POINTS - i) / (POINTS / 2);
  return { i, a, way: round, front: Math.sin(a) };
}).sort((p, q) => p.front - q.front);
type Point = (typeof RING)[number];

interface Standing extends Pt {
  p: Point;
  high: number;
  wide: number;
  lean: number;
  tones: CrystalTones;
}
/** Where a point stands on a ring `r` wide, and how big, `up` of it risen. */
function standing(
  z: { x: number; y: number; color: number },
  r: number,
  p: Point,
  up: number,
): Standing {
  const at = onRing(z.x, z.y, r, p.a),
    near = Math.max(0, p.front),
    // Those in front are low, and lower as it closes: never over whoever is in.
    room = Math.max(24, r * near * 0.62),
    tall = 58 + 30 * hash(p.i * 3.1) - 34 * near;
  return {
    ...at,
    p,
    high: (near > 0.3 ? Math.min(tall, room) : tall) * up,
    wide: (11.5 + 4 * hash(p.i * 7)) * (0.72 + 0.28 * Math.min(1, r / 180)),
    lean: Math.cos(p.a) * 13 * up,
    tones: crystalTones(z.color, PRISM[p.i % 3]),
  };
}
const tipOf = (s: Standing): Pt => ({ x: s.x + s.lean, y: s.y - s.high });

/** The crack along the ring, `k` of the way from the back to the front. */
function crackRound(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  color: number,
  k: number,
  alpha: number,
) {
  if (k <= 0 || alpha <= 0) return;
  const n = 26;
  for (const way of [1, -1]) {
    const bend = (i: number) => {
        const a = BACK + way * (i / n) * Math.PI,
          // Its two halves begin in one place and meet in one.
          jag = hash(i * 1.7 + (i % n ? way : 0));
        return onRing(x, y, r * (0.985 - 0.045 * jag), a);
      },
      pts = runOn(
        Array.from({ length: n + 1 }, (_, i) => bend(i)),
        k,
      ),
      end = pts.at(-1)!;
    for (const [wide, tone, shown] of [
      [9, INK, 0.75],
      [4.5, mixColour(color, WHITE, 0.45), 1],
      [1.6, WHITE, 1],
    ]) {
      fx.floorSolid
        .lineStyle(wide, tone, shown * alpha)
        .strokePoints(pts, false);
      // Round where it runs on, till its halves meet.
      if (k < 1)
        fx.floorSolid
          .fillStyle(tone, shown * alpha)
          .fillCircle(end.x, end.y, wide / 2);
    }
  }
}

function ringEdge(
  fx: Fx,
  z: { x: number; y: number; color: number },
  r: number,
  fill: number,
  alpha: number,
) {
  fx.essential(() => {
    fx.floorSolid
      .fillStyle(z.color, fill * alpha)
      .fillEllipse(z.x, z.y, r * 2, r * 2, 56);
    floorEdge(fx, z.x, z.y, r, { width: 3.5, color: z.color, ink: INK }, alpha);
  });
}

function windup(
  g: G,
  a: Ability,
  x: number,
  y: number,
  _angle: number,
  _ax: number,
  _ay: number,
  color: number,
  k: number,
) {
  const fx = fxFor(g.scene),
    z = { x, y, color },
    begun = warnedAt(k);
  ringEdge(fx, z, a.radius, 0.07 + 0.1 * k, (0.5 + 0.5 * k) * begun);
  crackRound(fx, x, y, a.radius, color, ease(k), begun);
  // Buds push up through the crack behind the light.
  for (const p of RING) {
    const up = smoothstep(p.way * 0.6, p.way * 0.6 + 0.4, k) * 0.2;
    if (up <= 0) continue;
    grow(fx, standing(z, a.radius, p, up), 1);
  }
  fx.glow(x, y - 20, 24 + 26 * k, color, 0.3 + 0.4 * k);
}

/** One cluster with its shade on the floor. */
function grow(fx: Fx, s: Standing, alpha: number) {
  // No shade before there is something to cast it.
  footShade(
    fx,
    s.x + 3,
    s.y + 2,
    s.wide * 3.4,
    alpha * Math.min(1, s.high / 10),
  );
  const g = fx.stand(s.y);
  fx.hidesShots({ x: s.x, y: s.y, half: s.wide, high: s.high });
  if (!fx.lavish) return stretched(g, s, alpha);
  cluster(g, s, s, s.wide, s.high, s.lean, alpha);
}
function cluster(
  g: G,
  s: Standing,
  { x, y }: Pt,
  wide: number,
  high: number,
  lean: number,
  alpha: number,
) {
  crystalCluster(g, x, y, wide, high, lean, s.tones, alpha, s.p.i * 5.3);
}

/** The clusters of a ring or two, for Low. */
const stills = new StillDrawings<string>(POINTS * 3);
const HERE: Pt = { x: 0, y: 0 };
/** A cluster's size on Low, before it is stretched to its own. */
const DRAWN = { wide: 13, high: 60 };
/**
 * On Low each cluster is drawn once, at one size, and stretched to the size it
 * has now: a cage's sixteen change size on every frame.
 */
function stretched(g: G, s: Standing, alpha: number) {
  if (s.high < 2) return;
  const wider = s.wide / DRAWN.wide,
    lean = Math.cos(s.p.a) * 13;
  stills.put(
    g,
    `${s.p.i} ${s.tones.mid}`,
    s.x,
    s.y,
    alpha,
    (g, alpha) => cluster(g, s, HERE, DRAWN.wide, DRAWN.high, lean, alpha),
    { wider, higher: s.high / DRAWN.high },
  );
}

/** Seen from its edge, narrower than this (px), a pane is not there at all... */
const EDGE_ON = 8,
  /** ...and from this wide it is all there. */
  FACING = 22;
/**
 * Its points and the panes between them, the furthest first. A pane stands
 * just behind both of its points, so it runs from the one's edge to the
 * other's and never across a face of either.
 */
function fence(
  fx: Fx,
  ring: Standing[],
  slide: number,
  /** How strongly the points show, and the panes. */
  points: number,
  panes: number,
) {
  for (const s of ring) {
    const next = ring.find((o) => o.p.i === (s.p.i + 1) % POINTS)!;
    pane(fx, s, next, slide + s.p.i * 0.37, panes);
  }
  for (const s of ring) grow(fx, s, points);
}
/** A thin pane between two points: clear, with light sliding over it. */
function pane(fx: Fx, a: Standing, b: Standing, slide: number, shown: number) {
  const low = Math.min(a.high, b.high),
    alpha = shown * smoothstep(EDGE_ON, FACING, Math.abs(a.x - b.x));
  if (low < 12 || alpha <= 0) return;
  const [l, r] = a.x <= b.x ? [a, b] : [b, a],
    g = fx.stand(Math.min(a.y, b.y) - 1),
    at = (u: number, v: number): Pt => ({
      x: l.x + (r.x - l.x) * u + (l.lean + (r.lean - l.lean) * u) * v,
      y: l.y + (r.y - l.y) * u - (l.high + (r.high - l.high) * u) * v,
    }),
    TOP = 0.74;
  g.fillStyle(mixColour(l.tones.mid, GLASS, 0.5), 0.42 * alpha).fillPoints(
    [at(0, 0), at(1, 0), at(1, TOP), at(0.5, TOP * 0.9), at(0, TOP)],
    true,
  );
  g.lineStyle(1.6, WHITE, 0.75 * alpha).strokePoints(
    [at(0, TOP), at(0.5, TOP * 0.9), at(1, TOP)],
    false,
  );
  const u = slide % 1.6;
  if (fx.lavish && u < 0.75)
    g.fillStyle(
      WHITE,
      0.45 * alpha * Math.sin((u / 0.75) * Math.PI),
    ).fillPoints(
      [at(u, 0.06), at(u + 0.13, 0.06), at(u + 0.25, 0.64), at(u + 0.12, 0.64)],
      true,
    );
}

/** The floor it has ploughed: a furrow behind each point, earth before it. */
function furrows(
  g: G,
  z: { x: number; y: number },
  start: number,
  r: number,
  alpha: number,
  /** Whether with all the earth it has turned over. */
  lavish: boolean,
) {
  if (start - r < 3 || alpha <= 0) return;
  for (const p of RING) {
    // The far end of each fills in again, one sooner than the next.
    const from = r + (start - r) * (0.55 + 0.45 * hash(p.i * 9.7)),
      side = (d: number, w: number) => {
        const c = onRing(z.x, z.y, d, p.a),
          t = { x: -Math.sin(p.a), y: Math.cos(p.a) };
        return { x: c.x + t.x * w, y: c.y + t.y * w };
      },
      // Round where its point stood, for when the point is gone.
      near = (w: number) =>
        [1, 0.7, 0, -0.7, -1].map((s) =>
          side(r - w * Math.sqrt(1 - s * s), w * s),
        ),
      w = 7 + 3 * hash(p.i * 2.7);
    g.fillStyle(INK, 0.3 * alpha).fillPoints(
      [side(from, 1.5), ...near(w), side(from, -1.5)],
      true,
    );
    g.fillStyle(0x0e0b22, 0.35 * alpha).fillPoints(
      [side(from * 0.4 + r * 0.6, 0), ...near(w * 0.55)],
      true,
    );
    // A roll of broken floor pushed along in front of it.
    for (let i = 0; i < (lavish ? 3 : 1); i++) {
      // No two alike or in one line: rubble, never a string of beads.
      const n = p.i * 3 + i,
        s = side(
          r - 5 - 17 * hash(n * 2.3),
          ((lavish ? i - 1 : 0) + 0.8 * (hash(n * 4.1) - 0.5)) * w,
        ),
        size = 1.8 + 4.4 * hash(n * 1.9) ** 2;
      g.fillStyle(INK, 0.75 * alpha).fillEllipse(
        s.x,
        s.y + 1.5,
        size * 2.6,
        size * 1.9,
        8,
      );
      g.fillStyle(0x8b86a8, alpha).fillEllipse(
        s.x - 0.6,
        s.y,
        size * 2,
        size * 1.4,
        8,
      );
    }
  }
}

/** Light that runs along the tips from the back and meets in front. */
function tipFlash(fx: Fx, ring: Standing[], t: number) {
  const k = (t - WAVE * 0.7) / (SHUT - WAVE * 0.7);
  if (k <= 0 || k >= 1.35) return;
  for (const s of ring) {
    const lit = 1 - Math.abs(s.p.way - k) / 0.16;
    if (lit <= 0) continue;
    const tip = tipOf(s);
    fx.glow(tip.x, tip.y + 4, 13 + 9 * lit, WHITE, 0.9 * lit);
    if (s.p.way > 0.93)
      star(fx.solid, tip, 26 * lit * (1 - smoothstep(1.05, 1.35, k)));
  }
}
/** Seconds from one glint to the next, and how long each lasts. */
const GLINT = { every: 0.16, lasts: 0.7 };
/** Light catching a tip here and there: each stays on its own point. */
function glints(fx: Fx, ring: Standing[], id: number, t: number) {
  for (let n = Math.floor(t / GLINT.every); n >= 0; n--) {
    const k = (t - n * GLINT.every) / GLINT.lasts;
    if (k >= 1) return;
    const s = ring[Math.floor(hash(id * 7 + n * 1.3) * ring.length)];
    star(fx.stand(s.y), tipOf(s), 9 * Math.sin(k * Math.PI));
  }
}
/** A cut glint: four thin points. */
function star(g: G, at: Pt, r: number) {
  if (r < 2) return;
  const w = r * 0.13;
  g.fillStyle(WHITE, 0.95).fillPoints(
    [
      { x: at.x, y: at.y - r },
      { x: at.x + w, y: at.y - w },
      { x: at.x + r * 0.8, y: at.y },
      { x: at.x + w, y: at.y + w },
      { x: at.x, y: at.y + r },
      { x: at.x - w, y: at.y + w },
      { x: at.x - r * 0.8, y: at.y },
      { x: at.x - w, y: at.y - w },
    ],
    true,
  );
}

/** A line as far as it has run: `k` of its bends, 0 to 1. */
export function runOn(line: Pt[], k: number): Pt[] {
  const run = (line.length - 1) * Math.min(1, k),
    past = Math.max(0, Math.ceil(run) - 1),
    from = line[past],
    to = line[past + 1],
    on = run - past;
  return [
    ...line.slice(0, past + 1),
    { x: from.x + (to.x - from.x) * on, y: from.y + (to.y - from.y) * on },
  ];
}

/** Dark cracks that run up through a point about to break. */
function cracked(fx: Fx, s: Standing, k: number, alpha = 1) {
  if (k <= 0 || alpha <= 0) return;
  const at = (u: number, v: number): Pt => ({
    x: s.x + u * s.wide + s.lean * v,
    y: s.y - s.high * v,
  });
  fx.stand(s.y)
    .lineStyle(1.8, INK, 0.9 * alpha)
    .strokePoints(
      runOn(
        [
          at(-0.7, 0.2),
          at(-0.1, 0.32),
          at(0.15, 0.5),
          at(-0.2, 0.62),
          at(0.4, 0.8),
        ],
        k,
      ),
      false,
    );
}

const cages = drawnMemory(
  (z: Zone) => `${z.owner}:${z.id}`,
  () => ({ shut: false, risen: false }),
  burst,
);

function zone(g: G, z: Zone, progress: number, now: number) {
  const scene = g.scene,
    fx = fxFor(scene),
    kept = cages.of(scene, z),
    r = z.radius,
    life = Math.max(0.1, z.until - (z.born ?? z.until - z.ability.duration)),
    t = lifeOf(z, progress) * life,
    left = life - t,
    whole = fx.reduced,
    ring = RING.map((p) => {
      const k = whole ? 1 : smoothstep(0, RISE, t - p.way * WAVE),
        // It comes up a little too far, and settles.
        up = 0.2 + 0.8 * k + 0.16 * Math.sin(Math.PI * k) * (k > 0.5 ? 1 : 0.4);
      return standing(z, r, p, up);
    });
  if (!kept.risen) {
    kept.risen = true;
    chips(fx, ring, z.color);
  }
  if (!kept.shut && t > SHUT) {
    kept.shut = true;
    fx.shake(110, 0.004);
  }
  furrows(fx.floorSolid, z, z.ability.radius, r, 1, fx.lavish);
  ringEdge(fx, z, r, 0.05, 1);
  crackRound(fx, z.x, z.y, r, z.color, 1, 1 - smoothstep(0.2, 0.7, t));
  const slide = whole ? 1 : now / 1300,
    panes = smoothstep(WAVE + RISE * 0.6, SHUT + 0.1, t);
  fence(fx, ring, slide, 1, panes);
  if (left < CRACKS) for (const s of ring) cracked(fx, s, 1 - left / CRACKS);
  if (!whole) tipFlash(fx, ring, t);
  if (fx.lavish && !whole) glints(fx, ring, z.id, t);
}

/** Bits of floor thrown up where each point comes through. */
function chips(fx: Fx, ring: Standing[], color: number) {
  for (const s of ring)
    if (fx.lavish || s.p.i % 2)
      fx.burst({
        x: s.x,
        y: s.y,
        z: 4,
        count: 3,
        kind: "debris",
        color: [0x8b86a8, 0x5d5880, mixColour(color, WHITE, 0.5)],
        speed: [40, 140],
        up: [140, 300],
        life: [0.5, 0.8],
        size: [1.8, 3.2],
        grav: 1100,
        bounce: 0.4,
      });
}

/** How hard its pieces are pulled down (units a second, each second). */
const FALLS = 1500;
/** One piece of a broken point: one throw, one small bounce, then it lies. */
interface Piece {
  /** All its look depends on, for its drawing to be used again. */
  name: string;
  s: Standing;
  x: number;
  /** The floor it comes down on. */
  floor: number;
  high: number;
  /** How far it is thrown sideways, and how fast up. */
  dx: number;
  up: number;
  size: number;
  /** How it lies in the end, and how it turns until then. */
  rest: number;
  spin: number;
}
function brokenPieces(
  z: { x: number; y: number; color: number },
  r: number,
  each: number,
): Piece[] {
  return RING.flatMap((p) => {
    const s = standing(z, r, p, 1),
      near = Math.max(0, p.front);
    return Array.from({ length: each }, (_, j) => {
      const n = p.i * 11 + j,
        out = 30 + 52 * hash(n),
        v = (j + 0.4) / each,
        // Its own spot on the floor, further out than the ring.
        floor = s.y + Math.sin(p.a) * out * SQ * 0.6 + 10 * (hash(n + 2) - 0.4);
      return {
        name: `${p.i} ${j}/${each} ${r} ${z.color}`,
        s,
        x: s.x + s.lean * v,
        floor,
        // Where it was in its point, whatever floor it comes down on.
        high: Math.max(0, s.high * v + floor - s.y),
        dx: Math.cos(p.a) * out + 26 * (hash(n + 3) - 0.5),
        // The near ones go out low: never up over a face behind them.
        up: (60 + 130 * hash(n + 5)) * (1 - 0.85 * near),
        size:
          (j % 2 ? 0.45 : 0.8) *
          (0.8 + 0.4 * hash(n + 7)) *
          s.wide *
          (1.2 - 0.4 * v),
        rest: (hash(n + 9) < 0.5 ? 1 : -1) * (1.35 + 0.5 * hash(n + 8)),
        spin: (hash(n + 4) - 0.5) * 16,
      };
    });
  }).sort((p, q) => p.floor - q.floor);
}
/** Where a piece is `t` seconds after the break. */
export function pieceAt(q: Omit<Piece, "name" | "s" | "size">, t: number) {
  const lands = (q.up + Math.sqrt(q.up ** 2 + 2 * FALLS * q.high)) / FALLS,
    // It keeps a quarter of its speed in the bounce.
    back = 0.25 * Math.max(0, FALLS * lands - q.up),
    lies = lands + (2 * back) / FALLS,
    bounced = t - lands,
    gone = Math.min(1, t / lands) * 0.86 + 0.14 * smoothstep(lands, lies, t);
  return {
    x: q.x + q.dx * gone,
    high: Math.max(
      0,
      t < lands
        ? q.high + q.up * t - (FALLS / 2) * t * t
        : back * bounced - (FALLS / 2) * bounced * bounced,
    ),
    turn: q.rest - q.spin * Math.max(0, lies - t),
    lies,
  };
}

/** Pieces of a broken point: on High, and with less drawn. */
const EACH = { lavish: 5, plain: 2 };
/**
 * What lies still after a break, each drawn once and used again by every
 * later one: room for four cages' colours on High.
 */
const lying = new StillDrawings<string>(4 * (POINTS * EACH.lavish + 1));

/** Closer than this to closed (px), it has closed: a few of the last steps. */
const NEARLY = 8;
/**
 * How wide the ring is as it breaks. The last of it that is drawn is closed
 * but for a rounding error, or a step short of it: closed, all breaks are alike.
 */
function brokenRing({ radius, ability }: Zone) {
  const closed = ability.cage?.shrinkTo ?? radius;
  return radius - closed < NEARLY ? closed : radius;
}

/**
 * Seconds until nothing of a point stands once it breaks, and how long light
 * bursts out of it: over the moment there are both a point and its pieces.
 */
const SHATTERS = 0.07,
  FLASH = 0.09;
/** Over: every point breaks, all at once. */
function burst(scene: Phaser.Scene, z: Zone) {
  const fx = fxFor(scene),
    { x, y, color } = z,
    from = z.ability.radius,
    r = brokenRing(z),
    seconds = fx.reduced ? 0.35 : 1.3,
    pieces = brokenPieces(
      { x, y, color },
      r,
      fx.lavish ? EACH.lavish : EACH.plain,
    ),
    ploughed = `furrows ${from} ${r} ${fx.lavish}`;
  fx.shake(140, 0.004);
  shotOn(scene)(seconds * 1000, (k) => {
    const t = k * seconds,
      fade = 1 - smoothstep(seconds * 0.72, seconds, t);
    // It holds nobody now: its edge and tint go at once, but not in one frame.
    ringEdge(fx, { x, y, color }, r, 0.05, edgeLeft(t));
    lying.put(fx.floorSolid, ploughed, x, y, fade, (g, alpha) =>
      furrows(g, HERE, from, r, alpha, fx.lavish),
    );
    if (fx.reduced) {
      for (const p of RING) grow(fx, standing({ x, y, color }, r, p, 1), fade);
      return;
    }
    // The points themselves, cracks and panes with them, give way to their
    // pieces: neither goes nor comes in one frame.
    const whole = 1 - smoothstep(SHATTERS * 0.35, SHATTERS, t),
      apart = smoothstep(-SHATTERS * 0.1, SHATTERS * 0.6, t);
    if (whole > 0) {
      const ring = RING.map((p) => standing({ x, y, color }, r, p, 1));
      fence(fx, ring, 0, whole, whole);
      for (const s of ring) cracked(fx, s, 1, whole);
    }
    for (const q of pieces) {
      const at = pieceAt(q, t),
        low = 1 - Math.min(1, at.high / 60);
      fx.floorSolid
        .fillStyle(INK, 0.3 * low * fade * apart)
        .fillEllipse(at.x + 2, q.floor + 2, q.size * 2.4, q.size * 1.1, 10);
      const middle = q.floor - at.high - q.size * 0.4;
      if (t < at.lies)
        crystalShard(
          fx.stand(q.floor, { x: at.x, up: at.high }),
          at.x,
          middle,
          q.size,
          at.turn,
          q.s.tones,
          fade * apart,
        );
      // Down, it is floor: under whoever stands on it.
      else
        lying.put(fx.floorSolid, q.name, at.x, middle, fade, (g, alpha) =>
          crystalShard(g, 0, 0, q.size, q.rest, q.s.tones, alpha),
        );
    }
    if (t < FLASH && fx.lavish)
      for (const p of RING) {
        const s = standing({ x, y, color }, r, p, 1);
        fx.glow(
          s.x + s.lean / 2,
          s.y - s.high / 2,
          26,
          mixColour(s.tones.core, WHITE, 0.6),
          0.85 * (1 - t / FLASH),
        );
      }
    if (t < 0.12) fx.glow(x, y - 20, 26, WHITE, 0.5 * (1 - t / 0.12));
  });
}

/** Called: light jumps from her to the back of the ring. */
const cast: NonNullable<FxKit["cast"]>[string] = (
  scene,
  a,
  x,
  y,
  _angle,
  color,
  shot,
) => {
  const fx = fxFor(scene);
  fx.ultimate(color);
  fx.shake(200, 0.005);
  fx.burst({
    x,
    y: y - 10,
    // Over the tips of its ears: they all start in one spot.
    z: 64,
    count: 18,
    kind: "spark",
    color: [GLASS, ...PRISM],
    angle: -Math.PI / 2,
    spread: 1.4,
    speed: [60, 220],
    up: [180, 420],
    life: [0.4, 0.8],
    size: [1, 1.8],
    grav: 700,
  });
  shot(fx.reduced ? 160 : 260, (k) => {
    fx.glow(x, y - 20, 34, WHITE, 0.5 * (1 - k) ** 2);
    if (fx.reduced) return;
    // Spokes of split light out to the ring, gone as the points come up.
    for (let i = 0; i < (fx.lavish ? 12 : 6); i++) {
      const ang = BACK + (i / 12) * TAU,
        far = onRing(x, y, a.radius * ease(k), ang),
        near = onRing(x, y, a.radius * 0.7 * ease(k) ** 2, ang);
      fx.floorSolid
        .lineStyle(3.5 * (1 - k), PRISM[i % 3], 0.9 * (1 - k))
        .lineBetween(near.x, near.y, far.x, far.y);
    }
  });
};

export const CRYSTAL_CAGE = { windup, cast, zone };
