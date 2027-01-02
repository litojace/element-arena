/**
 * A raid arena modeled in Blender (scripts/court-blender, `raid-<arena>`;
 * docs/modeled-courts.md): its floor, the world round it, and the pillars that
 * stand on it, from pictures. An arena with no row here is painted by code
 * (raid-arena-art.ts, world-art/). What the fight reads off the floor (rings,
 * tiles, tracks) is drawn on either by raid-arena-art.ts.
 */
import { RULES } from "@arena/shared";
import { MODELED_RAID_RECT } from "../court-frame";
import type { RaidWorldId } from "../world-art";
import {
  PIECE_DENSITY,
  coverPieces,
  paintedFromPictures,
  shadePieces,
  type ModeledPieces,
  type PieceSheet,
} from "./modeled-pieces";
import { modeledPictures } from "./modeled-pictures";
import { RAID_CLOUD_DECK } from "./raid-cloud-deck";
import { RAID_COLISEUM } from "./raid-coliseum";
import { RAID_CONDUCTOR_RING } from "./raid-conductor-ring";
import { RAID_LAGOON } from "./raid-lagoon";
import { RAID_LANTERN_YARD } from "./raid-lantern-yard";
import { RAID_SUN_ATRIUM } from "./raid-sun-atrium";

type Ctx = CanvasRenderingContext2D;

/** The arenas modeled so far. `cover` is empty but for the Coliseum's pillars. */
export const MODELED_ARENAS: Partial<Record<RaidWorldId, ModeledPieces>> = {
  "cloud-deck": RAID_CLOUD_DECK,
  "raid-coliseum": RAID_COLISEUM,
  "conductor-ring": RAID_CONDUCTOR_RING,
  lagoon: RAID_LAGOON,
  "lantern-yard": RAID_LANTERN_YARD,
  "sun-atrium": RAID_SUN_ATRIUM,
};

const FLOOR = { x: 0, y: 0, w: RULES.width, h: RULES.height };
export const paintModeledArena = (c: Ctx, { name, plain }: ModeledPieces) =>
  void modeledPictures.draw(c, `${name}-floor`, FLOOR, { plain: plain.ground });
export const paintModeledWorld = (c: Ctx, { name, plain }: ModeledPieces) =>
  void modeledPictures.draw(c, `${name}-around`, MODELED_RAID_RECT, {
    plain: plain.wall,
  });

/** An arena's pillars, or their shade: a texture to paint (court-paint/jobs.ts). */
export interface RaidSheetJob {
  kind: "raid-sheet";
  arena: RaidWorldId;
  sheet: keyof typeof PIECE_DENSITY;
}
export const raidSheetJobs = (arena: RaidWorldId): RaidSheetJob[] =>
  MODELED_ARENAS[arena]?.cover.length
    ? (["cover", "shade"] as const).map((sheet) => ({
        kind: "raid-sheet",
        arena,
        sheet,
      }))
    : [];
export function raidSheet({ arena, sheet }: RaidSheetJob): PieceSheet {
  const model = MODELED_ARENAS[arena]!;
  return {
    key: `${model.name}-${sheet}`,
    k: PIECE_DENSITY[sheet],
    pieces: sheet === "cover" ? coverPieces(model) : shadePieces(model),
  };
}

/** What is painted from an arena's pictures: its floor always. */
export interface RaidParts {
  world: boolean;
  pillars: boolean;
}
/** The pictures those are painted from; undefined where code paints it. */
export function raidPaintedFrom(
  arena: RaidWorldId,
  { world, pillars }: RaidParts,
  owner: string,
) {
  const model = MODELED_ARENAS[arena];
  if (!model) return undefined;
  const parts = [
    "floor",
    ...(world ? ["around"] : []),
    ...(pillars ? raidSheetJobs(arena).map(({ sheet }) => sheet) : []),
  ];
  return paintedFromPictures(
    parts.map((part) => `${model.name}-${part}`),
    `${owner} "${model.name}"`,
  );
}
