/**
 * How one picture of a Keeper gives way to the next (docs/den-keepers.md,
 * "One picture at a time"): it gathers itself up, is another picture in one
 * frame, and opens out again. Never two pictures at once: a ram that fades
 * into itself has two heads (LEAD, 22 Dec). The two are as tall and as wide
 * as each other when they change places, worked out from how large each is
 * painted, so nothing pops. Data and numbers only; ../posing.ts plays it.
 */
import type { View } from "../views";

/** How it stands at a moment: narrower, taller, moved up or down. */
export interface Shape {
  sx: number;
  sy: number;
  y?: number;
}
/** On the way there: when (0 to 1), and how it goes on from it. */
export interface Stand extends Shape {
  at?: number;
  ease?: string;
}
export interface Swap {
  /** The old picture, from whole to the change... */
  gathers: readonly Stand[];
  /** ...and the new one, from the change to whole. */
  opens: readonly Stand[];
  /** Each half, ms. */
  ms: { gather: number; open: number };
}
/** How large a picture is drawn: across, and up from its feet. */
export interface Size {
  w: number;
  h: number;
}
/** A picture at a change: which, how large, how far over the floor. */
export interface Pictured extends Size {
  view: View;
  lift: number;
}

export const WHOLE_SHAPE: Shape = { sx: 1, sy: 1 };

const QUICK = { gather: 85, open: 135 };
const SLIDING: Shape = { sx: 0.7, sy: 1.05 };
const HOPPING: Shape = { ...SLIDING, y: -5 };
/** Ink poured together, units: any picture of it can be this. */
const POOL: Size = { w: 54, h: 22 };
/** So much of each picture is ink, across and up: past it are drips, a tail. */
const INKY: Partial<Record<View, number>> = { wall: 0.74, rest: 0.8, flow: 1 };
const POURING = { gather: 300, open: 480 };
/** On the floor without feet: nothing to hop with. */
const NO_FEET: readonly View[] = ["flow", "crawl"];

/** Down on its folded legs, behind the rim of what it stands in. */
const FOLDED = { sx: 1.03, sy: 0.88 };
const LYING_DOWN = { gather: 440, open: 420 };
const STANDING_UP = { gather: 220, open: 440 };

/** Under the foam: the whole of it is behind its tub's front. */
export const DUCKED: Shape = { sx: 0.85, sy: 0.35 };
/** A bubble as it leaves the foam, still behind it. */
const BLOWN: Shape = { sx: 0.12, sy: 0.12, y: 8 };
const DIVING = { gather: 300, open: 520 };

/** From whole to `to`. */
export const gathering = (to: Shape): Stand[] => [
  { ...WHOLE_SHAPE, ease: "ease-in" },
  to,
];
/** From `from`, a little too far, and to whole. */
export const opening = (
  from: Shape,
  over = 0.65,
  ease = "ease-out",
): Stand[] => [
  { ...from, ease },
  { sx: 1.05, sy: 0.97, at: over, ease: "ease-in-out" },
  WHOLE_SHAPE,
];
/** The shape in which a picture `size` large is `as` large. */
const asLargeAs = (as: Size, size: Size): Shape => ({
  sx: as.w / size.w,
  sy: as.h / size.h,
});
/** Its ink poured together, whichever picture it is. */
export const poured = (view: View, { w, h }: Size): Shape => {
  const ink = INKY[view];
  if (!ink) throw new Error(`den keepers: no ink in the view ${view}`);
  return asLargeAs(POOL, { w: w * ink, h: h * ink });
};
/** Growing at a steady rate from very small, not in a jump at the start. */
const SWELLING = "cubic-bezier(0.5, 0, 0.75, 0.7)";

/** The new picture where the old one's `shape` left off, `y` off its feet. */
function goesOnFrom(shape: Shape, from: Pictured, to: Pictured, y = 0): Shape {
  const top = from.h * shape.sy - (shape.y ?? 0) + from.lift;
  return {
    sx: (from.w * shape.sx) / to.w,
    sy: (top + y - to.lift) / to.h,
    y,
  };
}

/** `keeps`: it is getting out of a place it keeps on the floor, or into it. */
export function swapOf(from: Pictured, to: Pictured, keeps = false): Swap {
  const views = [from.view, to.view];
  if (from.view !== to.view && views.includes("flow"))
    return {
      gathers: gathering(poured(from.view, from)),
      opens: opening(poured(to.view, to), 0.72, SWELLING),
      ms: POURING,
    };
  if (keeps && from.view === "rest" && to.view === "bubble")
    return {
      gathers: gathering(DUCKED),
      opens: opening(BLOWN, 0.8, SWELLING),
      ms: DIVING,
    };
  if (keeps && from.view === "bubble" && to.view === "rest")
    return {
      gathers: gathering(BLOWN),
      opens: opening(DUCKED),
      ms: { gather: DIVING.open, open: DIVING.gather + 80 },
    };
  // Down onto its folded legs, or up from them.
  if (keeps && to.view === "rest") {
    const down: Shape = { ...FOLDED, y: from.lift };
    return {
      gathers: [{ ...WHOLE_SHAPE, ease: "ease-in-out" }, down],
      opens: opening(goesOnFrom(down, from, to), 0.6),
      ms: LYING_DOWN,
    };
  }
  if (keeps && from.view === "rest") {
    const down: Shape = { ...FOLDED, y: to.lift };
    return {
      gathers: gathering(goesOnFrom(down, to, from)),
      opens: opening(down, 0.7, "ease-in-out"),
      ms: STANDING_UP,
    };
  }
  const shape = views.some((v) => NO_FEET.includes(v)) ? SLIDING : HOPPING;
  return {
    gathers: gathering(shape),
    opens: opening(
      from.view === to.view ? shape : goesOnFrom(shape, from, to, shape.y),
    ),
    ms: QUICK,
  };
}

/** Up a wall out of its pool, or back down into it: `down` units apart. */
export function poursOf(
  floor: Size & { view: View },
  /** Up from its middle, and down. */
  wall: Size & { bottom: number },
  down: number,
) {
  const stain = poured("wall", { w: wall.w, h: wall.h + wall.bottom });
  return {
    pool: poured(floor.view, floor),
    /** The stain on the floor's edge, its ink as large as the pool. */
    stain: { ...stain, y: down - wall.bottom * stain.sy },
  };
}

/** A snail's horns, in before it turns and out after, ms. */
export const HORNS_MS = 260;
/** To turn round and look the other way, ms. */
export const turnMs = (horned: boolean) =>
  QUICK.gather + QUICK.open + (horned ? 2 * HORNS_MS : 0);
