import type { CharacterId } from "@arena/shared";
import { group, path, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Drape } from "../drape";
import { widened } from "../widened";
import { swept } from "./swept";
import { ringEdges, sides, type TiltedRing } from "./tilted-ring";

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
  /** Drawn larger or smaller than its own units. */
  size?: number;
}
/** The face still looks at us a little, as the whole head does in profile. */
const WIDE = 0.42;

export const edgeOn = (
  place: EdgePlace,
  { shape, wall, face, deep, wide = WIDE }: EdgeOn,
) => {
  const thickness = swept(widened(shape, wide), deep);
  return onEdge(
    place,
    // The outline of the whole thickness first, then its own color inside it.
    path(thickness, wall, ' stroke-linejoin="round"') +
      path(thickness, wall, ' stroke="none"') +
      group(face, `scale(${wide} 1)`),
  );
};

/** A piece with a side view of its own, placed like the others. */
export const onEdge = ({ at, turn, size = 1 }: EdgePlace, art: string) =>
  // Named, so that a test can tell which costumes have a side view of their own.
  `<g data-worn="edge-on" transform="translate(${at.map((v) => +v.toFixed(2)).join(" ")}) rotate(${+turn.toFixed(1)})${size === 1 ? "" : ` scale(${size})`}">${art}</g>`;

/** A circle as a path `edgeOn` can narrow. */
export const roundShape = (r: number) => {
  const c = +(r * 0.5523).toFixed(2);
  return `M0 ${-r}C${c} ${-r} ${r} ${-c} ${r} 0C${r} ${c} ${c} ${r} 0 ${r}C${-c} ${r} ${-r} ${c} ${-r} 0C${-r} ${-c} ${-c} ${-r} 0 ${-r}Z`;
};

/** How tall a piece of the brow a place's lean is read from. */
const REACH = 4;
/** A point of the brow's edge in profile, `out` units off the head. */
export const browPlace = (head: CharacterId, y: number, out = 0): EdgePlace => {
  const x = (at: number) => sides(head, "left", at)[0]!;
  return {
    at: [x(y) - out, y],
    turn: leanOf([x(y - REACH), y - REACH], [x(y + REACH), y + REACH]),
  };
};

/** The front edge of a cloth seen in profile (a hat's crown), at a height. */
export const clothFront = (on: Pick<Drape, "spot">, y: number): EdgePlace => {
  const end = (v: number): Pt => {
    const { x, y: down } = on.spot(-1, v);
    return [x, down];
  };
  return { at: end(y), turn: leanOf(end(y - REACH), end(y + REACH)) };
};
/** The lean of an edge that runs from one point down to another. */
export const leanOf = ([x, y]: Readonly<Pt>, [lowX, lowY]: Readonly<Pt>) =>
  (Math.atan2(x - lowX, lowY - y) * 180) / Math.PI;

/** The front end of a band worn round the head, in profile. */
export const bandFrontEnd = (band: TiltedRing): EdgePlace => {
  const at = ringEdges(band, "left" satisfies RedesignView),
    [top] = at(0),
    [low] = at(1),
    [middle] = at(0.5);
  return {
    at: middle!,
    turn: leanOf(top!, low!),
  };
};
