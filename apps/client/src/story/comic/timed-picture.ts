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
   * `at` ms on for `ms` (a wave rolls in). Still: it's in its place.
   * `aboard`: someone rides it, so it eases just as their leg does
   * (comic-timing.ts, wayAt) and they stay where they sit.
   */
  slide?: {
    from: { x: number; y: number };
    at: number;
    ms: number;
    aboard?: true;
  };
  /**
   * Its fades are the story itself (the lanterns of a garden going dark), so
   * they play with Reduce motion too, slower.
   */
  always?: boolean;
}

const isTimed = (t: PictureTiming) =>
  t.at !== undefined || t.until !== undefined || !!t.slide;

/** `nodes` in a wrapper that keeps `timing`, or as they are if it has none. */
export function timed(
  timing: PictureTiming,
  nodes: HTMLElement[],
): HTMLElement[] {
  if (!nodes.length || !isTimed(timing)) return nodes;
  const { at, until, over, slide, always } = timing;
  const classes = [
    "sc-timed",
    at !== undefined && "is-coming",
    until !== undefined && "is-going",
    slide && "is-sliding",
    slide?.aboard && "is-ridden",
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
  });
  wrapper.append(...nodes);
  return [wrapper];
}

/** When the last of it has come, gone or arrived, ms from the panel's start. */
export function timingEnds({ at, until, over = 600, slide }: PictureTiming) {
  return Math.max(
    0,
    at === undefined ? 0 : at + over,
    until === undefined ? 0 : until + over,
    slide ? slide.at + slide.ms : 0,
  );
}
