// Whether every light layer paints the same with only what it needs of its
// part's drawing (apps/client/src/animation/light-copies.ts) as with all of
// it: each skin's lights, at its last stage and as a fight wears them, both
// ways, pixel by pixel. Names the ones that differ and by how much.
//   npx tsx scripts/costumes-2-0/light-copies.ts [part of a skin's id]
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import type { Facing } from "../../apps/client/src/animation/controller";
import {
  lumeDrawings,
  rigAssets,
} from "../../apps/client/src/animation/assets";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { withPage } from "../champion-redesign/browser";
import { previewTailored } from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored";
import { directionOf, PICKED } from "./looks";

const [, , wanted = ""] = process.argv;
const VIEWS: Facing[] = ["down", "left", "up"];
for (const id of Object.keys(POLISHED) as (keyof typeof POLISHED)[])
  useRedesign(id, POLISHED[id]!);
for (const skin of Object.keys(PICKED))
  previewTailored(skin, directionOf("pick", skin));

interface Pair {
  key: string;
  whole: string;
  lean: string;
  width: number;
  height: number;
}
const pairsOf = (id: CharacterId, skin: string): Pair[] =>
  rigAssets(id, { skin, stage: 3 }, VIEWS, true)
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

await withPage({ width: 200, height: 200 }, async (page) => {
  let compared = 0,
    before = 0,
    after = 0;
  for (const { id: skin, champion } of CHAMPION_SKINS) {
    if (!skin.includes(wanted)) continue;
    const pairs = pairsOf(champion, skin);
    compared += pairs.length;
    for (const { whole, lean } of pairs) {
      before += whole.length;
      after += lean.length;
    }
    const apart = await page.evaluate(async (pairs) => {
      const found: string[] = [];
      for (const { key, whole, lean, width, height } of pairs) {
        const both: Uint8ClampedArray[] = [];
        for (const svg of [whole, lean]) {
          const image = new Image(width, height);
          image.src = URL.createObjectURL(
            new Blob([svg], { type: "image/svg+xml" }),
          );
          await image.decode();
          URL.revokeObjectURL(image.src);
          // Twice the size, where a small difference has more pixels to show in.
          const g = new OffscreenCanvas(width * 2, height * 2).getContext(
            "2d",
            { willReadFrequently: true },
          )!;
          g.drawImage(image, 0, 0, width * 2, height * 2);
          both.push(g.getImageData(0, 0, width * 2, height * 2).data);
        }
        // As seen: a color no more than its opacity shows. (At an opacity of 1
        // of 255 a rounding turns a color into quite another.)
        const [a, b] = both as [Uint8ClampedArray, Uint8ClampedArray];
        let most = 0;
        for (let i = 0; i < a.length; i += 4) {
          most = Math.max(most, Math.abs(a[i + 3]! - b[i + 3]!));
          for (let c = i; c < i + 3; c++)
            most = Math.max(
              most,
              Math.abs(a[c]! * a[i + 3]! - b[c]! * b[i + 3]!) / 255,
            );
        }
        if (most > 1) found.push(`${key}: ${most.toFixed(1)} of 255`);
      }
      return found;
    }, pairs);
    apart.forEach((line) => console.log(line));
  }
  console.log(
    `${compared} lights compared; ${(before / 1e6).toFixed(1)} MB to read whole, ${(after / 1e6).toFixed(1)} MB lean`,
  );
});
