/**
 * The cover of a raid arena or a Spire zone modeled in Blender, where each
 * piece comes and goes by itself (docs/modeled-courts.md): its pictures made
 * into textures cut in frames, one a piece, for a battle's rig to place.
 */
import type { Rect } from "@arena/shared";
import { paintSpireAtlas, type SpirePiece } from "../spire-court-art";
import { plainBlock, pieceRect, type PlainCourt } from "./modeled-court";
import { modeledPictures } from "./modeled-pictures";
import { inShelves, tucked } from "./piece-pack";

type Ctx = CanvasRenderingContext2D;

/** A stone, or the stairs, as cut.py lays them out (`<model>-cover.json`). */
export interface ModeledPiece {
  /** Its solid footprint on the court. */
  foot: Rect;
  /** Where it lies in the model's cover picture (that picture's px). */
  from: Rect;
  /** The same with its light on (the stairs, once a floor is cleared). */
  lit?: Rect;
  /** Its shade: where on the floor, and where in the shade picture. */
  shade: { at: Rect; from: Rect };
}
export interface ModeledPieces {
  /** The model's id: what its pictures' names start with. */
  name: string;
  cover: readonly ModeledPiece[];
  /** What shows where a picture couldn't be had. */
  plain: PlainCourt;
}

/**
 * Texture px per world px: a stone as sharp as the painted ones, its shade
 * soft.
 */
export const PIECE_DENSITY = { cover: 1.4, shade: 0.5 };

const drawFrom = (c: Ctx, picture: string, to: Rect, from: Rect) =>
  modeledPictures.draw(c, picture, to, { from });

export function coverPieces({ name, cover, plain }: ModeledPieces) {
  return cover.flatMap(({ foot, from, lit }, i) => {
    const to = pieceRect(foot);
    const look = (frame: string, from: Rect): SpirePiece => ({
      name: frame,
      ...to,
      paint: (c) => {
        if (!drawFrom(c, `${name}-cover`, to, from)) plainBlock(c, foot, plain);
      },
    });
    return [look(`cover-${i}`, from), ...(lit ? [look(`lit-${i}`, lit)] : [])];
  });
}
export const shadePieces = ({ name, cover }: ModeledPieces): SpirePiece[] =>
  cover.map(({ shade: { at, from } }, i) => ({
    name: `shade-${i}`,
    ...at,
    paint: (c) => void drawFrom(c, `${name}-shade`, at, from),
  }));

/** One texture: its key, its px per world px, and what lies in it. */
export interface PieceSheet {
  key: string;
  k: number;
  pieces: readonly SpirePiece[];
  /** Small pieces go under shorter ones (piece-pack.ts). */
  tuck?: boolean;
}
const packed = ({ pieces, k, tuck }: PieceSheet) =>
  (tuck ? tucked : inShelves)([...pieces], k);
export function sheetSize(sheet: PieceSheet) {
  const { width, height } = packed(sheet);
  return { width, height };
}
export const paintSheet = (c: Ctx, sheet: PieceSheet) =>
  paintSpireAtlas(c, packed(sheet).spots, sheet.k);

/** Cut a painted sheet's texture into its pieces' frames. */
export function frameSheet(
  textures: Phaser.Textures.TextureManager,
  sheet: PieceSheet,
) {
  if (!textures.exists(sheet.key)) return;
  const texture = textures.get(sheet.key);
  for (const { piece, x, y, pw, ph } of packed(sheet).spots)
    if (!texture.has(piece.name))
      texture.add(piece.name, 0, x + 1, y + 1, pw - 2, ph - 2);
}

/** Pictures loaded first and let go once painted (GroundTextures.ready). */
export const paintedFromPictures = (names: string[], owner: string) => ({
  here: () => modeledPictures.ready(names, owner),
  whenHere: () => modeledPictures.whenReady(names, owner),
  drop: () => modeledPictures.drop(names, owner),
});
