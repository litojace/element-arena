/**
 * A pet's art painted once per skin into a canvas (pet-art.ts draws the
 * svg), shared by everything that shows pets moving: the battle
 * (pet-follow.ts, as a texture) and the Plaza (plaza/plaza-pets.ts, drawn
 * straight from the canvas). One paint per skin for the whole game.
 */
import {
  PET_SKIN_BY_ID,
  type PetSkin,
} from "../../../../packages/shared/src/pets";
import { petSvg } from "./pet-art";

/** Canvas size (px): sharp at the closest zoom on a 3× phone. */
export const PET_TEXTURE = 160;

const painting = new Map<string, Promise<HTMLCanvasElement | undefined>>();
/** Paint a skin's art once (a failed paint may try again later). */
export function paintPet(skin: PetSkin) {
  let job = painting.get(skin.id);
  if (!job) {
    job = (async () => {
      const svg = petSvg(skin, { scope: `tex-${skin.id}` }).replace(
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
    painting.set(skin.id, job);
    // A failed paint may try again later.
    void job.then((c) => {
      if (!c) painting.delete(skin.id);
    });
  }
  return job;
}
/** Start painting these skins ahead (as soon as a room shows them). */
export function preparePets(skins: readonly string[]) {
  for (const id of skins) {
    const skin = PET_SKIN_BY_ID[id];
    if (skin) void paintPet(skin);
  }
}

