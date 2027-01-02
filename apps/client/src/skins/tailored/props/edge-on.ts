import { group, path, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { widened } from "../widened";
import { ringEdges, type TiltedRing } from "./tilted-ring";

/**
 * A flat ornament worn at the middle of the brow or of a hat's front, seen from
 * the side: its face is turned away, so it is narrow, and its thickness shows
 * between the face and what it is fixed to. Never the front's picture pushed
 * across.
 */
export interface EdgeOn {
  /** Its outline as in front, round 0,0 (absolute M, L, Q, C and Z only). */
  shape: string;
  /** What its thickness is made of. */
  wall: string;
  /** Its face as in front, round 0,0. */
  face: string;
  /** How thick it is, in art units. */
  deep: number;
  /** How much of the face's width is left. */
  wide?: number;
}
/** Where it sits: a point of the front edge, and how far that edge leans back. */
export interface EdgePlace {
  at: Pt;
  turn: number;
}
/** The face still looks at us a little, as the whole head does in profile. */
const WIDE = 0.42;
/** Steps of the thickness: close enough that a corner leaves no notch. */
const STEP = 0.4;

export const edgeOn = (
  { at, turn }: EdgePlace,
  { shape, wall, face, deep, wide = WIDE }: EdgeOn,
) => {
  const narrow = widened(shape, wide),
    steps = Math.ceil(deep / STEP);
  const swept = (extra: string) =>
    Array.from({ length: steps }, (_, i) =>
      group(
        path(narrow, wall, extra),
        `translate(${(deep * (steps - i)) / steps} 0)`,
      ),
    ).join("");
  return group(
    // The outline of the whole thickness first, then its own color inside it.
    swept("") + swept(' stroke="none"') + group(face, `scale(${wide} 1)`),
    `translate(${at.join(" ")}) rotate(${turn})`,
  );
};

/** A circle as a path `edgeOn` can narrow. */
export const roundShape = (r: number) => {
  const c = +(r * 0.5523).toFixed(2);
  return `M0 ${-r}C${c} ${-r} ${r} ${-c} ${r} 0C${r} ${c} ${c} ${r} 0 ${r}C${-c} ${r} ${-r} ${c} ${-r} 0C${-r} ${-c} ${-c} ${-r} 0 ${-r}Z`;
};

/** The front end of a band worn round the head, in profile. */
export const bandFrontEnd = (band: TiltedRing): EdgePlace => {
  const at = ringEdges(band, "left" satisfies RedesignView),
    [top] = at(0),
    [low] = at(1),
    [middle] = at(0.5);
  return {
    at: middle!,
    turn: (Math.atan2(top![0] - low![0], low![1] - top![1]) * 180) / Math.PI,
  };
};
