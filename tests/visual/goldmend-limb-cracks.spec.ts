import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * One vein on an arm or a leg, as players see it (lead, 14 Dec: Pangrove's
 * arms showed three cracks bunched side by side). On the whole figure from
 * the front, for every Goldmend and stage:
 *  - no other part's crack shows on an arm or a leg as seen (where the
 *    figure changes without it): the figure with cracks on every other
 *    part matches the bare figure there;
 *  - the limb itself carries at most one crack line.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
/** Antialiased pixels where another part's crack meets the limb's edge, at 2×. */
const RIM = 14;

test("Goldmend arms and legs show one crack at most", async ({ page }) => {
  test.setTimeout(300_000);
  await page.route("**/limb-cracks-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/limb-cracks-page");
  // tsx names inner functions with a helper the page lacks.
  await page.evaluate("window.__name = (f) => f");
  const found: { key: string; others: number; own: number }[] =
    await page.evaluate(async (root) => {
      const cd = await import(`/@fs${root}/apps/client/src/creature-design.ts`);
      const { SKIN_ART } = await import(
        `/@fs${root}/apps/client/src/skins/skin-art.ts`
      );
      const { GOLDMEND_ART } = await import(
        `/@fs${root}/apps/client/src/skins/goldmend-art.ts`
      );
      const { GLAZE } = await import(
        `/@fs${root}/apps/client/src/skins/goldmend-look.ts`
      );
      // Written so the whole figure keeps it too (the composer swaps the
      // default box for a profile's own): masks and figures line up.
      const VIEW = "0 -12.0 200 202";
      const W = 400,
        H = 404;
      const pixels = async (svg: string) => {
        const img = new Image();
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
        await img.decode();
        const c = new OffscreenCanvas(W, H);
        const g = c.getContext("2d")!;
        g.drawImage(img, 0, 0, W, H);
        return g.getImageData(0, 0, W, H).data;
      };
      const gap = (a: Uint8ClampedArray, b: Uint8ClampedArray, i: number) =>
        Math.abs(a[i * 4] - b[i * 4]) +
        Math.abs(a[i * 4 + 1] - b[i * 4 + 1]) +
        Math.abs(a[i * 4 + 2] - b[i * 4 + 2]) +
        Math.abs(a[i * 4 + 3] - b[i * 4 + 3]);
      const out: { key: string; others: number; own: number }[] = [];
      for (const skin of Object.keys(GOLDMEND_ART)) {
        const id = skin.replace(/-goldmend$/, "");
        const art = SKIN_ART[skin];
        for (const stage of [1, 2, 3]) {
          const look = { skin, stage };
          const draw = async (pattern: unknown, omit: string[] = []) => {
            SKIN_ART[skin] = { ...art, pattern };
            try {
              return await pixels(
                cd.creatureSvgRenderer(
                  id,
                  "down",
                  "normal",
                  look,
                )(undefined, VIEW, omit),
              );
            } finally {
              SKIN_ART[skin] = art;
            }
          };
          const bare = await draw(undefined);
          const { layers } = cd.creatureLayers(id, "down", "normal", look);
          for (const limb of ["armL", "armR", "legL", "legR"]) {
            const without = await draw(undefined, [limb]);
            const others = await draw({
              ...art.pattern,
              parts: art.pattern.parts.filter((p: string) => p !== limb),
            });
            let n = 0;
            for (let i = 0; i < W * H; i++)
              if (gap(bare, without, i) > 30 && gap(others, bare, i) > 60) n++;
            const own = (
              layers[limb].match(
                new RegExp(`fill="${GLAZE.amber}" stroke="none"`, "g"),
              ) ?? []
            ).length;
            out.push({ key: `${id} ${limb} stage ${stage}`, others: n, own });
          }
        }
      }
      return out;
    }, ROOT);
  expect(found.length).toBe(18 * 3 * 4);
  const bad = found
    .filter((f) => f.others > RIM || f.own > 1)
    .map(
      (f) =>
        `${f.key}: ${f.own} own crack lines, ${f.others} px of other parts' cracks`,
    );
  expect(bad).toEqual([]);
});
