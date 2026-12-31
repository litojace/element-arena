/**
 * A Spire zone modeled in Blender (scripts/court-blender, `spire-zone-<n>`;
 * docs/modeled-courts.md): its pictures made into the textures the Spire's
 * rig places (spire-court-rig.ts). A zone with no row here is painted by code
 * (spire-court-art.ts).
 *
 * One platform, one sky and every stone of the zone's five sets of cover, made
 * once behind the loading screen for the whole climb: going up a floor paints
 * only its number. The dusk that falls with the height is a tint on all of
 * them, as it is on the platform.
 */
import { RULES, type Rect, type Vec } from "@arena/shared";
import type { SpireCourtView } from "../spire-court-rig";
import {
  packSpirePieces,
  paintSpireAtlas,
  type SpirePiece,
} from "../spire-court-art";
import { MODELED_SPIRE_RECT } from "../spire-court-frame";
import { plainBlock, pieceRect, type PlainCourt } from "./modeled-court";
import { modeledPictures } from "./modeled-pictures";

type Ctx = CanvasRenderingContext2D;

/** A stone, or the stairs, as cut.py lays them out (`<zone>-cover.json`). */
export interface ModeledPiece {
  /** Its solid footprint on the court. */
  foot: Rect;
  /** Where it lies in the zone's cover picture (that picture's px). */
  from: Rect;
  /** The same with its light on (the stairs, once a floor is cleared). */
  lit?: Rect;
  /** Its shade: where on the floor, and where in the shade picture. */
  shade: { at: Rect; from: Rect };
}
export interface ModeledZone {
  /** The model's id: what its pictures' names start with. */
  name: string;
  cover: readonly ModeledPiece[];
  plain: PlainCourt;
  /** Where the lit stairs glow (world px). */
  glow: Vec;
}

/** The zones modeled so far. */
export const MODELED_ZONES: Partial<Record<number, ModeledZone>> = {};

/** The textures a zone is made into: its stones, their shade, and its sky in
 * two, so that none is spent on the part under the platform. */
const SHEETS = ["cover", "shade", "rows", "sides"] as const;
type SheetId = (typeof SHEETS)[number];
/**
 * Texture px per world px. The stones as sharp as the painted ones, the rest
 * soft; together no more px than a painted zone's
 * (tests/unit/modeled-spire.test.ts).
 */
const DENSITY: Record<SheetId, number> = {
  cover: 1.4,
  shade: 0.5,
  rows: 0.39,
  sides: 0.39,
};
/** The pictures (`<name>-…`) each sheet is made from. */
const PICTURE: Record<SheetId, string> = {
  cover: "cover",
  shade: "shade",
  rows: "around",
  sides: "around",
};

/** One of those textures, still to paint (court-paint/jobs.ts). */
export interface SpireSheetJob {
  kind: "spire-sheet";
  zone: number;
  sheet: SheetId;
}
type View = Pick<SpireCourtView, "zone" | "kind" | "look">;

/** The model a view of the Spire shows, unless it is painted by code or a
 * story court's own. */
export const modeledZoneOf = (v: View) =>
  v.look ? undefined : MODELED_ZONES[v.zone];

const FLOOR = { x: 0, y: 0, w: RULES.width, h: RULES.height };
/** How far the sky's pictures reach in under the platform: no seam. */
const UNDER = 4;
function skyPieces(sheet: "rows" | "sides"): (Rect & { name: string })[] {
  const { x, y, w, h } = MODELED_SPIRE_RECT,
    top = UNDER,
    bottom = RULES.height - UNDER,
    right = RULES.width - UNDER;
  return sheet === "rows"
    ? [
        { name: "top", x, y, w, h: top - y },
        { name: "bottom", x, y: bottom, w, h: y + h - bottom },
      ]
    : [
        { name: "left", x, y: top, w: UNDER - x, h: bottom - top },
        { name: "right", x: right, y: top, w: x + w - right, h: bottom - top },
      ];
}
export const SKY_NAMES = ["top", "bottom", "left", "right"];

function piecesOf(zone: ModeledZone, sheet: SheetId): SpirePiece[] {
  const { cover, plain } = zone;
  const draw = (c: Ctx, to: Rect, from: Rect) =>
    modeledPictures.draw(c, `${zone.name}-${sheet}`, to, { from });
  switch (sheet) {
    case "cover":
      return cover.flatMap(({ foot, from, lit }, i) => {
        const to = pieceRect(foot);
        const look = (name: string, from: Rect): SpirePiece => ({
          name,
          ...to,
          paint: (c) => {
            if (!draw(c, to, from)) plainBlock(c, foot, plain);
          },
        });
        return [
          look(`cover-${i}`, from),
          ...(lit ? [look(`lit-${i}`, lit)] : []),
        ];
      });
    case "shade":
      return cover.map(({ shade: { at, from } }, i) => ({
        name: `shade-${i}`,
        ...at,
        paint: (c) => void draw(c, at, from),
      }));
    default:
      return skyPieces(sheet).map((at) => ({
        ...at,
        paint: (c) => paintModeledSky(c, zone),
      }));
  }
}
const packed = ({ zone, sheet }: SpireSheetJob) =>
  packSpirePieces(piecesOf(MODELED_ZONES[zone]!, sheet), DENSITY[sheet]);

/** The platform and the world round it, in world px (the results' stage too). */
export const paintModeledFloor = (c: Ctx, { name, plain }: ModeledZone) =>
  void modeledPictures.draw(c, `${name}-floor`, FLOOR, { plain: plain.ground });
export const paintModeledSky = (c: Ctx, { name, plain }: ModeledZone) =>
  void modeledPictures.draw(c, `${name}-around`, MODELED_SPIRE_RECT, {
    plain: plain.wall,
  });

/** What a view needs painted: a boss floor keeps its raid's court, and shows
 * the zone's sky alone. */
export function spireSheetJobs(v: View | undefined): SpireSheetJob[] {
  if (!v || !modeledZoneOf(v)) return [];
  const sheets = v.kind === "boss" ? (["rows", "sides"] as const) : SHEETS;
  return sheets.map((sheet) => ({ kind: "spire-sheet", zone: v.zone, sheet }));
}
export const sheetKey = ({ zone, sheet }: SpireSheetJob) =>
  `spire-zone-${zone}-${sheet}`;
export const sheetDensity = ({ sheet }: SpireSheetJob) => DENSITY[sheet];
export function sheetSize(job: SpireSheetJob) {
  const { width, height } = packed(job);
  return { width, height };
}
export const paintSheet = (c: Ctx, job: SpireSheetJob) =>
  paintSpireAtlas(c, packed(job).spots, DENSITY[job.sheet]);

/** The pictures a view is painted from. */
const picturesFor = (v: View, { name }: ModeledZone) => [
  ...new Set([
    ...(v.kind === "boss" ? [] : [`${name}-floor`]),
    ...spireSheetJobs(v).map(({ sheet }) => `${name}-${PICTURE[sheet]}`),
  ]),
];
/** They are loaded first and let go once painted (GroundTextures.ready);
 * undefined where code paints the zone. */
export function spirePaintedFrom(v: View | undefined, owner: string) {
  const zone = v && modeledZoneOf(v);
  if (!zone) return undefined;
  const names = picturesFor(v, zone),
    who = `${owner} "${zone.name}"`;
  return {
    here: () => modeledPictures.ready(names, who),
    whenHere: () => modeledPictures.whenReady(names, who),
    drop: () => modeledPictures.drop(names, who),
  };
}

/** A sheet's texture, its pieces and its density, for the rig to place. */
export interface PlacedSheet {
  key: string;
  k: number;
  pieces: readonly SpirePiece[];
}
/** A view's sheets, each texture cut into its pieces' frames. */
export function framedSheets(
  textures: Phaser.Textures.TextureManager,
  v: View,
): PlacedSheet[] {
  return spireSheetJobs(v).map((job) => {
    const key = sheetKey(job),
      { spots } = packed(job);
    if (textures.exists(key)) {
      const texture = textures.get(key);
      for (const { piece, x, y, pw, ph } of spots)
        if (!texture.has(piece.name))
          texture.add(piece.name, 0, x + 1, y + 1, pw - 2, ph - 2);
    }
    return { key, k: DENSITY[job.sheet], pieces: spots.map((s) => s.piece) };
  });
}

/** What stands on this foot, by its frames' names; a foot with none is a mistake. */
export function standingOn({ name, cover }: ModeledZone, foot: Rect) {
  const i = cover.findIndex(
    ({ foot: f }) =>
      f.x === foot.x && f.y === foot.y && f.w === foot.w && f.h === foot.h,
  );
  if (i < 0)
    throw new Error(
      `${name}: nothing modeled for the cover at ${foot.x},${foot.y} (${foot.w}x${foot.h})`,
    );
  return {
    stone: `cover-${i}`,
    shadow: `shade-${i}`,
    lit: cover[i].lit ? `lit-${i}` : `cover-${i}`,
  };
}
