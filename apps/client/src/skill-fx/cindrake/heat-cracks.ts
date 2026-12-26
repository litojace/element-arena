import type { Zone } from "@arena/shared";
import type Phaser from "phaser";
import { smoothstep } from "../../animation/fade-curves";
import { fxFor, type Fx } from "../../fx-engine";
import { hash, shotOn, type G } from "../../fx-kits";
import { PLATE, platesNear, type Plate } from "../../fx-bits/broken-floor";
import { drawnMemory } from "../../ultimate-fx/drawn-memory";
import { fireTones, type FireTones } from "../../fire/tones";
import { flameTongue, flare } from "../../ultimate-fx/flames";
import { edgeLeft, floorEdge } from "../../ultimate-fx/floor-edge";
import { SQ, type Pt } from "../../ultimate-fx/solids";
import type { MoveFx } from "../move";
import { scorched } from "../scorched";

/**
 * Cindrake · Heat Cracks: the court's floor splits into plates of crust with
 * fire in the gaps, wherever its reach is. The plates are the court's own:
 * the gaps open as the edge comes to them and close, dark, when it has left. On
 * every beat (when it burns) the light swells and small flames spit out.
 */
/** Seconds the floor it has left stays cracked, dark and closing. */
const CLOSES = 0.45,
  /** A beat's light, from its swell to its rest. */
  BEAT = 0.3,
  SETTLES = 420;

/** The gaps last cut for a place, kept while the place and its reach stay. */
interface Cut {
  cut?: Pt & { r: number; gaps: Gap[] };
}
/** Where its reach has been, and when (ms): what is cracked behind it. */
interface Been extends Pt, Cut {
  at: number;
}
/** What a floor remembers: where its reach has been, and where it is. */
interface Split {
  path: Been[];
  here: Cut;
}
/** How far it goes before the floor behind it is kept as another. */
const APART = 22;
function walked(path: Been[], z: Zone, now: number) {
  const last = path[path.length - 1];
  if (!last || Math.hypot(z.x - last.x, z.y - last.y) > APART)
    path.push({ x: z.x, y: z.y, at: now });
  else last.at = now;
  while (path.length && now - path[0].at > CLOSES * 1000) path.shift();
}

/** How far `p` is from `at` over the floor. */
const out = (p: Pt, at: Pt) => Math.hypot(p.x - at.x, (p.y - at.y) / SQ);
/** How many steps a gap is drawn in: it is cut at the edge by leaving out
 * those past it, so it never bends as the edge goes by. */
const STEPS = 10;
/** The gap from corner `q` to `s`, a kink in it. */
function gapLine(q: Pt, s: Pt): Pt[] {
  const n = Math.round(q.x * 1.3 + s.y),
    kink = 0.35 + 0.3 * hash(n),
    m = {
      x: q.x + (s.x - q.x) * kink + (hash(n + 1) - 0.5) * 11,
      y: q.y + (s.y - q.y) * kink + (hash(n + 2) - 0.5) * 9,
    };
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const k = (i / STEPS) * 2,
      [a, b, u] = k < 1 ? [q, m, k] : [m, s, k - 1];
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
  });
}
/** A gap as the court has it, whatever reaches it. */
interface CourtGap {
  line: Pt[];
  /** Its own share of the usual width. */
  thick: number;
}
const courtGaps = new WeakMap<Plate, CourtGap[]>();
/** Three of a plate's gaps: the others are its neighbours'. The court's
 * plates never move, so each is worked out once. */
function gapsOf(plate: Plate): CourtGap[] {
  let gaps = courtGaps.get(plate);
  if (!gaps) {
    gaps = [0, 1, 2].map((i) => {
      const [q, s] = [plate.corners[i], plate.corners[i + 1]];
      return { line: gapLine(q, s), thick: 0.8 + 0.4 * hash(q.x + s.y) };
    });
    courtGaps.set(plate, gaps);
  }
  return gaps;
}

/** Steps of a gap that narrow to a point where the reach cuts it. */
const TAPERS = 4;
/** The end of a gap, `wide` across at its last point and shut at its first. */
function taper(g: G, line: Pt[], wide: number) {
  const base = line.length - 1,
    side = (i: number, to: number) => {
      const [p, q] = [line[Math.max(0, i - 1)], line[Math.min(base, i + 1)]],
        long = Math.hypot(q.x - p.x, q.y - p.y) || 1,
        half = (to * wide * i) / base / 2;
      return {
        x: line[i].x - ((q.y - p.y) / long) * half,
        y: line[i].y + ((q.x - p.x) / long) * half,
      };
    },
    mid = Math.ceil(base / 2);
  g.fillPoints(
    [line[0], side(mid, 1), side(base, 1), side(base, -1), side(mid, -1)],
    true,
  );
}

/** How the floor is cracked inside a reach. */
interface Cracks {
  /** How wide the gaps are: 0 shut, 1 open. */
  open: number;
  /** The fire in them: 0 out, 1 at rest, 2 on the beat. */
  heat: number;
}
interface Gap extends CourtGap {
  /** Its ends where it meets just one other: the bend is rounded there. */
  bends: Pt[];
  /** How many of its steps narrow to a point at its first and its last end:
   * none where it joins another gap. */
  tapers: [number, number];
  /** What is left between them, as its corners alone. */
  body: Pt[];
}
/** A line without the steps that lie on the way from one to the next. */
const corners = (line: Pt[]) =>
  line.filter((p, i) => {
    const q = line[i - 1],
      s = line[i + 1];
    return (
      !q ||
      !s ||
      Math.abs((p.x - q.x) * (s.y - p.y) - (p.y - q.y) * (s.x - p.x)) > 1e-6
    );
  });
const spot = (p: Pt) => `${Math.round(p.x)},${Math.round(p.y)}`;
/** The gaps between the plates within `r` of `at`, cut off at that edge. */
function gapsWithin(at: Pt, r: number): Gap[] {
  const gaps = platesNear(at.x, at.y, r + PLATE)
      .flatMap(gapsOf)
      .map(({ line, thick }) => ({
        line: line.filter((p) => out(p, at) < r),
        thick,
      }))
      .filter(({ line }) => line.length >= 4),
    ends = new Map<string, number>(),
    tips = (line: Pt[]) => [line[0], line[line.length - 1]].map(spot);
  for (const tip of gaps.flatMap(({ line }) => tips(line)))
    ends.set(tip, (ends.get(tip) ?? 0) + 1);
  return gaps.map((gap) => {
    const { line } = gap,
      [first, last] = tips(line).map((tip) => ends.get(tip)),
      cut = Math.min(TAPERS, Math.floor((line.length - 1) / 2)),
      tapers: [number, number] = [first === 1 ? cut : 0, last === 1 ? cut : 0];
    return {
      ...gap,
      tapers,
      body: corners(line.slice(tapers[0], line.length - tapers[1])),
      bends: [
        ...(first === 2 ? [line[0]] : []),
        ...(last === 2 ? [line[line.length - 1]] : []),
      ],
    };
  });
}
/** The same, cut again only when the reach has moved or grown. */
function gapsAt(kept: Cut, at: Pt, r: number): Gap[] {
  const { cut } = kept;
  if (cut && cut.x === at.x && cut.y === at.y && cut.r === r) return cut.gaps;
  const gaps = gapsWithin(at, r);
  kept.cut = { x: at.x, y: at.y, r, gaps };
  return gaps;
}
/** Draws them as they are cracked now. */
function cracks(
  fx: Fx,
  kept: Cut,
  at: Pt,
  r: number,
  { open, heat }: Cracks,
  tones: FireTones,
) {
  const g = fx.floorSolid,
    fire = Math.min(1, heat);
  for (const { line, tapers, body, bends, thick } of gapsAt(kept, at, r)) {
    const [first, last] = tapers,
      wide = open * (0.7 + 0.3 * heat) * thick,
      seam = (across: number, tone: number, alpha: number) => {
        g.lineStyle(across * wide, tone, alpha).strokePoints(body, false);
        g.fillStyle(tone, alpha);
        if (first) taper(g, line.slice(0, first + 1), across * wide);
        for (const p of bends) g.fillCircle(p.x, p.y, (across * wide) / 2);
        if (last) taper(g, line.slice(-last - 1).reverse(), across * wide);
      };
    if (heat <= 0) {
      seam(7, tones.ink, 0.45 * open);
      continue;
    }
    seam(11, tones.ink, 0.9 * open);
    if (fx.lavish) seam(7.5, tones.deep, open * fire);
    seam(4.6, tones.body, open * fire);
    seam(2.2, tones.gold, open * fire);
    if (heat > 1) seam(3.4, tones.pale, open * (heat - 1));
  }
}
/** The floor it has left: the same gaps, dark, closing behind it. */
function leftBehind(fx: Fx, { path }: Split, r: number, tones: FireTones) {
  for (const p of path) {
    const open = 1 - (fx.time - p.at) / (CLOSES * 1000);
    if (open < 1) cracks(fx, p, p, r, { open: 0.75 * open, heat: 0 }, tones);
  }
}

/** Flames spit from corners between the plates on the beat. */
function spits(fx: Fx, z: Zone, beat: number, turn: number, tones: FireTones) {
  const { tall, alpha } = flare(beat, 0.08, 0.18, 0.42);
  if (alpha <= 0) return;
  const spots = platesNear(z.x, z.y, z.radius)
    .map(({ corners, seed }) => corners[(((seed + turn) % 6) + 6) % 6])
    .filter((p) => out(p, z) < z.radius - 12)
    .slice(0, fx.lavish ? 8 : 4);
  for (const [i, p] of spots.entries())
    flameTongue(
      fx.stand(p.y),
      p.x,
      p.y + 2,
      6 + 4 * hash(i + turn),
      (26 + 18 * hash(i * 3 + turn)) * tall,
      fx.reduced ? i : beat * 12 + i * 2,
      alpha,
      { tones, seed: i },
    );
}

/** The whole area, a shade warmer while it burns. */
const tint = (fx: Fx, z: Zone, tones: FireTones, alpha: number) =>
  fx.floorSolid
    .fillStyle(tones.deep, alpha)
    .fillEllipse(z.x, z.y, z.radius * 2, z.radius * 2 * SQ, 56);

const edge = (fx: Fx, z: Zone, tones: FireTones, alpha: number) =>
  floorEdge(
    fx,
    z.x,
    z.y,
    z.radius,
    { width: 3.5, color: tones.body, ink: tones.ink },
    alpha,
  );

const splitFloors = drawnMemory<Zone, Split>(
  (z) => String(z.id),
  () => ({ path: [], here: {} }),
  // It is over: the fire goes out of the gaps and they close.
  (scene, z, split) =>
    shotOn(scene)(SETTLES, (k) => {
      const fx = fxFor(scene),
        tones = fireTones(z.color, "molten"),
        heat = edgeLeft((k * SETTLES) / 1000);
      leftBehind(fx, split, z.radius, tones);
      cracks(
        fx,
        split.here,
        z,
        z.radius,
        { open: 1 - smoothstep(0.1, 1, k), heat },
        tones,
      );
      tint(fx, z, tones, 0.13 * heat);
      fx.glow(z.x, z.y, z.radius * 0.7, tones.body, 0.22 * heat, true);
      edge(fx, z, tones, heat);
    }),
);

function burning(g: G, z: Zone, progress: number) {
  const fx = fxFor(g.scene),
    a = z.ability,
    tones = fireTones(z.color, "molten"),
    every = a.tickInterval ?? 0.4,
    age = progress * (a.duration || 2.5),
    since = age - (a.tickDelay ?? 0.2),
    beat = since < 0 ? Infinity : since % every,
    split = splitFloors.of(g.scene, z),
    // It runs out from under Cindrake as it splits.
    splits = fx.reduced ? 1 : smoothstep(-0.2, 1, age / 0.16),
    swell = smoothstep(0, 0.06, beat) * (1 - smoothstep(0.08, BEAT, beat));
  walked(split.path, z, fx.time);
  leftBehind(fx, split, z.radius, tones);
  fx.essential(() => {
    tint(fx, z, tones, 0.13 + 0.08 * swell);
    cracks(
      fx,
      split.here,
      z,
      (z.radius - 3) * splits,
      { open: splits, heat: 1 + (fx.reduced ? 0.4 : swell) },
      tones,
    );
    edge(fx, z, tones, Math.min(1, age / 0.06));
  });
  fx.glow(z.x, z.y, z.radius * 0.7, tones.body, 0.22 + 0.25 * swell, true);
  if (since >= 0) spits(fx, z, beat, Math.floor(since / every), tones);
}

/** The first split, under its feet. */
const splits = (scene: Phaser.Scene, _a: unknown, x: number, y: number) => {
  const fx = fxFor(scene);
  fx.shake(140, 0.004);
  fx.burst({
    x,
    y: y + 12,
    z: 4,
    count: fx.lavish ? 9 : 5,
    kind: "debris",
    color: [0x6e4032, 0x3f2018, 0xa8705a],
    speed: [90, 240],
    up: [120, 280],
    life: [0.4, 0.8],
    size: [2, 4.2],
    grav: 1000,
    bounce: 0.3,
  });
};

export const heatCracks: MoveFx = {
  cast: splits,
  zone: burning,
  hit: scorched(2, "molten"),
};
