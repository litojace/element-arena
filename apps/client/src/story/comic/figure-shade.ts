/**
 * A figure's shadow on the ground: one soft shape, as the films draw it
 * (owner, 31 Dec: two of them, one pale and one dark, were the old way).
 *
 * It is darkest under what stands there and pales to nothing round it, as
 * wide as the feet and the body near the ground. A tail on the ground has no
 * shadow of its own: on that side the one shadow reaches out a little past
 * it. In the air it is round, straight below, wider and paler the higher.
 * No light throws it to a side: only a shadow the story is about has a shape
 * (cast-shadow.ts).
 *
 * Up on a thing (a bench, a step) it lies hardly nearer than the feet's line,
 * so nothing hangs over the thing's front edge, and is no wider than that
 * thing's top. Where that top is as deep as a floor (`onDeep`) it is as round
 * as there.
 *
 * Where it lies and its shape are worked out here; shade-node.ts paints it.
 */
import {
  type Surface,
  type GroundEnds,
  type GroundPoint,
} from "./backdrops/backdrop";
import type { PaintedPose } from "./comic-actors";
import type { ComicActor, PanelSpot } from "./comic-types";
import { FRAME } from "./scenery/vale-frame";
import { topUnder } from "./tops";

/** How flat a circle on the floor looks, its height over its width. */
const FLAT = 0.28;
/** Flatter up on a thing: a bench's seat or a step is a narrow strip. */
const FLAT_UP = 0.15;
/** The shape of a page, wide over tall, that a shadow's place on the picture
 *  is worked out with. The page's own goes from 2.4 (1440 x 900) to 3 (852 x
 *  393): there somebody at the side stands farther out than this says. */
export const PAGE_SHAPE = 2.5;
/** From what stands there to its rim, where it is nothing: so many times as
 *  far from its middle. Up on a thing only its faint rim is past the body. */
const SOFT_EDGE = 1.3,
  SOFT_EDGE_UP = 1.18;
/** The least it is from its middle to its rim, in figure heights. */
const NARROWEST = 0.12;
/** Its rim is this far past a tail's end, in figure heights. (The Lobby's and
 *  the results' shadow reaches about as far: animation/tail-shade.ts.) */
const PAST_TAIL = 0.12;
/** How much of it lies nearer than the feet's line: they stand on it. */
const BELOW_FEET = 0.42;
/** Up on a thing, a touch of it: claws on a plank have to darken it. */
const BELOW_FEET_UP = 0.18;

/** Where a figure stands on the backdrop's picture. */
export interface Stand {
  spot: PanelSpot;
  /** The panel's share of the page's width. */
  share: number;
  /** Its spot is in percent of the picture, not of the panel (ComicActor.layer). */
  inPicture: boolean;
  /** Up on a thing (ComicActor.on), whose edge no shadow may run over. */
  up: boolean;
  /** The width of that thing's top, in figure heights, if it is narrow. */
  onWide?: number;
  /** That top is as deep as a floor, not a narrow strip. */
  onDeep?: boolean;
  /** That top's back edge, in percent of the panel: no shadow lies past it. */
  onBack?: number;
  /** It sits: its body is on the ground, whichever foot hangs lower. */
  sits: boolean;
}

/** Where `a` stands, in a panel with `share` of its page's width, where what
 *  it is up on has these tops (tops.ts). */
export const standOf = (
  a: ComicActor,
  share: number,
  tops: readonly Surface[] = [],
): Stand => ({
  spot: a.spot,
  share,
  inPicture: !!a.layer,
  // (Who floats is `on` nothing but the air: its shadow is on the floor.)
  up: !!a.on && !a.floats,
  onWide: a.onWide,
  onDeep: a.onDeep,
  onBack: topUnder(tops, a.spot.bottom)?.back,
  sits: a.pose === "sit",
});

/** How far right of the picture's middle, in the panel's heights. */
export const across = ({ spot, share, inPicture }: Stand) =>
  ((spot.x - 50) / 100) * (inPicture ? FRAME.w / FRAME.h : PAGE_SHAPE * share) +
  ((spot.aside ?? 0) * spot.height) / 100;

const percent = (share: number) => `${(share * 100).toFixed(2)}%`;

/** How far across an end lies at `up`: straight on past its last points. */
function endAt(end: readonly GroundPoint[], up: number) {
  const next = end.findIndex((p) => p.up <= up);
  if (next <= 0) return end[next < 0 ? end.length - 1 : 0].x;
  const far = end[next - 1],
    near = end[next];
  return near.x + ((far.x - near.x) * (up - near.up)) / (far.up - near.up);
}

/** The ends of the ground the figure is on, its feet's line at `floor`: one
 *  it stands past is another ground's (down on the sand beside a dock). */
function endsOf(
  { left, right, front }: GroundEnds,
  stand: Stand,
  floor: number,
) {
  const x = across(stand) * FRAME.h + FRAME.w / 2;
  return {
    left: left && x >= endAt(left, floor) ? left : undefined,
    right: right && x <= endAt(right, floor) ? right : undefined,
    front: front !== undefined && floor >= front ? front : undefined,
  };
}

/**
 * The shadow's box cut along the ground's ends, as a CSS polygon: a dark that
 * lay past a dock's end would lie on the clouds. `at`: the box's middle from
 * the figure's, and its size, all in figure heights; `floor`: the feet's
 * line there, in percent of the panel.
 */
function cutAlong(
  ends: GroundEnds,
  stand: Stand,
  floor: number,
  box: { at: number; wide: number; high: number },
) {
  const { left, right, front } = endsOf(ends, stand, floor);
  if (!left && !right && front === undefined) return undefined;
  const tall = stand.spot.height / 100;
  const down = (up: number) =>
    percent(1 - BELOW_FEET - (up - floor) / 100 / tall / box.high);
  const over = (x: number) => {
    const away = ((x - FRAME.w / 2) / FRAME.h - across(stand)) / tall;
    return percent(0.5 + (away - box.at) / box.wide);
  };
  // (Straight on past an end's last points. Far out where there is no end:
  // the cast reaches past its box.)
  const foot = front === undefined ? "999%" : down(front);
  const side = (end: readonly GroundPoint[] | undefined, far: string) => {
    const xs = end?.map(({ x }) => over(x)) ?? [far];
    return [
      `${xs[0]} -999%`,
      ...(end ?? []).map(({ up }, i) => `${xs[i]} ${down(up)}`),
      `${xs[xs.length - 1]} ${foot}`,
    ];
  };
  const edge = [...side(right, "999%"), ...side(left, "-999%").reverse()];
  return `polygon(${edge.join(", ")})`;
}

/** The box of a shadow up on a thing, cut at the back edge of that thing's top:
 *  past it the dark lay on the ground far behind. */
function cutAtBack({ spot, onBack }: Stand, below: number, high: number) {
  if (onBack === undefined) return undefined;
  const behind = (onBack - spot.bottom) / spot.height / high;
  return `inset(${percent(Math.max(0, 1 - below - behind))} 0 0)`;
}

/** What the shadow lies under, in rig units: its middle, and how far what
 *  stands there goes from it each side. */
function underIt({ stance }: PaintedPose, stand: Stand, floats: number) {
  const { left, right, middle, breadth, low } = stance;
  // In the air it is the body's. So it is under who sits, whose feet lie out
  // in front, whichever hangs lower.
  const ofBody = floats > 0 || stand.sits;
  const at = ofBody ? middle : (left + right) / 2;
  const feet = ofBody ? breadth / 2 : (right - left) / 2;
  if (stand.up) {
    // All of it near the ground has to lie on it (a turtle's shadow was much
    // too small there: owner, 22 Dec), and its feet with it, whatever trails
    // behind: a cape alone would draw the dark away from them.
    const from = Math.min(at - feet, low.left),
      to = Math.max(at + feet, low.right);
    return { at: (from + to) / 2, half: (to - from) / 2 };
  }
  // (Near the ground its body is as wide each side; a tail makes one longer.)
  const body = Math.min(at - low.left, low.right - at);
  return { at, half: Math.max(feet, body) };
}

/** A shadow's shape, in figure heights from its darkest spot. */
export interface ShadeShape {
  /** To its rim on the left and on the right, a tail left out. */
  half: number;
  /** So much farther on that side, a tail lying there. */
  tail: { left: number; right: number };
  /** Its height over its width, a tail left out. */
  flat: number;
}
/** Where it lies and what shape it has. */
export interface Shade {
  shape: ShadeShape;
  /** How far right of the figure's middle its darkest spot is, in figure
   *  heights. */
  aside: number;
  /** How much of it lies nearer than the feet's line. */
  below: number;
}

/** The shadow of `painted`, standing at `stand`, `floats` percent of the panel
 *  over the ground. */
export function shadeOf(
  painted: PaintedPose,
  stand: Stand,
  floats: number,
): Shade {
  const { figure, stance } = painted;
  const tall = figure.bottom - figure.top;
  const { at, half } = underIt(painted, stand, floats);
  const strip = stand.up && !stand.onDeep;
  const rim = stand.up
    ? Math.min((half / tall) * SOFT_EDGE_UP, (stand.onWide ?? Infinity) / 2)
    : Math.max(NARROWEST, (half / tall) * SOFT_EDGE);
  /** So much farther than `rim`, for what lies `out` from its middle. */
  const reach = (out: number) => {
    // (None hangs over a bench's edge, and none reaches out under who flies.)
    if (stand.up || floats > 0) return 0;
    const past = Math.max(0, out - half) / tall;
    return Math.max(0, half / tall + past + Math.min(past, PAST_TAIL) - rim);
  };
  return {
    shape: {
      half: rim,
      tail: {
        left: reach(at - stance.lies.left),
        right: reach(stance.lies.right - at),
      },
      flat: strip ? FLAT_UP : FLAT,
    },
    aside: (at - (figure.left + figure.right) / 2) / tall,
    below: strip ? BELOW_FEET_UP : BELOW_FEET,
  };
}

/** Its box round its darkest spot, in figure heights, with `tail` of its tail's
 *  reach there (1: all of it). */
export function shadeBox({ half, tail, flat }: ShadeShape, much = 1) {
  const left = half + tail.left * much,
    right = half + tail.right * much;
  return { left, right, wide: left + right, high: 2 * half * flat };
}

/** The shadow's place and size, as `.sc-shade`'s style. */
export function shadeStyle(
  { shape, aside, below }: Shade,
  stand: Stand,
  floats: number,
  groundEnds?: GroundEnds,
): Record<string, string> {
  const { spot } = stand;
  const { left, right, wide, high } = shadeBox(shape);
  const floor = spot.bottom - floats;
  /** Its box's middle from the figure's. */
  const at = aside + (right - left) / 2;
  // (What it is up on has ends of its own: ComicActor.onWide.)
  const cut = stand.up
    ? cutAtBack(stand, below, high)
    : groundEnds && cutAlong(groundEnds, stand, floor, { at, wide, high });
  return {
    left: `${spot.x}%`,
    bottom: `${floor}%`,
    height: `${spot.height * high}%`,
    "aspect-ratio": `${wide / high}`,
    "--aside": percent((at + (spot.aside ?? 0)) / wide),
    "--down": percent(below),
    // (It grows and shrinks about its darkest spot.)
    "--feet": percent(left / wide),
    // (From there to the middle of its figure's line, and back: farther.)
    "--stands": `${percent(-aside / wide)}, ${percent(0.5 - below)}`,
    "--back": `${percent(aside / wide)}, ${percent(below - 0.5)}`,
    ...(cut && { "clip-path": cut }),
  };
}

/** As its figure is `size` times as big, farther down a road: smaller about
 *  the spot its figure is, or it slid off sideways. For its transform. */
export const farther = (size: number) =>
  size === 1
    ? ""
    : ` translate(var(--stands)) scale(${size.toFixed(3)}) translate(var(--back))`;
