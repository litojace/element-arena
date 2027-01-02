/**
 * A pet's art painted once per skin into a canvas (pet-art.ts draws the
 * svg), shared by everything that shows pets moving: the battle
 * (pet-follow.ts, as a texture) and the Plaza (plaza/plaza-pets.ts, drawn
 * straight from the canvas). One paint per skin and view (its face, side,
 * back and the three-quarters between: pet-art.ts) for the whole game.
 */
import {
  PET_SKIN_BY_ID,
  type PetSkin,
} from "../../../../packages/shared/src/pets";
import { finishDrawing } from "./finish-drawing";
import { latestKept } from "./latest-kept";
import {
  PET_VIEWS,
  petLayers,
  petSvg,
  type PetLayerName,
  type PetView,
} from "./pet-art";

/** Canvas size (px) of the usual paint: a match's and the Plaza's pets. */
export const PET_TEXTURE = 160;
/**
 * Room round a pet's painted pictures (art units), its still picture and
 * each of its parts: a pet may reach past its art's 100-unit box (Nebula
 * Shell's ring, Void Howler's moon) and is never cut there (owner, 15 Dec:
 * "như có một hình chữ nhật limit vậy đó").
 */
export const PET_PART_PAD = 20;
/**
 * Where a still picture (paintPet) lies, in the art's units: its corner
 * PET_PART_PAD outside the art box's, its side the box's and the room on
 * both sides. Draw it there (its 100-unit box where the art's would be).
 */
export const PET_STILL_BOX = {
  x: -PET_PART_PAD,
  y: -PET_PART_PAD,
  size: 100 + 2 * PET_PART_PAD,
} as const;
/**
 * How finely a pet can be painted (px per art unit; its box is 100). A
 * place asks for the one its pet shows at on the screen (petPaintRes): a
 * picture painted at 1.6 and stretched over 2.6 to 7.5 device pixels a unit
 * (the Lobby's and the Shop's pets on a 3× phone) read soft, its outline
 * jagged (owner, 6 Dec). Finer costs memory, so a match keeps the usual.
 */
export const PET_PAINT_RES = [1.6, 2.4, 3.2, 4.8, 6.4] as const;
export type PetPaintRes = (typeof PET_PAINT_RES)[number];
/** The finest paint needed to show `pxPerUnit` device px a unit (the finest there is, past it). */
export function petPaintRes(pxPerUnit: number): PetPaintRes {
  return (
    PET_PAINT_RES.find((r) => r >= pxPerUnit - 0.05) ??
    PET_PAINT_RES[PET_PAINT_RES.length - 1]
  );
}

/**
 * The finest paint kept for every pet that asked for it: a match's, the
 * Plaza's and the story's. Finer ones (the Shop's stage, a sharp Lobby) are
 * kept for the last few pets only: 7 MB a pet, 13 the heaviest.
 */
const KEPT_FOR_ALL: PetPaintRes = 3.2;
const FINE_PETS_KEPT = 4;

const painting = new Map<string, Promise<HTMLCanvasElement | undefined>>();
const useFineStill = latestKept(FINE_PETS_KEPT, (key) => painting.delete(key));
/**
 * Paint a skin's art in a view once (a failed paint may try again later),
 * `res` px a unit.
 */
export function paintPet(
  skin: PetSkin,
  view: PetView = "front",
  res: PetPaintRes = PET_PAINT_RES[0],
) {
  const key = `${skin.id}:${view}@${res}`;
  // With its room round it (PET_STILL_BOX).
  const size = Math.round(PET_STILL_BOX.size * res);
  if (res > KEPT_FOR_ALL) useFineStill(skin.id, key);
  let job = painting.get(key);
  if (!job) {
    job = (async () => {
      const svg = petSvg(skin, {
        scope: `tex-${skin.id}-${view}`,
        view,
      })
        .replace(
          'viewBox="0 0 100 100"',
          `viewBox="${PET_STILL_BOX.x} ${PET_STILL_BOX.y} ${PET_STILL_BOX.size} ${PET_STILL_BOX.size}"`,
        )
        .replace("<svg ", `<svg width="${size}" height="${size}" `);
      const url = URL.createObjectURL(
        new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
      );
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) return undefined;
        ctx.drawImage(image, 0, 0, size, size);
        return canvas;
      } catch {
        return undefined;
      } finally {
        URL.revokeObjectURL(url);
      }
    })();
    painting.set(key, job);
    // A failed paint may try again later.
    void job.then((c) => {
      if (!c && painting.get(key) === job) painting.delete(key);
    });
  }
  return job;
}
/** A skin's art in every view (none if one fails to paint). */
export async function paintPetViews(
  skin: PetSkin,
): Promise<Record<PetView, HTMLCanvasElement> | undefined> {
  const all = await Promise.all(PET_VIEWS.map((v) => paintPet(skin, v)));
  if (all.some((c) => !c)) return undefined;
  return Object.fromEntries(PET_VIEWS.map((v, i) => [v, all[i]!])) as Record<
    PetView,
    HTMLCanvasElement
  >;
}
/** Start painting these skins ahead (as soon as a room shows them). */
export function preparePets(skins: readonly string[]) {
  for (const id of skins) {
    const skin = PET_SKIN_BY_ID[id];
    if (skin) {
      for (const view of PET_VIEWS) void paintPet(skin, view);
      // Its parts too, for moving it part by part (pet-rig.ts): painted
      // while the room fills, never mid-fight.
      void paintPetParts(skin);
    }
  }
}

/** One part of a pet, painted and trimmed to what it draws. */
export interface PetPart {
  layer: PetLayerName;
  image: HTMLCanvasElement;
  /** Where the trimmed picture sits, and its size, in the art's units. */
  x: number;
  y: number;
  w: number;
  h: number;
}
/** Texture px per art unit of the usual paint (a match's pets). */
export const PET_PART_SCALE = PET_TEXTURE / 100;
/** A skin's parts in each view, back to front. */
export type PetParts = Record<PetView, PetPart[]>;
const COLS = 6;
/** A cell's side with its room (art units). */
const CELL = PET_STILL_BOX.size;
const parting = new Map<string, Promise<PetPart[] | undefined>>();
const useFineParts = latestKept(FINE_PETS_KEPT, (key) => parting.delete(key));
/** One view's parts, painted once (a failed paint may try again later). */
function viewParts(
  skin: PetSkin,
  view: PetView,
  res: number,
  live: boolean,
  rest: () => Promise<void>,
) {
  const key = `${skin.id}:${view}@${res}${live ? ":live" : ""}`;
  if (res > KEPT_FOR_ALL) useFineParts(skin.id, key);
  let job = parting.get(key);
  if (!job) {
    job = paintView(skin, view, res, live, rest);
    parting.set(key, job);
    void job.then((parts) => {
      if (!parts && parting.get(key) === job) parting.delete(key);
    });
  }
  return job;
}
const noRest = () => Promise.resolve();
/**
 * Paint a skin's parts (pet-art.ts, `petLayers`) in these `views` once,
 * `res` px a unit, for moving them (pet-rig.ts): each view one picture with
 * every part in its own cell, decoded once, then each cell cut to what it
 * draws. Back to front, as the art stacks them. A view at a time, so a fine
 * paint (the Shop's) never holds one huge sheet. A view not asked for has
 * no parts. `rest` is asked before each small piece of work, for a place
 * that paints behind something that moves (story/comic/pace.ts).
 */
export async function paintPetViewParts(
  skin: PetSkin,
  views: Iterable<PetView>,
  res: number,
  rest: () => Promise<void> = noRest,
  live = false,
): Promise<PetParts | undefined> {
  const parts = Object.fromEntries(
    PET_VIEWS.map((v) => [v, [] as PetPart[]]),
  ) as PetParts;
  for (const view of views) {
    const painted = await viewParts(skin, view, res, live, rest);
    if (!painted) return undefined;
    parts[view] = painted;
  }
  return parts;
}
/** A skin's parts in every view (paintPetViewParts). */
export function paintPetParts(
  skin: PetSkin,
  res: PetPaintRes = PET_PAINT_RES[0],
  /**
   * For a canvas that draws its Mythical sprites live (drawWithMythic with
   * mythicSprites `orbit`): what those draw is left out of its parts
   * (Nebula Shell's ring). A match paints it in (pet-follow.ts).
   */
  live = false,
) {
  return paintPetViewParts(skin, PET_VIEWS, res, noRest, live);
}
/** The most pixels one sheet has, and the widest it is: a phone's canvas holds
 *  about 16 million, and its graphics card 8192 across. */
const SHEET_PIXELS = 15_000_000,
  SHEET_WIDE = 5400;
type PetLayers = ReturnType<typeof petLayers>;

/** One view's parts, a sheet at a time; undefined if one failed to paint. */
async function paintView(
  skin: PetSkin,
  view: PetView,
  res: number,
  live: boolean,
  rest: () => Promise<void>,
): Promise<PetPart[] | undefined> {
  await rest();
  const { defs, layers } = petLayers(
    skin,
    `rig-${skin.id}-${view}${live ? "-live" : ""}`,
    view,
    { live, moves: true },
  );
  const each = Math.max(
    1,
    Math.floor(SHEET_PIXELS / Math.round(CELL * res) ** 2),
  );
  const parts: PetPart[] = [];
  for (let i = 0; i < layers.length; i += each) {
    const sheet = { defs, layers: layers.slice(i, i + each) };
    const painted = await paintSheet(sheet, res, rest);
    if (!painted) return undefined;
    parts.push(...painted);
  }
  return parts;
}

/** Some of a view's parts, from one picture with each in its own cell. */
async function paintSheet(
  { defs, layers }: Pick<PetLayers, "defs" | "layers">,
  res: number,
  rest: () => Promise<void>,
): Promise<PetPart[] | undefined> {
  const cell = Math.round(CELL * res);
  const cols = Math.min(COLS, layers.length, Math.floor(SHEET_WIDE / cell)),
    rows = Math.ceil(layers.length / cols);
  // Each part in its own cell, the art's box PET_PART_PAD in from its corner.
  const cells = layers
    .map(
      ([, svg], i) =>
        `<g transform="translate(${(i % cols) * CELL + PET_PART_PAD} ${Math.floor(i / cols) * CELL + PET_PART_PAD})"><g clip-path="url(#pet-rig-cell)">${svg}</g></g>`,
    )
    .join("");
  const w = cols * cell,
    h = rows * cell;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${cols * CELL} ${rows * CELL}">` +
    defs +
    `<defs><clipPath id="pet-rig-cell"><rect x="${-PET_PART_PAD}" y="${-PET_PART_PAD}" width="${CELL}" height="${CELL}"/></clipPath></defs>` +
    cells +
    `</svg>`;
  const url = URL.createObjectURL(
    new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
  );
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    await rest();
    const sheet = document.createElement("canvas");
    sheet.width = w;
    sheet.height = h;
    // The same kind of canvas as the whole picture's (paintPet): its
    // edges are drawn exactly as the picture's are, so the parts put
    // together are the picture (no jump between them).
    const ctx = sheet.getContext("2d");
    if (!ctx) return undefined;
    ctx.drawImage(image, 0, 0, w, h);
    await rest();
    // Where each part draws is read from a copy in memory, once.
    // Where canvases draw on the graphics card, reading one back stalls
    // the frame (plaza-sprite.ts: seconds of the Plaza's frames), and
    // this read every cell of a skin as a pet first came into view: the
    // likely cause of CI runners' Plaza tests losing time (4 Dec). The
    // copy's edges can fall a pixel apart from the card's, so each box
    // keeps a pixel more.
    const probe = document.createElement("canvas");
    probe.width = w;
    probe.height = h;
    const pg = probe.getContext("2d", { willReadFrequently: true });
    if (!pg) return undefined;
    pg.drawImage(image, 0, 0, w, h);
    await rest();
    const data = pg.getImageData(0, 0, w, h).data;
    probe.width = probe.height = 0;
    const out: PetPart[] = [];
    for (const [i, [layer]] of layers.entries()) {
      await rest();
      const cx = (i % cols) * cell,
        cy = Math.floor(i / cols) * cell;
      const box = trim(data, w, cx, cy, cell);
      if (!box) continue;
      const part = document.createElement("canvas");
      part.width = box.w;
      part.height = box.h;
      part
        .getContext("2d")
        ?.drawImage(
          sheet,
          cx + box.x,
          cy + box.y,
          box.w,
          box.h,
          0,
          0,
          box.w,
          box.h,
        );
      out.push({
        layer,
        image: part,
        // (In the art's units: its cell's corner is PET_PART_PAD outside.)
        x: box.x / res - PET_PART_PAD,
        y: box.y / res - PET_PART_PAD,
        w: box.w / res,
        h: box.h / res,
      });
    }
    // A part nobody shows would keep the whole sheet (finish-drawing.ts).
    finishDrawing(out.map((p) => p.image));
    sheet.width = sheet.height = 0;
    return out;
  } catch {
    return undefined;
  } finally {
    URL.revokeObjectURL(url);
  }
}
/**
 * What a cell draws: the box round its pixels and a pixel more each side
 * (within the cell), or none for an empty cell. `data` is the whole
 * sheet's pixels, `width` px across.
 */
function trim(
  data: Uint8ClampedArray,
  width: number,
  x0: number,
  y0: number,
  n: number,
) {
  let minX = n,
    minY = n,
    maxX = -1,
    maxY = -1;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      if (data[((y0 + y) * width + x0 + x) * 4 + 3]) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
  if (maxX < 0) return null;
  minX = Math.max(0, minX - 1);
  minY = Math.max(0, minY - 1);
  maxX = Math.min(n - 1, maxX + 1);
  maxY = Math.min(n - 1, maxY + 1);
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}
