// A look's light layers drawn both ways, with all of the part's drawing and
// with only what a light needs of it (apps/client/src/animation/light-copies.ts),
// and how far the two pictures are apart.
import type { CharacterId } from "@arena/shared";
import {
  lumeDrawings,
  rigAssets,
} from "../../apps/client/src/animation/assets";
import type { Facing } from "../../apps/client/src/animation/controller";
import type { SkinLook } from "../../apps/client/src/creature-design";

const VIEWS: Facing[] = ["down", "left", "right", "up"];
/** How many times its size a light is drawn to compare: a small difference has more pixels to show in. */
export const DRAWN = 2;
/** A pixel that shifts by more than this (of 255) counts as shifted. */
export const SEEN = 8;

export interface LightPair {
  key: string;
  whole: string;
  lean: string;
  width: number;
  height: number;
}
/** Each light of a look, as a fight wears it, drawn both ways. */
export const lightPairs = (id: CharacterId, look: SkinLook): LightPair[] =>
  // Its own list of facings: the game's would answer from memory.
  rigAssets(id, look, [...VIEWS], true)
    .filter(({ key }) => !key.includes("~lume"))
    .flatMap(({ key, url, width, height }) => {
      const svg = atob(url.slice(url.indexOf(",") + 1)),
        lean = lumeDrawings(svg, true);
      return lumeDrawings(svg).map((whole, i) => ({
        key: key + whole.layer.key,
        whole: whole.svg,
        lean: lean[i]!.svg,
        width,
        height,
      }));
    });

/** A light that isn't the same: its largest difference, and how much shifts. */
export interface Shift {
  key: string;
  most: number;
  shifted: number;
}
/** Runs in the page: the pairs that differ, and by how much. */
export async function shiftsIn([pairs, seen, drawn]: readonly [
  LightPair[],
  number,
  number,
]): Promise<Shift[]> {
  const found: Shift[] = [];
  for (const { key, whole, lean, width, height } of pairs) {
    const both: Uint8ClampedArray[] = [];
    for (const svg of [whole, lean]) {
      const image = new Image(width, height);
      image.src = URL.createObjectURL(
        new Blob([svg], { type: "image/svg+xml" }),
      );
      await image.decode();
      URL.revokeObjectURL(image.src);
      const g = new OffscreenCanvas(width * drawn, height * drawn).getContext(
        "2d",
        {
          willReadFrequently: true,
        },
      )!;
      g.drawImage(image, 0, 0, width * drawn, height * drawn);
      both.push(g.getImageData(0, 0, width * drawn, height * drawn).data);
    }
    // As seen: a color no more than its opacity shows. (At an opacity of 1 of
    // 255 a rounding turns a color into quite another.)
    const [a, b] = both as [Uint8ClampedArray, Uint8ClampedArray];
    let most = 0,
      shifted = 0;
    for (let i = 0; i < a.length; i += 4) {
      let here = Math.abs(a[i + 3]! - b[i + 3]!);
      for (let c = i; c < i + 3; c++)
        here = Math.max(
          here,
          Math.abs(a[c]! * a[i + 3]! - b[c]! * b[i + 3]!) / 255,
        );
      most = Math.max(most, here);
      if (here > seen) shifted++;
    }
    if (most > 1) found.push({ key, most, shifted });
  }
  return found;
}
