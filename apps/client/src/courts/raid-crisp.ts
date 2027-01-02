/**
 * The crisp strips of a modeled raid arena: its back wall and its two long
 * sides, as a duel court's `sharpSides` (court-frame.ts). The world round an
 * arena is one soft picture, and its middle never shows, for the arena's floor
 * covers it (battle/raid-world.ts). The strips lie there, finer, in pieces: the
 * same picture, the same memory (scripts/court-blender/raid_strips.py).
 */
import { RULES, type Rect } from "@arena/shared";
import { MODELED_RAID_RECT, type SurroundPiece } from "../court-frame";
import { WORLD_DENSITY, type RaidWorldId } from "../world-art";

/** The arenas that have them: the game and their models read it here. */
export const CRISP_RAIDS: ReadonlySet<RaidWorldId> = new Set([
  "lagoon",
  "conductor-ring",
  "cloud-deck",
  "lantern-yard",
]);

/** Picture px of the real thing round each piece, for a smooth edge. */
export const CRISP_BLEED = 3;
/** Right past the floor's back edge (world px; `density` picture px to one). */
const BACK = { tall: 88, wide: 800, density: 0.875 };
/** Beside its left and right edges, from as far up as the back strip goes. */
const SIDE = { wide: 60, tall: 200, pieces: 5, density: 1.1 };

export interface CrispPiece extends SurroundPiece {
  /** The edge of the floor it lies along. */
  along: "back" | "left" | "right";
}

/** The part of the picture that never shows, whole px inside it. */
const HOLE = {
  x: Math.ceil(-MODELED_RAID_RECT.x * WORLD_DENSITY),
  // One more row, which the band above may read at its edge.
  y: Math.ceil(-MODELED_RAID_RECT.y * WORLD_DENSITY) + 1,
};

const cell = (px: number, density: number) => px * density + 2 * CRISP_BLEED;
function pieceAt(
  along: CrispPiece["along"],
  at: Rect,
  density: number,
  x: number,
  y: number,
): CrispPiece {
  const from = {
    x: HOLE.x + x + CRISP_BLEED,
    y: HOLE.y + y + CRISP_BLEED,
    w: Math.round(at.w * density),
    h: Math.round(at.h * density),
  };
  return { along, at, from, density };
}

/** Every strip's pieces: the back wall's one above the other, and the sides'
 * in a row below them. */
export function crispPieces(): CrispPiece[] {
  const rows = RULES.width / BACK.wide,
    rowTall = cell(BACK.tall, BACK.density);
  const back = Array.from({ length: rows }, (_, i) =>
    pieceAt(
      "back",
      { x: i * BACK.wide, y: -BACK.tall, w: BACK.wide, h: BACK.tall },
      BACK.density,
      0,
      i * rowTall,
    ),
  );
  const sides = (["left", "right"] as const).flatMap((along, side) =>
    Array.from({ length: SIDE.pieces }, (_, i) =>
      pieceAt(
        along,
        {
          x: side ? RULES.width : -SIDE.wide,
          y: i * SIDE.tall - BACK.tall,
          w: SIDE.wide,
          h: SIDE.tall,
        },
        SIDE.density,
        (side * SIDE.pieces + i) * cell(SIDE.wide, SIDE.density),
        rows * rowTall,
      ),
    ),
  );
  return [...back, ...sides];
}
