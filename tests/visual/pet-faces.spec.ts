import { expect, test } from "@playwright/test";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// A pet's face shows through what it wears (owner, 4 Dec 2026: "soi kỹ mắt
// mũi miệng từng pet và skin ... phụ kiện phải phù hợp và dynamic với từng
// góc nhìn"). Hats rest on the crown with the brim above the eyes, in every
// view where the face shows; only a mask meant to go over the eyes covers
// them, and its lens lets them show.

const here = dirname(fileURLToPath(import.meta.url));
const src = (p: string) => "/@fs" + resolve(here, "../../apps/client/src", p);
const MODULES = {
  art: src("pets/pet-art.ts"),
  pets: "/@fs" + resolve(here, "../../packages/shared/src/pets.ts"),
};

/** Worn over the eyes on purpose, through a see-through lens. */
const OVER_THE_EYES = new Set(["scuba-mask"]);

test("what a pet wears leaves its eyes showing, in every view with a face", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.goto("/");
  const rows = await page.evaluate(async (m) => {
    const { petLayers } = await import(m.art);
    const { PET_SKIN_BY_ID } = await import(m.pets);
    const N = 400;
    const toCanvas = async (svg: string) => {
      const img = new Image();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
      await img.decode();
      const c = document.createElement("canvas");
      c.width = c.height = N;
      c.getContext("2d")!.drawImage(img, 0, 0, N, N);
      return c.getContext("2d")!.getImageData(0, 0, N, N).data;
    };
    const svgOf = (defs: string, layers: [string, string][]) =>
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${N}" height="${N}">${defs}${layers
        .map(([, s]) => s)
        .join("")}</svg>`;
    const out: {
      id: string;
      acc: string;
      view: string;
      covered: number;
      kept: number;
    }[] = [];
    const lum = (d: Uint8ClampedArray, i: number) =>
      0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
    // How much an eye's light and dark (its pupil, its shine) vary.
    const spread = (v: number[]) => {
      const mean = v.reduce((s, x) => s + x, 0) / v.length;
      return Math.sqrt(v.reduce((s, x) => s + (x - mean) ** 2, 0) / v.length);
    };
    for (const skin of Object.values(PET_SKIN_BY_ID) as any[]) {
      if (!skin.accessory) continue;
      for (const view of ["front", "front3q", "side"]) {
        const { defs, layers } = petLayers(skin, "f", view);
        const bare = layers.filter(
          ([n]: [string]) => n !== "accBack" && n !== "accFront",
        );
        // Where the eyes are: the eyes layer alone, opaque pixels (a brow
        // over them may tuck under a helm's brim).
        const eyes = await toCanvas(
          svgOf(
            defs,
            layers
              .filter(([n]: [string]) => n === "eyes")
              .map(([n, svg]: [string, string]) => [
                n,
                svg.replace(/<path class="pet-brow"[^>]*\/>/g, ""),
              ]),
          ),
        );
        const [a, b] = await Promise.all([
          toCanvas(svgOf(defs, layers)),
          toCanvas(svgOf(defs, bare)),
        ]);
        let inEyes = 0,
          covered = 0;
        const worn: number[] = [],
          bareLum: number[] = [];
        for (let i = 0; i < N * N * 4; i += 4) {
          if (eyes[i + 3] < 200) continue;
          inEyes++;
          worn.push(lum(a, i));
          bareLum.push(lum(b, i));
          if ([0, 1, 2].some((k) => Math.abs(a[i + k] - b[i + k]) > 40))
            covered++;
        }
        out.push({
          id: skin.id,
          acc: skin.accessory,
          view,
          covered: inEyes ? covered / inEyes : 0,
          kept: inEyes ? spread(worn) / Math.max(1, spread(bareLum)) : 1,
        });
      }
    }
    return out;
  }, MODULES);
  if (process.env.PET_FACES_MEASURE)
    for (const r of rows)
      console.log(
        r.id,
        r.view,
        r.acc,
        (r.covered * 100).toFixed(1) + "%",
        r.kept.toFixed(2),
      );
  expect(rows.length).toBeGreaterThan(30);
  // Only a mask may go over them, and through its lens they still read:
  // their pupils and shine keep over half their light and dark.
  const hidden = rows.filter((r) =>
    OVER_THE_EYES.has(r.acc) ? r.kept < 0.5 : r.covered > 0.12,
  );
  expect(
    hidden.map(
      (r) =>
        `${r.id} ${r.view}: ${(r.covered * 100).toFixed(0)}% covered, ${r.kept.toFixed(2)} kept`,
    ),
  ).toEqual([]);
});
