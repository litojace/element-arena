// Terradon's stone as it breaks, without its rig: what
// story-comic-stone.spec.ts reads the pixels of.
import { drawCrumbling } from "../../../apps/client/src/story/comic/cast/stone-coat/crumbles";
import {
  PICTURES,
  TALL,
  WIDE,
} from "../../../apps/client/src/story/comic/cast/stone-coat/frame";
import { pictureUrl } from "../../../apps/client/src/story/comic/scenery/pictures";

/** Below this an edge's own soft pixel, not a thing drawn there. */
const SOFT = 40;

const canvas = () => {
  const made = document.createElement("canvas");
  made.width = WIDE;
  made.height = TALL;
  return made.getContext("2d", { willReadFrequently: true })!;
};
const strengthOf = (g: CanvasRenderingContext2D) =>
  g.getImageData(0, 0, WIDE, TALL).data.filter((_, i) => i % 4 === 3);

async function picture(name: string) {
  const img = new Image();
  img.src = pictureUrl(name);
  await img.decode();
  return img;
}

/** What still stands `t` ms after the poke, beside the whole stone: its
 *  pixels outside the stone's outline, and those gone from inside it. */
export async function standingAt(t: number) {
  const art = {
    stone: await picture(PICTURES.stone),
    grass: await picture(PICTURES.grass),
    rubble: await picture(PICTURES.rubble),
  };
  const whole = canvas();
  whole.drawImage(art.stone, 0, 0);
  // The first layer is what stands; each piece in the air has one after it.
  const layers: CanvasRenderingContext2D[] = [];
  drawCrumbling(
    canvas(),
    art,
    t,
    (draw) => {
      const g = canvas();
      draw(g);
      layers.push(g);
    },
    false,
  );
  const stone = strengthOf(whole),
    now = strengthOf(layers[0]);
  let outside = 0,
    gone = 0;
  stone.forEach((strength, i) => {
    if (!strength && now[i] > SOFT) outside++;
    if (strength === 255 && now[i] < SOFT) gone++;
  });
  return { outside, gone };
}
