// Whether the pictures a tailored costume's right view borrows from the left
// (apps/client/src/animation/mirrored-art.ts) are the ones it would have
// painted: each part both ways, pixel by pixel.
//   npx tsx scripts/costumes-2-0/borrowed.ts
import type { Facing } from "../../apps/client/src/animation/controller";
import {
  partsFor,
  raisedArt,
  raisedKey,
  rigAssets,
  rigKey,
  skinSuffix,
} from "../../apps/client/src/animation/assets";
import { mirroredArt } from "../../apps/client/src/animation/mirrored-art";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import "../../apps/client/src/skins/tailored";
import { previewTailored } from "../../apps/client/src/skins/tailored/preview";
import { withPage } from "../champion-redesign/browser";
import { TRIAL } from "./looks";

const DIRS: Facing[] = ["down", "left", "right", "up"];
const BOX = "-20 -40 240 250";
const pairs = TRIAL.flatMap((id) =>
  (["a", "b"] as const).flatMap((direction) => {
    useRedesign(id, POLISHED[id]!);
    const look = { skin: `${id}-hon-viet`, stage: 3 },
      suffix = skinSuffix(id, look);
    previewTailored(look.skin, direction);
    rigAssets(id, look, [...DIRS], true);
    return (["rest", "raised"] as const).flatMap((arms) => {
      const [left, right] = (["left", "right"] as const).map((dir) =>
        creatureSvgRenderer(id, dir, "normal", look, false, arms, true),
      );
      const parts =
        arms === "rest"
          ? partsFor(id).filter((p) =>
              mirroredArt.has(rigKey(id, "right", p, suffix)),
            )
          : (["armR"] as const).filter(
              (arm) =>
                raisedArt.get(raisedKey(id, "right", arm, suffix))?.flipX,
            );
      return parts.map((part) => ({
        name: `${id} ${direction} ${part}${arms === "raised" ? " raised" : ""}`,
        left: left!(part, BOX),
        right: right!(part, BOX),
      }));
    });
  }),
);
await withPage({ width: 480, height: 500 }, async (page) => {
  for (const { name, left, right } of pairs) {
    const [most, many] = await page.evaluate(
      async ({ left, right }) => {
        const both: Uint8ClampedArray[] = [];
        for (const svg of [left, right]) {
          const image = new Image(480, 500);
          image.src = URL.createObjectURL(
            new Blob([svg], { type: "image/svg+xml" }),
          );
          await image.decode();
          const g = new OffscreenCanvas(480, 500).getContext("2d", {
            willReadFrequently: true,
          })!;
          // The art's middle, x = 100, is the middle of the box.
          if (svg === left) g.setTransform(-1, 0, 0, 1, 480, 0);
          g.drawImage(image, 0, 0, 480, 500);
          both.push(g.getImageData(0, 0, 480, 500).data);
        }
        const [a, b] = both as [Uint8ClampedArray, Uint8ClampedArray];
        let most = 0,
          many = 0;
        for (let i = 0; i < a.length; i += 4) {
          let apart = Math.abs(a[i + 3]! - b[i + 3]!);
          for (let c = i; c < i + 3; c++)
            apart = Math.max(
              apart,
              Math.abs(a[c]! * a[i + 3]! - b[c]! * b[i + 3]!) / 255,
            );
          most = Math.max(most, apart);
          if (apart > 24) many++;
        }
        return [most, many] as const;
      },
      { left, right },
    );
    console.log(
      `${name}: at most ${most.toFixed(0)} of 255, ${many} pixels past 24`,
    );
  }
});
