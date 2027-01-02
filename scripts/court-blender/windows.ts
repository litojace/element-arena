// What every layout for Blender is made of: windows of the game's px, one
// shape for the duel courts (layout.ts), the raid arenas (raid-layout.ts) and
// the Spire's zones (spire-layout.ts). render.py builds a scene from it.
import { RULES, type Hazard, type Rect } from "../../packages/shared/src/index";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import {
  BLOCK_PAD,
  SHARP_SIDE,
  sharpSides,
  type SurroundPiece,
} from "../../apps/client/src/court-frame";
import {
  CRISP_BLEED,
  crispPieces,
  type CrispPiece,
} from "../../apps/client/src/courts/raid-crisp";
import { WORLD_DENSITY } from "../../apps/client/src/world-art";
import type { PondLife } from "../../apps/client/src/courts/lily-marsh-afloat";

/** x0, x1, y0, y1 in the game's px. */
export type Window = [number, number, number, number];
export interface Spot {
  x: number;
  y: number;
}
export interface ModelLayout {
  /** The model's own folder of scripts here. */
  folder: string;
  /** What stops fighters and shots, each on its solid footprint. */
  cover: readonly Rect[];
  hazards: readonly Hazard[];
  /** What each part to render shows. */
  windows: Record<string, Window>;
  /**
   * The cover doesn't stand there all together, all the time: it comes in sets
   * (the Spire) or breaks (Cragmuff's pillars). So each piece is modeled as if
   * it stood alone, and its shade is a picture of its own, not the floor's.
   */
  alone?: true;
  /**
   * The one piece of a duel court's cover that rises and sinks, by its place in
   * `cover`. The floor (`dress`) shows what it comes out of, not the piece or
   * its shade: that lies in the piece's own picture, shown and hidden with it.
   */
  comes?: number;
  /** The crisp strips beside the court, packed into the surround's picture
   * (sides.py): which part each is cut from, and the game's own places. */
  sides?: readonly (SurroundPiece & { part: string; bleed: number })[];
  /** The crisp strips round a raid arena's floor, packed into its world's
   * picture (raid_strips.py), and how sharp that picture is beside them. */
  strips?: {
    soft: number;
    bleed: number;
    pieces: readonly (CrispPiece & { part: string })[];
  };
  /** What cuts its pictures, where that is not cut.py. */
  cut?: string;
  /** How wide the court is, with `sides`. */
  wide?: number;
  /** What floats on each pool, from the client's own table, which its live
   * water passes round (Lily Marsh). */
  afloat?: readonly PondLife[];
}

/** The ground a fight is played on. */
export const COURT: Window = [0, RULES.width, 0, RULES.height];

export const windowOf = ({ x, y, w, h }: Rect, pad = 0): Window => [
  x - pad,
  x + w + pad,
  y - pad,
  y + h + pad,
];
/** Each piece of cover's own picture: its footprint and a little room. */
export const coverWindows = (cover: readonly Rect[]) =>
  Object.fromEntries(
    cover.map((foot, i) => [`cover-${i}`, windowOf(foot, BLOCK_PAD)] as const),
  );
/** Each piece's own shade on the floor: as far as a thing no taller than its
 * footprint is deep throws it, and the soft edge past that. */
export const shadeWindows = (cover: readonly Rect[]) =>
  Object.fromEntries(
    cover.map(({ x, y, w, h }, i) => {
      const [left, right, top, bottom] = COURT,
        soft = 24;
      return [
        `shade-${i}`,
        [
          Math.max(left, x - soft),
          Math.min(right, Math.ceil(x + w + h * WORLD_ART.sun.x + soft)),
          Math.max(top, y - soft),
          Math.min(bottom, Math.ceil(y + h + h * WORLD_ART.sun.y + soft)),
        ] satisfies Window,
      ] as const;
    }),
  );
/** What a court with crisp sides adds to its layout: a part to render for each
 * side, and where its pieces go. */
export function sidesOf(): Pick<ModelLayout, "sides" | "wide" | "windows"> {
  const { bleed, density } = SHARP_SIDE;
  const partAt = (x: number) => `side-${x < 0 ? 0 : 1}`;
  const sides = sharpSides().map((s) => ({
    ...s,
    part: partAt(s.at.x),
    bleed,
  }));
  const windows = Object.fromEntries(
    ["side-0", "side-1"].map((part) => {
      const at = sides.filter((s) => s.part === part).map((s) => s.at);
      return [
        part,
        windowOf(
          {
            x: at[0].x,
            y: at[0].y,
            w: at[0].w,
            h: at.reduce((tall, { h }) => tall + h, 0),
          },
          bleed / density,
        ),
      ] as const;
    }),
  );
  return { sides, wide: RULES.width, windows };
}
/** What a raid arena with crisp strips adds to its layout: a part to render for
 * each edge of the floor, and where its pieces go. */
export function stripsOf(): Pick<ModelLayout, "strips" | "windows"> {
  const PARTS = { left: "side-0", right: "side-1", back: "side-2" };
  const pieces = crispPieces().map((p) => ({ ...p, part: PARTS[p.along] }));
  const windows = Object.fromEntries(
    Object.values(PARTS).map((part) => {
      const own = pieces.filter((p) => p.part === part);
      const [x0, x1, y0, y1] = windowRound(
        own.flatMap(({ at: { x, y, w, h } }) => [
          { x, y },
          { x: x + w, y: y + h },
        ]),
      );
      // Whole px past what the coarsest piece's bleed asks for.
      const room = Math.ceil(CRISP_BLEED / own[0].density) + 1;
      return [part, [x0 - room, x1 + room, y0 - room, y1 + room]] as const;
    }),
  ) as Record<string, Window>;
  return {
    strips: { soft: WORLD_DENSITY, bleed: CRISP_BLEED, pieces },
    windows,
  };
}
/** The smallest window that holds all of these spots. */
export function windowRound(spots: readonly Spot[]): Window {
  const x = spots.map((s) => s.x),
    y = spots.map((s) => s.y);
  return [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)];
}
