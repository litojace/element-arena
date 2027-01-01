// Where each Classic's drawing stands in version 1 and in 2.0 (art units): its
// top, its feet, its sides and its eyes. The comics size a villager and aim its
// bubble from these.
//   npx tsx scripts/pets/redesign/stance.ts
import { petLayers, type PetView } from "../../../apps/client/src/pets/pet-art";
import { designOf } from "../../../apps/client/src/pet-redesign/in-use";
import { usePetDesign } from "../../../apps/client/src/pet-redesign/registry";
import { withPage } from "../../champion-redesign/browser";
import { CASTS, CLASSICS } from "./drawn";

const VIEWS: readonly PetView[] = ["front", "front3q", "side", "back"];
/** Room round the art's box, and px a unit. */
const PAD = 20,
  PX = 4;
await withPage({ width: 200, height: 200 }, async (page) => {
  /** The box round what is painted, in art units. */
  const box = (svg: string) =>
    page.evaluate(
      async ({ svg, PAD, PX }) => {
        const image = new Image();
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        await image.decode();
        const c = document.createElement("canvas");
        c.width = image.width;
        c.height = image.height;
        const g = c.getContext("2d", { willReadFrequently: true })!;
        g.drawImage(image, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data;
        let [l, t, r, b] = [c.width, c.height, -1, -1];
        for (let p = 3; p < d.length; p += 4) {
          if (d[p]! < 128) continue;
          const i = (p - 3) / 4,
            x = i % c.width,
            y = Math.floor(i / c.width);
          l = Math.min(l, x);
          r = Math.max(r, x + 1);
          t = Math.min(t, y);
          b = Math.max(b, y + 1);
        }
        return [l, t, r, b].map((n) => n / PX - PAD);
      },
      { svg, PAD, PX },
    );
  const picture = (inner: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${(100 + 2 * PAD) * PX}" height="${(100 + 2 * PAD) * PX}" viewBox="${-PAD} ${-PAD} ${100 + 2 * PAD} ${100 + 2 * PAD}">${inner}</svg>`;
  for (const skin of CLASSICS)
    for (const view of VIEWS)
      for (const [cast, name] of CASTS) {
        usePetDesign(skin.species, designOf(skin.species, cast) ?? null);
        const { defs, layers } = petLayers(skin, "s", view);
        usePetDesign(skin.species, null);
        const all = await box(
          picture(defs + layers.map(([, svg]) => svg).join("")),
        );
        const eyes = layers.find(([part]) => part === "eyes");
        const e = eyes && (await box(picture(defs + eyes[1])));
        const [l, t, r, b] = all as [number, number, number, number];
        console.log(
          `${skin.name} ${view} ${name}`.padEnd(28),
          `top ${t.toFixed(1)} feet ${b.toFixed(1)} height ${(b - t).toFixed(1)} sides ${l.toFixed(1)}..${r.toFixed(1)}`,
          e
            ? `eyes at ${((e[1]! + e[3]!) / 2).toFixed(1)}, ${(((e[1]! + e[3]!) / 2 - t) / (b - t)).toFixed(2)} down`
            : "",
        );
      }
});
