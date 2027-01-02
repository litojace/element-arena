/**
 * The premiere's sheep, drawn: its pieces as SVG, each round its own joint.
 * It is of the cast, so it has the cast's line and eyes, not the painted
 * scenery's look. Side on, its chest to the right; sheep-rig.ts poses it.
 *
 * Units: a sheep is about 70 tall, its feet on 0, up is less than 0.
 */
import { outlined, PET_LINE_MAX } from "../../../art-outline";
import { bell } from "./sheep/bell";
import { sheepDefs } from "./sheep/brush";
import { irises, lids } from "./sheep/eyes";
import { fleece } from "./sheep/fleece";
import { head } from "./sheep/head";
import { legs } from "./sheep/legs";
import { CREAM, SNOWY, type SheepLook } from "./sheep/look";

/** Which way a head is turned: to its own side, or to us. */
export const HEAD_VIEWS = ["side", "front"] as const;
export type HeadView = (typeof HEAD_VIEWS)[number];
/** What a face does. `shut` is a blink; `sings` has its eyes shut too. */
export const SHEEP_FACES = ["calm", "shut", "happy", "sings", "wide"] as const;
export type SheepFace = (typeof SHEEP_FACES)[number];

/** The faces whose eyes are open. */
export const OPEN = ["calm", "wide"] as const;
export type OpenFace = (typeof OPEN)[number];

/** A piece's drawing, and its box round its joint, which is (0, 0). */
export interface SheepPiece {
  svg: string;
  x: number;
  y: number;
  w: number;
  h: number;
}
export type PieceName =
  | "legs"
  | "body"
  | "neck"
  | "bell"
  | `${HeadView}-${SheepFace}`
  | `${HeadView}-irises`
  | `${HeadView}-${OpenFace}-lids`;

const LOOKS = { a: CREAM, b: SNOWY };
/** (The two the owner chooses from.) */
const look = (): SheepLook =>
  LOOKS[(globalThis as { __sheep?: "a" | "b" }).__sheep ?? "a"];

/** Its outline, before art-outline.ts thins it: as heavy beside a champion's
 *  as its own, and the head's pieces are drawn bigger by HEAD_SIZE. */
const LINE = 1.75;
/** Its head is big for its body, as the whole cast's are. */
const HEAD_SIZE = 1.24;
const HEAD_BOX = { x: -42, y: -58, w: 86, h: 74 },
  EYE_BOX = { x: -22, y: -32, w: 49, h: 28 };
/** How far its irises may go from ahead, before they leave the ball. */
export const PUPIL_REACH = { x: 1.35 * HEAD_SIZE, y: 1 * HEAD_SIZE };
const big = (svg: string) => `<g transform="scale(${HEAD_SIZE})">${svg}</g>`;

/** Every piece, as it is painted. */
export function sheepPieces(): Record<PieceName, SheepPiece> {
  const k = look(),
    thin = LINE / HEAD_SIZE;
  const body =
    fleece(
      {
        id: "tail",
        cx: -30.5,
        cy: -37,
        rx: 6,
        ry: 5.4,
        puffs: 7,
        locks: 0.62,
        width: LINE,
      },
      k,
    ) +
    fleece(
      {
        id: "body",
        cx: 0,
        cy: -35,
        rx: k.wool.made === "tufts" ? 29 : 27.5,
        ry: k.wool.made === "tufts" ? 19.4 : 18,
        puffs: k.wool.made === "tufts" ? 12 : 15,
        phase: 0.1,
        width: LINE,
      },
      k,
    );
  const neck = fleece(
    {
      id: "neck",
      cx: 0,
      cy: 0,
      rx: 10.6,
      ry: 10.6,
      puffs: 9,
      phase: 0.2,
      locks: 0.8,
      width: LINE,
    },
    k,
  );
  const pieces = {
    legs: { svg: legs(k, LINE), x: -32, y: -28, w: 64, h: 30 },
    body: { svg: body, x: -46, y: -64, w: 86, h: 56 },
    neck: { svg: neck, x: -18, y: -18, w: 36, h: 36 },
    bell: {
      svg: k.wears === "bell" ? bell(k, LINE) : "",
      x: -18,
      y: -15,
      w: 34,
      h: 29,
    },
    ...Object.fromEntries(
      HEAD_VIEWS.flatMap((view) => [
        [`${view}-irises`, { svg: big(irises(view, k)), ...EYE_BOX }],
        ...OPEN.map((face) => [
          `${view}-${face}-lids`,
          { svg: big(lids(view, face, k)), ...EYE_BOX },
        ]),
        ...SHEEP_FACES.map((face) => [
          `${view}-${face}`,
          { svg: big(head(view, face, k, thin)), ...HEAD_BOX },
        ]),
      ]),
    ),
  } as Record<PieceName, SheepPiece>;
  for (const piece of Object.values(pieces))
    piece.svg = outlined(piece.svg, PET_LINE_MAX);
  return pieces;
}

/** A piece as a picture of its own, `q` px a unit. */
export const pieceSvg = ({ svg, x, y, w, h }: SheepPiece, q: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w * q}" height="${h * q}" viewBox="${x} ${y} ${w} ${h}">${sheepDefs(look())}${svg}</svg>`;
