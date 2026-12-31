import { mixColour } from "../animation/colour-cycle";
import { smoothstep } from "../animation/fade-curves";
import { flamesTogether, type Flame } from "../fire/burning";
import type { FireTones } from "../fire/tones";
import type { Fx } from "../fx-engine";
import { TAU, hash, type G } from "../fx-kits";
import { BandShape } from "../graphics-list/band-shape";
import type { Pt } from "./solids";

/**
 * A tornado of fire: a funnel that flares into its foot, narrow at its waist
 * and wide and ragged above, with bands of fire that climb round it. Those on
 * the near side lie over it, those on the far side show dark through its gaps.
 * All of it is whole shapes; only the tongues it throws off are pictures.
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
  /** Bands that climb round it, and how often it turns (a second). */
  bands: number;
  spin: number;
}
/** Sunfire Pillar's: broad and heavy. */
export const HEAVY: TornadoShape = {
  ...{ waist: 0.32, crown: 1.15, foot: 0.56, waistAt: 70, crownAt: 430 },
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
  /** What winds round it. It takes the place of all bands but one, and of the
   * stones, as far as it is there (0 to 1): else neither could be read. */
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
/** Between two stations of the funnel itself (px). */
const COARSE = 16;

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

/** All of the funnel in one tone, or with `line` only a line round it. */
function body(g: G, f: Funnel, color: number, alpha: number, line = 0) {
  const { tip, time, seed, pointed } = f.t;
  g.fillStyle(color, alpha);
  for (const side of line ? [-1, 1] : [0]) {
    strip.begin();
    for (let h = Math.max(0, tip - line); ; h += COARSE) {
      const at = Math.min(h, f.high),
        { x, y } = f.middle(at),
        half = f.half(at),
        // Off the floor its end is a point, its line too.
        out = line * Math.min(1, 1 - pointed + Math.max(0, at - tip) / 24),
        ragged = (way: number) =>
          x +
          way *
            half *
            (1 +
              0.06 * Math.sin(at / 15 - time / 60 + way + seed) +
              0.06 * Math.sin(at / 37 - time / 95 + way * 2.5));
      if (side) strip.add(ragged(side) - side, y, ragged(side) + side * out, y);
      else strip.add(ragged(-1), y, ragged(1), y);
      if (at === f.high) break;
    }
    strip.fill(g);
  }
  // The near side of its foot, round on the floor.
  if (tip <= 0) {
    const { x, y } = f.middle(0),
      half = f.half(0) + line;
    g.fillEllipse(x, y, half * 2, half * 2 * TILT, 28);
  }
}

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
        foot = f.at(h, a, 1.05),
        swept = f.at(h, a + FLAMES.swept * TAU * lick, 1.05);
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

/** Tongues of fire that peel off where the bands go round its sides. */
function tongues(
  fx: Fx,
  f: Funnel,
  bands: readonly Band[],
  /** 0 in a crowd: none. */
  alone: number,
) {
  const { tones, time, depth, alpha = 1, tip, seed } = f.t,
    // Each is a picture, dear to paint: some of the turns throw one off.
    every = fx.lavish ? 2 : 3,
    from = Math.max(30, tip + POINT * 0.4),
    flames: Flame[] = [];
  if (alone <= 0) return;
  bands.forEach(({ phase }, i) => {
    for (const side of [0, 0.5])
      for (let n = Math.ceil(turnsTo(from) + phase - side); ; n++) {
        const h = heightAt(n + side - phase);
        if (h > f.high) break;
        if ((n + i + side * 2) % every) continue;
        const mine = i * 7 + side * 3 + n + seed,
          left = side === 0.5,
          at = f.at(h, left ? Math.PI : 0, 0.8),
          room = smoothstep(from, from + 50, h),
          size = (30 + 0.42 * f.half(h)) * (0.8 + 0.4 * hash(mine)) * room;
        flames.push({
          x: at.x,
          y: at.y + size * 0.3,
          wide: size * 1.15,
          tall: size * 1.35,
          seed: mine,
          time,
          tones,
          alpha: alpha * alone * room,
          turn: (left ? -1 : 1) * (0.42 + 0.3 * hash(mine + 5)),
          depth,
        });
      }
  });
  flamesTogether(fx, flames);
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
const SLIMMER = 0.12;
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

/** Draws it. What stands behind it is hidden: `depth` says who does. */
export function fireTornado(fx: Fx, g: G, t: Tornado) {
  const crowded = crowdedWith(fx),
    alone = 1 - crowded,
    f = new Funnel({ ...t, wide: (t.wide ?? 1) * (1 - SLIMMER * crowded) }),
    { shape, tones, time, alpha = 1, tip } = t;
  if (alpha <= 0.01 || f.high - Math.max(0, tip) < 20) return;
  const turned = (time / 1000) * shape.spin,
    count = fx.lavish ? shape.bands : Math.min(2, shape.bands),
    bands = Array.from({ length: count }, (_, i) => ({
      // It climbs: what was here is higher a moment later.
      phase: i / count - turned,
      phase0: i * 11,
      thick: (0.27 * shape.bands) / count,
    })),
    shade = mixColour(tones.deep, tones.ink, 0.55),
    room = 1 - (t.winds?.there ?? 0);
  tongues(fx, f, bands, alone);
  if (fx.lavish) stones(g, f, false, alpha * room, alone);
  t.winds?.draw(f, "behind");
  body(g, f, tones.ink, alpha, 3.5);
  body(g, f, shade, alpha);
  // Its far side, through the gaps, and the light of its core.
  const far = {
    color: mixColour(shade, tones.deep, 0.8),
    ...{ low: 0.15, high: 0.15, flames: 0 },
  };
  if (alone > 0)
    for (const band of bands)
      paintBand(g, f, band, false, alpha * alone, [far]);
  core(g, f, tones.body, alpha * alone * room, 0.5, 330);
  core(g, f, tones.gold, alpha * alone * room, 0.3, 230);
  const near = nearTones(tones);
  bands.forEach((band, i) => {
    const shown = i ? alpha * room : alpha;
    if (shown > 0) paintBand(g, f, band, true, shown, near);
  });
  if (fx.lavish) stones(g, f, true, alpha * room, alone);
  t.winds?.draw(f, "before");
}
/** A band on its near side, from its line to its heart. */
const nearTones = ({ ink, deep, body, gold, pale }: FireTones): Tone[] => [
  { color: ink, low: 0, high: 0, flames: 1, grow: 3 },
  { color: deep, low: 0, high: 0, flames: 1 },
  { color: body, low: 0.2, high: 0.1, flames: 0.78 },
  { color: gold, low: 0.36, high: 0.2, flames: 0.5, until: 560 },
  { color: pale, low: 0.5, high: 0.32, flames: 0.24, until: 330 },
];
/** Its hot heart, seen between the bands: a wavering flame up its middle. */
function core(
  g: G,
  f: Funnel,
  color: number,
  alpha: number,
  share: number,
  high: number,
) {
  const { tip, time } = f.t,
    low = Math.max(0, tip + POINT * 0.5 * f.t.pointed),
    top = Math.min(f.high, high);
  if (alpha <= 0 || top - low < 20) return;
  g.fillStyle(color, alpha);
  strip.begin();
  for (let i = 0; i <= 14; i++) {
    const h = low + ((top - low) * i) / 14,
      { x, y } = f.middle(h),
      half = f.half(h) * share * (1 - (i / 14) ** 2),
      off = f.half(h) * 0.16 * Math.sin(h / 26 - time / 85);
    strip.add(x + off - half, y, x + off + half, y);
  }
  strip.fill(g);
}
