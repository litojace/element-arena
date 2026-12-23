/**
 * A figure's shadow on the ground, in two parts (owner, 22 Dec: every
 * figure's shadow must be drawn right):
 *
 * - its contact: small and dark, right under the feet, as wide as they are;
 * - its cast: soft, as big as its body, falling the way the scenery's own
 *   shadows fall (backdrops/backdrop.ts GroundLight). With no clear light it
 *   lies round about the feet.
 *
 * Up on a thing (a bench, a step) there is only the contact, hardly nearer
 * than the feet's line, so nothing hangs over the thing's front edge.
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
/** Up on a thing it is no wider than the feet: a post's top is no wider. */
const PAST_FEET_UP = 1;
/** But no less than a pair of feet: with one lifted, it was a dot. */
const NARROWEST_UP = 0.16;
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
  sits: a.pose === "sit",
});

/** How far right of the picture's middle, in the panel's heights. */
const across = ({ spot, share, inPicture }: Stand) =>
  ((spot.x - 50) / 100) * (inPicture ? FRAME.w / FRAME.h : PAGE_SHAPE * share);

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
 * The contact, left to right on the figure's picture: never wider than the
 * top of the thing it is on, whatever wings hang past it (ComicActor.onWide).
 */
function contactOf(stance: Stance, tall: number, stand: Stand, floats: number) {
  const { left, right } = floats > 0 || stand.sits ? underBody(stance) : stance;
  const middle = (left + right) / 2,
    half = Math.min(right - left, (stand.onWide ?? Infinity) * tall) / 2;
  return { left: middle - half, right: middle + half };
}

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

/** The shadow's place and shape, as `.sc-shade`'s style. */
export function shadeStyle(
  { figure, stance }: PaintedPose,
  stand: Stand,
  floats: number,
  { shadows: light, groundEnds }: Ground,
): Record<string, string> {
  const tall = figure.bottom - figure.top;
  const middle = (figure.left + figure.right) / 2;
  const under = contactOf(stance, tall, stand, floats);
  const feet = (under.right - under.left) / tall;
  const wide = stand.up
    ? Math.min(
        Math.max(NARROWEST_UP, feet * PAST_FEET_UP),
        stand.onWide ?? Infinity,
      )
    : Math.max(NARROWEST, feet * PAST_FEET);
  const flat = stand.up ? FLAT_UP : FLAT;
  const aside = ((under.left + under.right) / 2 - middle) / tall / wide;
  const cast = castEllipse(
    stance.breadth / tall / 2,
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
    "--aside": percent(aside),
    "--down": percent(stand.up ? BELOW_FEET_UP : BELOW_FEET),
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
