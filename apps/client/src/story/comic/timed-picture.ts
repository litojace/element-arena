/**
 * When a picture comes, moves and goes in a panel, for a backdrop's piece
 * (backdrops/backdrop.ts) and a prop (comic-types.ts) alike. Such a picture
 * stands in a wrapper the size of its layer, which fades and slides, so
 * where the picture lies and what it does by itself (a bob, a sway) stay
 * its own. story-scenery.css plays it.
 */
import { el } from "./panel-nodes";

export interface PictureTiming {
  /** It fades in at this ms of the panel (a lantern catches). Still: it's there. */
  at?: number;
  /** It fades out at this ms (a lantern goes out). Still: it's gone. */
  until?: number;
  /** How long a fade takes, in ms, if not the usual (story-scenery.css). */
  over?: number;
  /**
   * It slides to its place from this far off, in percent of the panel, from
   * `at` ms on for `ms` (a wave rolls in). Still: it's in its place. With
   * `asLeg` it starts and stops as gently as an actor's leg without a gait
   * (comic-timing.ts), so a boat and who sits in it glide as one. One that
   * `falls` goes faster and faster, as a dropped thing does; one that
   * `drifts` comes down at one pace, as the air lets a leaf; one that
   * `lands` is gone below that line (percent of the panel from the bottom),
   * so its place can lie under the ground: each stone of a fall goes into
   * the dust as it hits the ground, and none stops in the air.
   */
  slide?: {
    from: { x: number; y: number };
    at: number;
    ms: number;
    asLeg?: boolean;
    falls?: boolean;
    drifts?: boolean;
    lands?: number;
  };
  /**
   * It grows to its size from `x` by `y` of it, about a point of its layer
   * (percent), from `at` ms on for `ms`: a wave coming nearer from the
   * horizon, a ring running out over the ground. Still: at its size.
   */
  grow?: {
    from: { x: number; y: number };
    about: { x: number; y: number };
    at: number;
    ms: number;
  };
  /**
   * It stands upright, then leans to `to` degrees about a point of its layer
   * (percent), from `at` ms on for `ms`: someone who leans in to listen.
   * Still: leaning.
   */
  tilts?: {
    to: number;
    about: { x: number; y: number };
    at: number;
    ms: number;
  };
  /**
   * Its fades are the story itself (the lanterns of a garden going dark), so
   * they play with Reduce motion too, slower.
   */
  always?: boolean;
}

const isTimed = (t: PictureTiming) =>
  t.at !== undefined ||
  t.until !== undefined ||
  !!t.slide ||
  !!t.grow ||
  !!t.tilts;

/** `nodes` in a wrapper that keeps `timing`, or as they are if it has none. */
export function timed(
  timing: PictureTiming,
  nodes: HTMLElement[],
): HTMLElement[] {
  if (!nodes.length || !isTimed(timing)) return nodes;
  const { at, until, over, slide, grow, tilts, always } = timing;
  const classes = [
    "sc-timed",
    at !== undefined && "is-coming",
    until !== undefined && "is-going",
    slide && "is-sliding",
    slide?.asLeg && "is-leg",
    slide?.falls && "is-falling",
    slide?.drifts && "is-drifting",
    grow && "is-growing",
    tilts && "is-tilting",
    always && "is-always",
  ];
  const ms = (v: number | undefined) => (v === undefined ? v : `${v}ms`);
  const wrapper = el("div", classes.filter(Boolean).join(" "), {
    "--come": ms(at),
    "--go": ms(until),
    "--over": ms(over),
    "--slide-at": ms(slide?.at),
    "--slide-ms": ms(slide?.ms),
    "--slide-x": slide && `${slide.from.x}%`,
    "--slide-y": slide && `${slide.from.y}%`,
    "--grow-at": ms(grow?.at),
    "--grow-ms": ms(grow?.ms),
    "--grow-from": grow && `${grow.from.x} ${grow.from.y}`,
    "--grow-about": grow && `${grow.about.x}% ${grow.about.y}%`,
    "--tilt-at": ms(tilts?.at),
    "--tilt-ms": ms(tilts?.ms),
    "--tilt-to": tilts && `${tilts.to}deg`,
    "--tilt-about": tilts && `${tilts.about.x}% ${tilts.about.y}%`,
  });
  wrapper.append(...nodes);
  if (slide?.lands === undefined) return [wrapper];
  const ground = el("div", "sc-lands", { "--ground": `${slide.lands}%` });
  ground.append(wrapper);
  return [ground];
}

/** When the last of it has come, gone or arrived, ms from the panel's start. */
export function timingEnds({
  at,
  until,
  over = 600,
  slide,
  grow,
  tilts,
}: PictureTiming) {
  return Math.max(
    0,
    at === undefined ? 0 : at + over,
    until === undefined ? 0 : until + over,
    slide ? slide.at + slide.ms : 0,
    grow ? grow.at + grow.ms : 0,
    tilts ? tilts.at + tilts.ms : 0,
  );
}
