import { expect, test } from "@playwright/test";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Looking through the Shop's pets shows each at the finest paint there is.
// Every one was kept until the game was closed: 498 MB for all 67
// (docs/network-performance.md, "Fine pictures of pets").

const here = dirname(fileURLToPath(import.meta.url));
const at = (p: string) => "/@fs" + resolve(here, "../..", p);
const FINEST = 6.4;
const USUAL = 1.6;

test("the Shop's fine pictures are let go of, but for the last few pets", async ({
  page,
}) => {
  await page.goto("/");
  /** Look at eight pets one after another; which are still in memory after. */
  const kept = async (res: number) => {
    await page.evaluate(
      async ({ paint, pets, res }) => {
        const { paintPet, paintPetParts } = await import(paint);
        const { PET_SKIN_BY_ID } = await import(pets);
        const seen: WeakRef<HTMLCanvasElement>[][] = [];
        for (const skin of Object.values(PET_SKIN_BY_ID).slice(0, 8)) {
          const parts = Object.values(await paintPetParts(skin, res, true));
          const still = await paintPet(skin, "front", res);
          seen.push(
            [
              still,
              ...(parts as { image: HTMLCanvasElement }[][])
                .flat()
                .map((p) => p.image),
            ].map((c) => new WeakRef(c)),
          );
        }
        (window as any).__seen = seen;
      },
      {
        paint: at("apps/client/src/pets/pet-paint.ts"),
        pets: at("packages/shared/src/pets.ts"),
        res,
      },
    );
    await page.requestGC();
    return page.evaluate(() =>
      ((window as any).__seen as WeakRef<HTMLCanvasElement>[][]).map((pet) =>
        pet.some((c) => c.deref()),
      ),
    );
  };
  await expect
    .poll(() => kept(FINEST), { timeout: 60_000 })
    .toEqual([false, false, false, false, true, true, true, true]);
  // A match's and the Plaza's stay: nothing is painted twice in a fight.
  expect(await kept(USUAL)).toEqual(Array(8).fill(true));
});
