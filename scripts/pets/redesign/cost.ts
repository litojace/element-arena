// What each pet costs to draw in version 1 and in 2.0: its parts' texture area
// (trimmed as pet-paint.ts trims them, five views, in the art's square units)
// and its svg's size. Each look is held against today's heaviest of its rarity:
//   npx tsx scripts/pets/redesign/cost.ts
import {
  PET_SKIN_BY_ID,
  type PetSkin,
} from "../../../packages/shared/src/pets";
import { petLayers, type PetView } from "../../../apps/client/src/pets/pet-art";
import {
  designOf,
  type PetCast,
} from "../../../apps/client/src/pet-redesign/in-use";
import { usePetDesign } from "../../../apps/client/src/pet-redesign/registry";
import { withPage } from "../../champion-redesign/browser";
import { CASTS } from "./drawn";

const VIEWS: readonly PetView[] = [
  "front",
  "front3q",
  "side",
  "back3q",
  "back",
];
/** A part's room round the art's box, as pet-paint.ts's cells have. */
const PAD = 60,
  CELL = 100 + 2 * PAD,
  COLS = 5;

interface Cost {
  area: number;
  kb: number;
}
/** One view's parts, each in a cell of one picture. */
function sheet(skin: PetSkin, cast: PetCast, view: PetView) {
  usePetDesign(skin.species, designOf(skin.species, cast) ?? null);
  const { defs, layers } = petLayers(skin, "c", view);
  usePetDesign(skin.species, null);
  const w = COLS * CELL,
    h = Math.ceil(layers.length / COLS) * CELL;
  const cells = layers.map(
    ([, svg], i) =>
      `<g transform="translate(${(i % COLS) * CELL + PAD} ${Math.floor(i / COLS) * CELL + PAD})">${svg}</g>`,
  );
  return {
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${defs}${cells.join("")}</svg>`,
    bytes: defs.length + layers.reduce((sum, [, svg]) => sum + svg.length, 0),
    n: layers.length,
  };
}

const looks = Object.values(PET_SKIN_BY_ID) as PetSkin[];
const costs = new Map<string, Cost>();
await withPage({ width: 200, height: 200 }, async (page) => {
  for (const skin of looks)
    for (const [cast] of CASTS) {
      const views = VIEWS.map((view) => sheet(skin, cast, view));
      const area = await page.evaluate(
        async ({ views, CELL, COLS }) => {
          let sum = 0;
          for (const { svg, n } of views) {
            const image = new Image();
            image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
            await image.decode();
            const c = document.createElement("canvas");
            c.width = image.width;
            c.height = image.height;
            const g = c.getContext("2d", { willReadFrequently: true })!;
            g.drawImage(image, 0, 0);
            for (let i = 0; i < n; i++) {
              const d = g.getImageData(
                (i % COLS) * CELL,
                Math.floor(i / COLS) * CELL,
                CELL,
                CELL,
              ).data;
              let [x0, y0, x1, y1] = [CELL, CELL, -1, -1];
              for (let p = 3; p < d.length; p += 4) {
                if (!d[p]) continue;
                const x = ((p - 3) / 4) % CELL,
                  y = Math.floor((p - 3) / 4 / CELL);
                x0 = Math.min(x0, x);
                x1 = Math.max(x1, x);
                y0 = Math.min(y0, y);
                y1 = Math.max(y1, y);
              }
              if (x1 >= 0) sum += (x1 - x0 + 3) * (y1 - y0 + 3);
            }
          }
          return sum;
        },
        { views, CELL, COLS },
      );
      costs.set(`${skin.id}/${cast}`, {
        area,
        kb: views.reduce((sum, v) => sum + v.bytes, 0) / 1024,
      });
    }
});
const of = (skin: PetSkin, cast: PetCast) => costs.get(`${skin.id}/${cast}`)!;
const row = (name: string, pick: (cast: PetCast) => Cost) =>
  console.log(
    name.padEnd(24),
    CASTS.map(([cast, label]) => {
      const c = pick(cast);
      return `${label} ${Math.round(c.area)} / ${c.kb.toFixed(1)} KB`.padEnd(
        26,
      );
    }).join(""),
  );
for (const skin of looks.filter((s) => s.id.endsWith("-classic")))
  row(skin.name, (cast) => of(skin, cast));
for (const rarity of new Set(looks.map((s) => s.rarity))) {
  const same = looks.filter((s) => s.rarity === rarity);
  const most = (cast: PetCast, key: keyof Cost) =>
    Math.max(...same.map((s) => of(s, cast)[key]));
  row(`heaviest ${rarity}`, (cast) => ({
    area: most(cast, "area"),
    kb: most(cast, "kb"),
  }));
}
// Looks with more texture than today's heaviest of their rarity.
for (const [cast, label] of CASTS.slice(1))
  for (const skin of looks) {
    const limit = Math.max(
      ...looks
        .filter((s) => s.rarity === skin.rarity)
        .map((s) => of(s, "classic").area),
    );
    const over = of(skin, cast).area / limit - 1;
    if (over > 0)
      console.log(`over in ${label}: ${skin.id} +${(over * 100).toFixed(1)}%`);
  }
