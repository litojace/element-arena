/**
 * A figure's shadow on the ground, in two parts (owner, 22 Dec: every
 * figure's shadow must be drawn right):
 *
 * - its contact: small and dark, right under the feet, as wide as they are;
 * - its cast: soft, as wide as its body near the ground at least, falling the
 *   way the scenery's own shadows fall (backdrops/backdrop.ts GroundLight).
 *   With no clear light it lies round about the feet.
 *
 * Up on a thing (a bench, a step) there is only the contact, hardly nearer
 * than the feet's line, so nothing hangs over the thing's front edge. It is
 * as wide as the body near the ground, or as that thing's top if narrower.
 * Where that top is as deep as a floor (`onDeep`) it is as round as there.
 *
 * Both are gradients on one element (story.css `.sc-shade`), so moving or
 * fading it moves and fades them, and no frame costs more than that.
 */
import type {
  Backdrop,
  GroundEnds,
  GroundLight,
  GroundPoint,
} from "./backdrops/backdrop";
import type { PaintedPose } from "./comic-actors";
import type { ComicActor, PanelSpot } from "./comic-types";
import type { Stance } from "./figure-box";
import { FRAME } from "./scenery/vale-frame";

/** How flat a circle on the floor looks, its height over its width. */
const FLAT = 0.3;
/** Flatter up on a thing: a bench's seat or a step is a narrow strip. */
const FLAT_UP = 0.15;
/** A page's shape, wide over tall (story.css: 2.4 to 2.6 on every screen). */
const PAGE_SHAPE = 2.5;
/** The contact: past the feet each side, and its least width, in figure heights. */
const PAST_FEET = 1.35,
  NARROWEST = 0.24;
/** Up on a thing it goes past the body by its faint rim, no more. */
const PAST_BODY = 1.18;
/** How much of it lies nearer than the feet's line: they stand on it. */
const BELOW_FEET = 0.42;
/** Up on a thing, a touch of it: claws on a plank have to darken it. */
const BELOW_FEET_UP = 0.18;
/** The cast's half size for a body's, its soft edge included. */
const SOFT_EDGE = 1.3;
/** How far along its reach its middle lies: under half, so it starts dark at
 *  the feet and never comes away from them. */
const MIDDLE = 0.4;
/** Toward us a shadow is drawn this much shorter: at its true length it
 *  reads as a ball's, under someone in the air. */
const TOWARD_US = 0.55;
/** How dark a cast is where no light has a side. */
const ROUND_DARK = 0.55;

/** This high in the air (percent of the panel) a shadow leans half as far, and
 *  its dark middle is half gone. */
const LEVEL_BY = 6,
  NEAR_GONE_BY = 6;

/** What a backdrop says of its ground. */
export type Ground = Pick<Backdrop, "shadows" | "groundEnds">;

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
  /** It sits: its body is on the ground, whichever foot hangs lower. */
  sits: boolean;
}

/** Where `a` stands, in a panel with `share` of its page's width. */
export const standOf = (a: ComicActor, share: number): Stand => ({
  spot: a.spot,
  share,
  inPicture: !!a.layer,
  // (Who floats is `on` nothing but the air: its shadow is on the floor.)
  up: !!a.on && !a.floats,
  onWide: a.onWide,
  onDeep: a.onDeep,
  sits: a.pose === "sit",
});

/** How far right of the picture's middle, in the panel's heights. */
const across = ({ spot, share, inPicture }: Stand) =>
  ((spot.x - 50) / 100) * (inPicture ? FRAME.w / FRAME.h : PAGE_SHAPE * share) +
  ((spot.aside ?? 0) * spot.height) / 100;

/** The way from a point on the floor to the figure, as it lies on the floor. */
function awayFrom(point: GroundPoint, stand: Stand) {
  const x = across(stand) - (point.x - FRAME.w / 2) / FRAME.h;
  const down = (point.up - stand.spot.bottom) / 100 / FLAT;
  return { x, down };
}

/** Which way a shadow falls (over 0: right, and toward us), one long. */
export function fallOf(light: GroundLight, stand: Stand) {
  if (light.from === "left") return { x: 1, down: 0 };
  if (light.from === "right") return { x: -1, down: 0 };
  const { x, down } = awayFrom(light.from, stand);
  const long = Math.hypot(x, down) || 1;
  return { x: x / long, down: down / long };
}

/**
 * The ellipse a body's shadow fills, from the circle under it drawn out along
 * `reach` (figure heights on the floor): its middle from the feet, and the
 * matrix that makes it of a circle one figure height across.
 */
export function castEllipse(
  halfBody: number,
  fall: { x: number; down: number },
  reach: number,
) {
  const x = fall.x * reach,
    y = fall.down * reach * FLAT * TOWARD_US;
  const half = halfBody * SOFT_EDGE,
    along = (1 - MIDDLE) ** 2;
  const xx = half ** 2 + along * x ** 2,
    xy = along * x * y,
    yy = (half * FLAT) ** 2 + along * y ** 2;
  const a = Math.sqrt(xx),
    b = xy / a;
  return {
    x: x * MIDDLE,
    y: y * MIDDLE,
    matrix: [2 * a, 2 * b, 0, 2 * Math.sqrt(yy - b ** 2)],
  };
}

const percent = (share: number) => `${(share * 100).toFixed(2)}%`;

/** What darkens the ground under someone who sits, or is in the air: all of
 *  it, not the one foot or curl that hangs lowest. */
const underBody = ({ middle, breadth }: Stance) => ({
  left: middle - breadth / 2,
  right: middle + breadth / 2,
});

/**
 * What the contact lies under, left to right on the figure's picture. Up on a
 * thing, with no cast round it, that is all of the body near the ground
 * (owner, 22 Dec: a turtle's was much too small for it).
 */
function contactOf(stance: Stance, stand: Stand, floats: number) {
  const feet = floats > 0 || stand.sits ? underBody(stance) : stance;
  if (!stand.up) return feet;
  return {
    left: Math.min(feet.left, stance.low.left),
    right: Math.max(feet.right, stance.low.right),
  };
}

/** How wide a body its cast is of, in figure heights: a shell or a round
 *  belly over its feet is wider than the whole figure is on average. */
export const bodyWide = ({ figure, stance: { breadth, low } }: PaintedPose) =>
  Math.max(breadth, low.right - low.left) / (figure.bottom - figure.top);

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

/** How far right of the figure's middle its feet are, in figure heights. */
export function feetAside(
  { figure, stance }: PaintedPose,
  stand: Stand,
  floats: number,
) {
  const tall = figure.bottom - figure.top;
  const { left, right } = contactOf(stance, stand, floats);
  return (left + right - figure.left - figure.right) / 2 / tall;
}

/** The shadow's place and shape, as `.sc-shade`'s style. */
export function shadeStyle(
  painted: PaintedPose,
  stand: Stand,
  floats: number,
  { shadows: light, groundEnds }: Ground,
): Record<string, string> {
  const { figure, stance } = painted;
  const tall = figure.bottom - figure.top;
  const under = contactOf(stance, stand, floats);
  const feet = (under.right - under.left) / tall;
  const wide = stand.up
    ? Math.min(feet * PAST_BODY, stand.onWide ?? Infinity)
    : Math.max(NARROWEST, feet * PAST_FEET);
  const strip = stand.up && !stand.onDeep;
  const flat = strip ? FLAT_UP : FLAT;
  const aside = feetAside(painted, stand, floats) / wide;
  const cast = castEllipse(
    bodyWide(painted) / 2,
    light ? fallOf(light, stand) : { x: 0, down: 0 },
    (light?.reach ?? 0) / (1 + floats / LEVEL_BY),
  );
  const floor = stand.spot.bottom - floats;
  // (What it is up on has ends of its own: ComicActor.onWide.)
  const cut =
    groundEnds && !stand.up
      ? cutAlong(groundEnds, stand, floor, {
          at: aside * wide,
          wide,
          high: wide * flat,
        })
      : undefined;
  return {
    left: `${stand.spot.x}%`,
    bottom: `${floor}%`,
    height: `${stand.spot.height * wide * flat}%`,
    "aspect-ratio": `${1 / flat}`,
    "--aside": percent(aside + (stand.spot.aside ?? 0) / wide),
    "--down": percent(strip ? BELOW_FEET_UP : BELOW_FEET),
    // (The cast's own box is one figure height square.)
    "--cast-size": percent(1 / (wide * flat)),
    "--cast": `translate(${percent(cast.x)}, ${percent(cast.y)}) matrix(${cast.matrix.map((n) => n.toFixed(3)).join(", ")}, 0, 0)`,
    // (High up the dark under the feet is gone, and only the soft one is left.)
    ...(floats > 0 && {
      "--near": (1 / (1 + floats / NEAR_GONE_BY)).toFixed(3),
    }),
    ...(cut && { "clip-path": cut }),
    "--cast-dark": String(stand.up ? 0 : (light?.dark ?? ROUND_DARK)),
  };
}
