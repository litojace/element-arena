/**
 * A court modeled in Blender (scripts/court-blender, docs/modeled-courts.md):
 * its pictures drawn into the same canvases, at the same sizes, as a court
 * painted by code. The pictures are cut from one render of one scene, so
 * they meet without a seam.
 */
import {
  BLOCK_PAD,
  COURT_APRON,
  COURT_BEYOND,
  STANDS,
  MODELED_SURROUND_RECT,
} from "../court-frame";
import { RULES, type Rect } from "@arena/shared";
import { modeledPictures } from "./modeled-pictures";
import type { CourtArt, Ctx } from "./types";

/**
 * A court's cover as scripts/court-blender/cut.py lays it out in one
 * picture: each piece's solid footprint, and where in the picture it lies
 * (its px), with BLOCK_PAD of room round the footprint.
 */
export type ModeledCover = readonly { foot: Rect; from: Rect }[];

/** What shows where a picture couldn't be loaded: flat, but still clear. */
export interface PlainCourt {
  ground: string;
  wall: string;
  cover: string;
  coverEdge: string;
}

/** The piece modeled for this footprint, or the one most like it. */
function pieceFor(cover: ModeledCover, foot: Rect) {
  const apart = ({ foot: f }: ModeledCover[number]) =>
    Math.abs(f.w - foot.w) * 100 +
    Math.abs(f.h - foot.h) * 100 +
    Math.hypot(f.x - foot.x, f.y - foot.y);
  return cover.reduce((a, b) => (apart(b) < apart(a) ? b : a));
}

/** A piece's picture: its footprint and the room round it. */
export const pieceRect = ({ x, y, w, h }: Rect): Rect => ({
  x: x - BLOCK_PAD,
  y: y - BLOCK_PAD,
  w: w + 2 * BLOCK_PAD,
  h: h + 2 * BLOCK_PAD,
});

/** Cover without its picture: still there to see, on its whole footprint. */
export function plainBlock(c: Ctx, foot: Rect, plain: PlainCourt) {
  c.fillStyle = plain.cover;
  c.strokeStyle = plain.coverEdge;
  c.lineWidth = 3;
  c.fillRect(foot.x, foot.y, foot.w, foot.h);
  c.strokeRect(foot.x + 1.5, foot.y + 1.5, foot.w - 3, foot.h - 3);
}

const FLOOR = { x: 0, y: 0, w: RULES.width, h: RULES.height };

export function modeledCourt(
  name: string,
  cover: ModeledCover,
  plain: PlainCourt,
): CourtArt {
  const picture = (part: string) => `${name}-${part}`;
  const draw = (
    c: Ctx,
    part: string,
    to: Rect,
    how: { plain?: string; from?: Rect } = {},
  ) => modeledPictures.draw(c, picture(part), to, how);
  // The two strips past the back wall are one picture, the stands its foot.
  const back = (c: Ctx, bottom: number) =>
    draw(
      c,
      "back",
      {
        x: 0,
        y: bottom - COURT_BEYOND - STANDS,
        w: RULES.width,
        h: COURT_BEYOND + STANDS,
      },
      { plain: plain.wall },
    );
  return {
    pictures: ["floor", "dress", "back", "front", "around", "cover"].map(
      picture,
    ),
    floor(c, layout) {
      draw(c, "floor", FLOOR, { plain: plain.ground });
      // The bare court (the results' stage) has nothing to throw a shade.
      if (layout.obstacles.length) draw(c, "dress", FLOOR);
    },
    block(c, foot) {
      const drawn = draw(c, "cover", pieceRect(foot), {
        from: pieceFor(cover, foot).from,
      });
      if (!drawn) plainBlock(c, foot, plain);
    },
    stands: (c) => back(c, STANDS),
    beyond: (c) => back(c, COURT_BEYOND + STANDS),
    apron: (c) =>
      draw(
        c,
        "front",
        { x: 0, y: 0, w: RULES.width, h: COURT_APRON },
        { plain: plain.wall },
      ),
    surroundRect: MODELED_SURROUND_RECT,
    surround: (c) =>
      draw(
        c,
        "around",
        { ...MODELED_SURROUND_RECT, x: 0, y: 0 },
        { plain: plain.wall },
      ),
  };
}
