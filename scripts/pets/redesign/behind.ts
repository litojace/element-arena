// Does what stands higher than a pet's back still show from behind it? A hat,
// a horn or a curl seen from the front or the side has to rise over the shell
// or the coat from the back too, though the back is nearer (LEAD's review of
// the first 13 looks, 30 Dec 2026). Measured on the drawings, standing.
// (tests/visual/pet-look-behind.spec.ts holds every look to it.)
import type { Page } from "playwright";
import type { PetSkin } from "../../../packages/shared/src/pets";
import { designOf } from "../../../apps/client/src/pet-redesign/in-use";
import {
  usePetDesign,
  type PetDesign,
} from "../../../apps/client/src/pet-redesign/registry";
import { petLayers, type PetView } from "../../../apps/client/src/pets/pet-art";

/** Pixels a unit, and how far over the pet's box a piece may reach. */
const PX = 2;
const OVER = 40;
/** A piece this much higher than the back (units) has to show over it. */
const HIGHER = 2.5;
/** How much of what rises from the front or side has to rise from behind. */
const STILL_SEEN = 0.5;
const FACING: readonly PetView[] = ["front", "front3q", "side"];
const BEHIND: readonly PetView[] = ["back3q", "back"];

/** How high each picture reaches (units over the ground's box, up is more). */
const heights = (page: Page, svgs: string[]) =>
  page.evaluate(
    async ({ svgs, PX, OVER }) => {
      const found: number[] = [];
      for (const svg of svgs) {
        const image = new Image();
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        await image.decode();
        const c = document.createElement("canvas");
        c.width = image.width;
        c.height = image.height;
        const g = c.getContext("2d", { willReadFrequently: true })!;
        g.drawImage(image, 0, 0);
        const { data } = g.getImageData(0, 0, c.width, c.height);
        let i = 3;
        while (i < data.length && data[i]! < 128) i += 4;
        const row = Math.floor(i / 4 / c.width);
        found.push(100 + OVER - row / PX);
      }
      return found;
    },
    { svgs, PX, OVER },
  );

/**
 * Its pieces that rise over its back from the front or side, and not from
 * behind. Measured whole, then without its `top` piece: a flag on the shell
 * doesn't stand in for the hat.
 */
export async function hiddenBehind(page: Page, skin: PetSkin) {
  const design = designOf(skin.species, "new")!;
  const look = design.looks![skin.id]!;
  const plain: PetDesign = {
    ...design,
    looks: { [skin.id]: { ...look, draw: () => ({}) } },
  };
  const picture = (which: PetDesign, view: PetView, top: boolean) => {
    usePetDesign(skin.species, which);
    const { defs, layers } = petLayers(skin, "b", view);
    const drawn = layers
      .filter(([layer]) => top || layer !== "accTop")
      .map(([, svg]) => svg)
      .join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${200 * PX}" height="${(100 + OVER) * PX}" viewBox="-50 ${-OVER} 200 ${100 + OVER}"><defs>${defs}</defs>${drawn}</svg>`;
  };
  const faults: string[] = [];
  for (const top of [true, false]) {
    const facing = await heights(
      page,
      FACING.map((view) => picture(design, view, top)),
    );
    const bare = await heights(
      page,
      FACING.map((view) => picture(plain, view, top)),
    );
    // Nothing of its own stands up: only the pet, taller in some views.
    if (!facing.some((y, i) => y - bare[i]! > HIGHER)) continue;
    const highest = Math.max(...facing);
    for (const view of BEHIND) {
      const [back, seen] = await heights(page, [
        picture(plain, view, top),
        picture(design, view, top),
      ]);
      const rises = highest - back!;
      if (rises > HIGHER && seen! - back! < rises * STILL_SEEN)
        faults.push(
          `${view}${top ? "" : " (without its top piece)"}: rises ${rises.toFixed(1)} over the back from the ${FACING[facing.indexOf(highest)]}, ${(seen! - back!).toFixed(1)} from behind`,
        );
    }
  }
  return faults;
}
