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
import {
  PET_VIEWS,
  petLayers,
  petSvg,
  type PetLayerName,
  type PetView,
} from "./pet-art";

/** Canvas size (px): sharp at the closest zoom on a 3× phone. */
export const PET_TEXTURE = 160;

const painting = new Map<string, Promise<HTMLCanvasElement | undefined>>();
/** Paint a skin's art in a view once (a failed paint may try again later). */
export function paintPet(skin: PetSkin, view: PetView = "front") {
  const key = `${skin.id}:${view}`;
  let job = painting.get(key);
  if (!job) {
    job = (async () => {
      const svg = petSvg(skin, {
        scope: `tex-${skin.id}-${view}`,
        view,
      }).replace(
        "<svg ",
        `<svg width="${PET_TEXTURE}" height="${PET_TEXTURE}" `,
      );
      const url = URL.createObjectURL(
        new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
      );
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = PET_TEXTURE;
        const ctx = canvas.getContext("2d");
        if (!ctx) return undefined;
        ctx.drawImage(image, 0, 0, PET_TEXTURE, PET_TEXTURE);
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
      if (!c) painting.delete(key);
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
/** Painted texture px per art unit. */
export const PET_PART_SCALE = PET_TEXTURE / 100;
/** A skin's parts in each view, back to front. */
export type PetParts = Record<PetView, PetPart[]>;
const COLS = 6;
const parting = new Map<string, Promise<PetParts | undefined>>();
/**
 * Paint a skin's parts (pet-art.ts, `petLayers`) in every view once, for
 * moving them (pet-rig.ts): one picture with every part in its own cell,
 * decoded once, then each cell cut to what it draws. Back to front, as the
 * art stacks them.
 */
export function paintPetParts(skin: PetSkin) {
  let job = parting.get(skin.id);
  if (!job) {
    job = (async () => {
      const views = PET_VIEWS.map((view) => ({
        view,
        ...petLayers(skin, `rig-${skin.id}`, view),
      }));
      // (Each view's gradients are the same: one set serves them all.)
      const defs = views[0].defs;
      const layers = views.flatMap(({ view, layers }) =>
        layers.map(([layer, svg]) => [view, layer, svg] as const),
      );
      const rows = Math.ceil(layers.length / COLS);
      const cells = layers
        .map(
          ([, , svg], i) =>
            `<g transform="translate(${(i % COLS) * 100} ${Math.floor(i / COLS) * 100})"><g clip-path="url(#pet-rig-cell)">${svg}</g></g>`,
        )
        .join("");
      const w = COLS * PET_TEXTURE,
        h = rows * PET_TEXTURE;
      const svg =
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${COLS * 100} ${rows * 100}">` +
        defs +
        `<defs><clipPath id="pet-rig-cell"><rect width="100" height="100"/></clipPath></defs>` +
        cells +
        `</svg>`;
      const url = URL.createObjectURL(
        new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
      );
      try {
        const image = new Image();
        image.src = url;
        await image.decode();
        const sheet = document.createElement("canvas");
        sheet.width = w;
        sheet.height = h;
        // The same kind of canvas as the whole picture's (paintPet): its
        // edges are drawn exactly as the picture's are, so the parts put
        // together are the picture (no jump between them).
        const ctx = sheet.getContext("2d");
        if (!ctx) return undefined;
        ctx.drawImage(image, 0, 0, w, h);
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
        const data = pg.getImageData(0, 0, w, h).data;
        probe.width = probe.height = 0;
        const parts = Object.fromEntries(
          PET_VIEWS.map((v) => [v, [] as PetPart[]]),
        ) as PetParts;
        layers.forEach(([view, layer], i) => {
          const cx = (i % COLS) * PET_TEXTURE,
            cy = Math.floor(i / COLS) * PET_TEXTURE;
          const box = trim(data, w, cx, cy, PET_TEXTURE);
          if (!box) return;
          const image = document.createElement("canvas");
          image.width = box.w;
          image.height = box.h;
          image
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
          parts[view].push({
            layer,
            image,
            x: box.x / PET_PART_SCALE,
            y: box.y / PET_PART_SCALE,
            w: box.w / PET_PART_SCALE,
            h: box.h / PET_PART_SCALE,
          });
        });
        return parts;
      } catch {
        return undefined;
      } finally {
        URL.revokeObjectURL(url);
      }
    })();
    parting.set(skin.id, job);
    void job.then((p) => {
      if (!p) parting.delete(skin.id);
    });
  }
  return job;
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
