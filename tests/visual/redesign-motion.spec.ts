import { expect, test, type Page } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CHARACTERS } from "../../packages/shared/src/characters";
import type { Gap } from "./harness/neck-gaps";
import type { Hidden } from "./harness/tail-flame";

/**
 * The redesigned champions hold together at every moment of every move, in
 * every view and skin, on the real rig (harness/rig-moments.ts steps it).
 * LOOKS=<key,...> (animation/rig-drawings.ts) narrows it while iterating.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const only = process.env.LOOKS?.split(",");
interface Look {
  key: string;
  look: { skin: string; stage?: number } | null;
}
/** A page with the redesigned champions in place, and one's every look. */
async function open(page: Page, id: string): Promise<Look[]> {
  await page.route("**/redesign-motion-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/redesign-motion-page");
  return page.evaluate(
    async ({ root, id, only }) => {
      Object.assign(window, { __redesign: "polished" });
      await import("/redesign.ts" as string);
      const { rigLooks } = await import(
        `/@fs${root}/apps/client/src/animation/rig-drawings.ts`
      );
      return (rigLooks() as (Look & { id: string })[]).filter(
        (l) => l.id === id && (!only || only.includes(l.key)),
      );
    },
    { root: ROOT, id, only },
  );
}

// Owner, 22 Dec: "Cindrake mới vẫn còn có khoảng trống phần cổ lúc làm action".
for (const id of Object.keys(CHARACTERS).sort())
  test(`${id} 2.0: no gap at the neck in any move`, async ({ page }) => {
    test.setTimeout(360_000);
    const found: string[] = [];
    for (const { key, look } of await open(page, id)) {
      const gaps: Gap[] = await page.evaluate(
        async ({ id, look }) => {
          const { neckGaps } = await import("/neck-gaps.ts" as string);
          return neckGaps(id, look);
        },
        { id, look },
      );
      for (const { view, move, at, wide } of gaps)
        found.push(`${key} ${view} ${move} at ${at} ms: ${wide.toFixed(1)}`);
    }
    expect(found, "background between head and body (art units)").toEqual([]);
  });

/**
 * Its own look, and the costumes that dress it whole, tail and all. Not the
 * Hellforge past Stage I: the forge on its back stands before the tail there
 * (void/cindrake/back.ts).
 */
const FLAME_LOOKS = [
  null,
  { skin: "cindrake-sunforged", stage: 1 },
  { skin: "cindrake-goldmend", stage: 1 },
  { skin: "cindrake-goldmend", stage: 2 },
  { skin: "cindrake-goldmend", stage: 3 },
];
for (const look of FLAME_LOOKS)
  test(`Cindrake 2.0's tail flame shows whole in every move: ${look ? `${look.skin}:${look.stage}` : "its own look"}`, async ({
    page,
  }) => {
    await open(page, "cindrake");
    // A part may lie over the flame's very edge. More of it a paw may cross in
    // passing, as it comes down from a cheer: a frame or two of 60 a second.
    // A costume's sleeve is wider than the paw: four, and a third of it.
    const EDGE = 0.12,
      [PASSING, CROSSED] = look ? [4, 0.34] : [2, 0.25];
    const hidden: Hidden[] = await page.evaluate(
      async ({ look, edge }) => {
        const { hiddenFlame } = await import("/tail-flame.ts" as string);
        return hiddenFlame(look, ["down", "left", "right", "up"], edge);
      },
      { look, edge: EDGE },
    );
    expect(
      hidden
        .filter(({ share, frames }) => frames > PASSING || share > CROSSED)
        .map(
          ({ view, move, at, share, frames }) =>
            `${view} ${move} at ${at} ms: ${Math.round(share * 100)}%, ${frames} frames`,
        ),
      "the share of the flame another part hides",
    ).toEqual([]);
  });
