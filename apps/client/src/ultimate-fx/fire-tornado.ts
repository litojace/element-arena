import { smoothstep } from "../animation/fade-curves";
import type { FireTones } from "../fire/tones";
import type { Fx } from "../fx-engine";
import { TAU, hash, type G } from "../fx-kits";
import { BandShape } from "../graphics-list/band-shape";
import type { Pt } from "./solids";

/**
 * A tornado of fire: a funnel that flares into its foot, narrow at its waist
 * and wide above. It is hottest low down and in its middle, deep red only at
 * its sides, and each tone ends in tongues that lick upward, its outline too.
 * Bright and dark streaks run up and round it. All of it is whole shapes, and
 * no tone of the funnel lies under another: it costs what one fill does.
 */
export interface TornadoShape {
  /** Half its width at the waist, far up, and where it stands on the floor,
   * as shares of the radius it burns. */
  waist: number;
  crown: number;
  foot: number;
  /** How high its waist is, and where it is as wide as it gets (px). */
  waistAt: number;
  crownAt: number;
  /** Streaks of each kind that climb round it, and how often it turns (a
   * second). */
  bands: number;
  spin: number;
}
/** Sunfire Pillar's: broad and heavy. */
export const HEAVY: TornadoShape = {
  ...{ waist: 0.32, crown: 1.05, foot: 0.56, waistAt: 70, crownAt: 430 },
  ...{ bands: 2, spin: 1.25 },
};

export interface Tornado {
  shape: TornadoShape;
  /** Where its foot is, the radius it burns there, and the top of the picture. */
  x: number;
  foot: number;
  r: number;
  top: number;
  /** Where its foot was so many seconds ago: what is higher up lags behind. */
  before: (seconds: number) => Pt;
  /** How high its end hangs over the floor (px): 0 and it stands there. */
  tip: number;
  /** How much its end is drawn out to a point: 1 in the air, 0 on the floor. */
  pointed: number;
  /** How much of its width it has. */
  wide?: number;
  time: number;
  tones: FireTones;
  alpha?: number;
  depth: number;
  seed: number;
  /** What winds round it. It takes the place of the stones, as far as it is
   * there (0 to 1): else neither could be read. */
  winds?: {
    there: number;
    draw: (f: Funnel, half: "behind" | "before") => void;
  };
}

/** How flat a ring round it looks from where one sees it. */
const TILT = 0.3;
/** How far behind its foot it is, for each px up (s), and at most. */
const LAGS = { each: 0.0011, most: 0.42 };
/** The bands lie closer near the floor: how many turns to height h. */
const TURNS = { many: 2.3, low: 60 };
const turnsTo = (h: number) => TURNS.many * Math.log(1 + h / TURNS.low);
const heightAt = (turns: number) =>
  TURNS.low * (Math.exp(turns / TURNS.many) - 1);
/** From one band to the next at height h (px). */
const between = (h: number, bands: number) =>
  (h + TURNS.low) / TURNS.many / bands;
/** Its end, off the floor, is drawn out to a point this long (px). */
const POINT = 150;

/** The funnel as it is this frame: its middle and half its width, by height. */
export class Funnel {
  readonly high: number;
  private readonly now: Pt;
  constructor(readonly t: Tornado) {
    this.high = t.foot - t.top;
    this.now = t.before(0);
  }
  half(h: number) {
    const { shape, r, tip, pointed, wide = 1 } = this.t,
      up = smoothstep(shape.waistAt, shape.crownAt, h),
      flare = Math.exp(-h / 20) * (shape.foot - shape.waist),
      whole = shape.waist + (shape.crown - shape.waist) * up + flare;
    return (
      r * wide * whole * (1 - pointed * (1 - smoothstep(tip, tip + POINT, h)))
    );
  }
  middle(h: number): Pt {
    const { foot, before, time, seed } = this.t,
      then = before(Math.min(LAGS.most, h * LAGS.each)),
      sway = Math.sin(time / 330 - h / 95 + seed) * Math.min(9, h * 0.05);
    // It only leans up and down half as far, or it would tie itself in a knot.
    return { x: then.x + sway, y: foot - h + (then.y - this.now.y) * 0.5 };
  }
  /** The place `a` round it at height h: 0 its right, a quarter on its front. */
  at(h: number, a: number, out = 1): Pt {
    const { x, y } = this.middle(h),
      half = this.half(h) * out;
    return { x: x + Math.cos(a) * half, y: y + Math.sin(a) * half * TILT };
  }
}

/** The way a foot went, to ask where it was a moment ago. */
export class Wake {
  private steps: (Pt & { at: number })[] = [];
  /** It is at (x, y) now, at `at` ms. */
  add({ x, y }: Pt, at: number) {
    this.steps.push({ x, y, at });
    while (this.steps.length > 2 && at - this.steps[1].at > LAGS.most * 1000)
      this.steps.shift();
  }
  before(seconds: number): Pt {
    const { steps } = this,
      last = steps.length - 1,
      at = steps[last].at - seconds * 1000;
    let i = last;
    while (i > 0 && steps[i - 1].at > at) i--;
    if (!i) return steps[0];
    const a = steps[i - 1],
      b = steps[i],
      k = Math.min(1, (at - a.at) / Math.max(1, b.at - a.at));
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  }
}

const strip = new BandShape();

/** The tongues along its sides: how many to a turn of the streaks, how fast they
 * climb (a second), and the points each is drawn with, full and plain. */
const TONGUES = { many: 1.45, climb: 2.6, points: 9, plain: 6 };
/** A tone of the funnel: how far from its middle it reaches (a share of its
 * half), how much further its tongues lick, and how high up it is gone (px). */
interface Heat {
  color: number;
  share: number;
  lick: number;
  until?: number;
}
const heats = ({ deep, body, gold, pale }: FireTones): Heat[] => [
  { color: deep, share: 0.86, lick: 0.42 },
  { color: body, share: 0.66, lick: 0.32 },
  { color: gold, share: 0.42, lick: 0.32, until: 640 },
  { color: pale, share: 0.2, lick: 0.24, until: 440 },
];
/** The most points up one side. */
const RUNGS = 96;
/** Each tone's left and right side: x, y. */
const sides = Array.from({ length: 4 }, () => [
  new Float64Array(2 * (RUNGS + 1)),
  new Float64Array(2 * (RUNGS + 1)),
]);
/** The funnel, its line round it and its heat from the sides in. */
function body(g: G, f: Funnel, tones: FireTones, alpha: number, fine: boolean) {
  const { time, seed } = f.t,
    tip = Math.max(0, f.t.tip),
    from = turnsTo(tip),
    to = turnsTo(f.high),
    each = TONGUES.many * (fine ? TONGUES.points : TONGUES.plain),
    n = Math.min(RUNGS, Math.ceil((to - from) * each)),
    heat = heats(tones),
    run = (time / 1000) * TONGUES.climb;
  for (let i = 0; i <= n; i++) {
    const turns = from + ((to - from) * i) / n,
      h = heightAt(turns),
      { x, y } = f.middle(h),
      half = f.half(h),
      // Its heart wavers from side to side as it turns.
      off = half * 0.1 * Math.sin(turns * 2.6 - time / 170 + seed);
    heat.forEach(({ share, lick, until }, t) => {
      const there = until ? 1 - smoothstep(until * 0.2, until, h) : 1,
        // Tongues of one height on both sides would make it a fir tree.
        at = turns * TONGUES.many - run + t * 0.37;
      for (const [s, way] of [-1, 1].entries()) {
        const licks = flameTall(at + s * 0.53, seed + t * 5 + s * 17),
          // The floor is no place for them.
          room = Math.min(1, h / 26),
          out = half * (share + lick * licks * room) * there;
        sides[t][s][i * 2] = x + way * out + (t ? off * there : 0);
        sides[t][s][i * 2 + 1] =
          y - licks ** 2 * room * (10 + 0.62 * half) * (0.4 + 0.6 * there);
      }
    });
  }
  g.fillStyle(tones.ink, alpha);
  for (const [s, way] of [-1, 1].entries()) {
    strip.begin();
    for (let i = 0; i <= n; i++) {
      const x = sides[0][s][i * 2],
        y = sides[0][s][i * 2 + 1];
      // Off the floor its end is a point, its line too.
      strip.add(x - way, y, x + way * LINE * Math.min(1, (i + 1) / 6), y - 1);
    }
    strip.fill(g);
  }
  // The near side of its foot, round on the floor.
  const stands = tip <= 0 && f.t.pointed < 1,
    foot = f.middle(0),
    lip = (color: number, wide: number) =>
      g
        .fillStyle(color, alpha)
        .fillEllipse(foot.x, foot.y, wide * 2, wide * 2 * TILT, 28);
  if (stands) lip(tones.ink, f.half(0) * heat[0].share + LINE);
  heat.forEach(({ color, share }, t) => {
    if (stands) lip(color, f.half(0) * share);
    const inner = sides[t + 1];
    g.fillStyle(color, alpha);
    if (!inner) return fillEdges(g, sides[t][0], sides[t][1], n);
    fillEdges(g, sides[t][0], inner[0], n, UNDER);
    fillEdges(g, inner[1], sides[t][1], n, 0, -UNDER);
  });
}
/** The line round it (px). */
const LINE = 3.5;

/** One band: the turn it is on at the floor, now. */
interface Band {
  phase: number;
  /** Tells its flames from the others'. */
  phase0: number;
  /** Half its thickness, of the way to the next. */
  thick: number;
}
/** Runs along the band on the near or the far side, piece by piece. */
function alongBand(
  f: Funnel,
  { phase }: Band,
  near: boolean,
  piece: (from: number, to: number) => void,
) {
  // The near side is each turn's first half; it ends where the next begins.
  const first = Math.floor(turnsTo(Math.max(0, f.t.tip)) + phase) - 1,
    last = turnsTo(f.high) + phase;
  for (let n = first; n < last; n++) {
    const from = n + (near ? 0 : 0.5) - phase,
      low = Math.max(turnsTo(Math.max(0, f.t.tip)), from),
      high = Math.min(turnsTo(f.high), from + 0.5);
    if (high - low > 0.02) piece(low, high);
  }
}
/** The flames along a band's upper edge: how many to half a turn, how tall
 * against the band, and how far back their tips are swept (turns). */
const FLAMES = { many: 3, tall: 3.1, swept: 0.085 };
/** How tall the flame at `at` (in flames along the band) is, 0 to 1: it swells
 * from its back and breaks off at its tip. */
function flameTall(at: number, seed: number) {
  const n = Math.floor(at),
    k = at - n,
    own = 0.25 + 0.75 * hash(n * 3.1 + seed);
  return own * (k < 0.72 ? (k / 0.72) ** 1.7 : 1 - (k - 0.72) / 0.28);
}
/** One tone of a band: how far in from its lower and its upper edge it begins
 * (shares of its thickness), how much of its flames it fills, how far past its
 * edge it goes (px), and how high up it is gone. */
interface Tone {
  color: number;
  low: number;
  high: number;
  flames: number;
  grow?: number;
  until?: number;
}
/** The tones over each other never paint a pixel twice: each goes only from
 * its own edge to the next one's, this little (px) under it. */
const UNDER = 0.6;
const STATIONS = { near: 26, far: 10 };
/** A coil has one of them every so many px across, down to the fewest that
 * still draw its flames. */
const STATION = { every: 5, fewest: 12 };
/** It is as thick as it gets this high over the floor (px). */
const RISES = 16;
/** Each tone's upper and lower edge along the piece being painted: x, y. */
const edges = Array.from({ length: 5 }, () => ({
  upper: new Float64Array(2 * (STATIONS.near + 1)),
  lower: new Float64Array(2 * (STATIONS.near + 1)),
}));
/** Paints a band on one side of the funnel, in its tones from the outside in. */
function paintBand(
  g: G,
  f: Funnel,
  band: Band,
  near: boolean,
  alpha: number,
  tones: readonly Tone[],
) {
  const { shape, r, time } = f.t;
  alongBand(f, band, near, (from, to) => {
    const across = (2 * f.half(heightAt((from + to) / 2))) / STATION.every,
      n = near
        ? Math.round(Math.min(STATIONS.near, Math.max(STATION.fewest, across)))
        : STATIONS.far;
    for (let i = 0; i <= n; i++) {
      const turns = from + ((to - from) * i) / n,
        h = heightAt(turns),
        a = (turns + band.phase) * TAU,
        // Drawn out to a point where it goes round the side.
        half =
          between(h, shape.bands) *
          band.thick *
          Math.abs(Math.sin(a)) ** 0.75 *
          // And where it comes out of the floor.
          Math.min(1, h / RISES) *
          Math.min(1, f.half(h) / (0.24 * r)),
        // They run back along the band as it turns.
        lick = near
          ? flameTall(turns * 2 * FLAMES.many + time / 260, band.phase0)
          : 0,
        // Its lower edge is torn too.
        hangs = near ? 0.35 * Math.sin(turns * 31 + time / 120) : 0,
        foot = f.at(h, a, 0.9),
        swept = f.at(h, a + FLAMES.swept * TAU * lick, 0.9);
      tones.forEach(({ low, high, flames, grow = 0, until }, t) => {
        const there = until ? 1 - smoothstep(until * 0.55, until, h) : 1,
          // It ends in a point: a tone thinner than a line would be a scratch.
          left = until ? there * smoothstep(3, 9, half * there) : 1,
          edge = grow * Math.min(1, half / 3),
          { upper, lower } = edges[t];
        upper[i * 2] = foot.x + (swept.x - foot.x) * flames * left;
        upper[i * 2 + 1] =
          foot.y +
          (swept.y - foot.y) * flames * left -
          half * left * (1 - high * 2 + FLAMES.tall * lick * flames) -
          edge;
        lower[i * 2] = foot.x;
        lower[i * 2 + 1] = foot.y + half * left * (1 - low * 2 + hangs) + edge;
      });
    }
    tones.forEach(({ color }, t) => {
      const { upper, lower } = edges[t],
        inner = t + 1 < tones.length ? edges[t + 1] : undefined;
      g.fillStyle(color, alpha);
      if (!inner) return fillEdges(g, upper, lower, n);
      fillEdges(g, upper, inner.upper, n, UNDER);
      fillEdges(g, inner.lower, lower, n, 0, -UNDER);
    });
  });
}
/** Fills from one edge to the other, each moved down by so much (px). */
function fillEdges(
  g: G,
  one: Float64Array,
  other: Float64Array,
  n: number,
  otherDown = 0,
  oneDown = 0,
) {
  strip.begin();
  for (let i = 0; i <= n * 2; i += 2)
    strip.add(one[i], one[i + 1] + oneDown, other[i], other[i + 1] + otherDown);
  strip.fill(g);
}

/** Burning stones it carries round, on its near or its far side. */
function stones(
  g: G,
  f: Funnel,
  near: boolean,
  alpha: number,
  /** 0 in a crowd: only every other one is left. */
  alone: number,
) {
  const { time, shape, tones, tip, r } = f.t;
  for (let i = 0; i < 4; i++) {
    const shown = alpha * (i % 2 ? alone : 1);
    if (shown <= 0) continue;
    const a = (i * TAU * 3) / 8 - (time / 1000) * shape.spin * TAU * 0.6,
      h = 80 + 62 * i + 10 * Math.sin(time / 300 + i);
    if (Math.sin(a) > 0 !== near || h < tip + POINT * 0.6 || h > f.high)
      continue;
    const p = f.at(h, a, 1.16 + 0.1 * hash(i)),
      size = (r / 90) * (8 + 5 * hash(i + 2)) * (near ? 1.1 : 0.85),
      turn = time / 190 + i,
      rock = (grow: number, down = 0) =>
        Array.from({ length: 6 }, (_, n) => {
          const far = size * (0.6 + 0.6 * hash(i * 7 + n)) + grow,
            way = turn + (n * TAU) / 6;
          return {
            x: p.x + Math.cos(way) * far,
            y: p.y + Math.sin(way) * far + down,
          };
        });
    g.fillStyle(tones.ink, shown).fillPoints(rock(2.5), true);
    // Red-hot below, its crust lit from above.
    g.fillStyle(tones.body, shown).fillPoints(rock(0), true);
    g.fillStyle(0x3a221a, shown).fillPoints(rock(-1, -2.5), true);
    g.fillStyle(0x7a5040, shown).fillPoints(rock(-size * 0.45, -4), true);
  }
}

/** How crowded it is with tornadoes, 0 to 1, by the scene's effects. */
const crowds = new WeakMap<Fx, { at: number; now: number; crowded: number }>();
/** How much slimmer each is in a crowd (a share of its width). */
const SLIMMER = 0.27;
/** How long one takes to make room for another (s). */
const MAKES_ROOM = 0.25;
/**
 * Counts this one in: 1 where others stand too, and two of them in full would
 * cost a phone its frame rate. It eases over, so nothing blinks out.
 */
function crowdedWith(fx: Fx) {
  let crowd = crowds.get(fx);
  if (!crowd) crowds.set(fx, (crowd = { at: fx.time, now: 0, crowded: 0 }));
  if (crowd.at !== fx.time) {
    const step = (fx.time - crowd.at) / 1000 / MAKES_ROOM,
      // Long after the last one, it starts over.
      many = step < 1 ? crowd.now : 0;
    crowd.crowded = Math.min(
      1,
      Math.max(0, crowd.crowded + (many > 1 ? step : -step)),
    );
    Object.assign(crowd, { at: fx.time, now: 0 });
  }
  crowd.now++;
  return crowd.crowded;
}

/** The streaks: what they are painted in, how thick (of the way from one to the
 * next), how far round from the first kind the other runs (turns), and how much
 * thinner every other one is: alike, they would be a barber's pole. */
const STREAKS = { dark: 0.12, light: 0.1, apart: 0.24, uneven: 0.45 };
const darkTones = ({ deep }: FireTones): Tone[] => [
  { color: deep, low: 0, high: 0, flames: 0.55 },
];
const lightTones = ({ gold }: FireTones): Tone[] => [
  { color: gold, low: 0, high: 0, flames: 0.8 },
];

/** Draws it. What stands behind it is hidden: `depth` says who does. */
export function fireTornado(fx: Fx, g: G, t: Tornado) {
  const crowded = crowdedWith(fx),
    alone = 1 - crowded,
    f = new Funnel({ ...t, wide: (t.wide ?? 1) * (1 - SLIMMER * crowded) }),
    { shape, tones, time, alpha = 1, tip } = t;
  if (alpha <= 0.01 || f.high - Math.max(0, tip) < 20) return;
  const turned = (time / 1000) * shape.spin,
    room = alpha * (1 - (t.winds?.there ?? 0)),
    streaks = (thick: number, apart: number, its: Tone[], seen = alpha) => {
      if (seen <= 0) return;
      for (let i = 0; i < shape.bands; i++) {
        // It climbs: what was here is higher a moment later.
        const phase = (i + apart) / shape.bands - turned,
          band = {
            phase,
            phase0: i * 11,
            thick: thick * (1 - STREAKS.uneven * (i % 2)),
          };
        paintBand(g, f, band, true, seen, its);
      }
    };
  if (fx.lavish) stones(g, f, false, room, alone);
  t.winds?.draw(f, "behind");
  body(g, f, tones, alpha, fx.lavish);
  streaks(STREAKS.dark, 0, darkTones(tones));
  if (fx.lavish)
    streaks(STREAKS.light, STREAKS.apart, lightTones(tones), alpha * alone);
  if (fx.lavish) stones(g, f, true, room, alone);
  t.winds?.draw(f, "before");
}
