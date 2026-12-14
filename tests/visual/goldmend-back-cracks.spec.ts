import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * From behind, a Goldmend's back pieces (wings, a shell, a boulder, a pack,
 * the tail) are nearer than its head and body, so the cracks on the head and
 * body run under them and never show over them (lead, 14 Dec: a head crack
 * read as crossing Lumoth's wing). Measured in pixels for every Goldmend at
 * every stage: the whole figure drawn with the cracks on the parts under the
 * back pieces, against it drawn with none; inside the back pieces nothing
 * may change but the antialiased rim where a crack meets one.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
/** Rim pixels where a crack's tip meets a back piece's edge, at 2×. */
const RIM = 24;

test("Goldmend cracks run under the back pieces from behind", async ({
  page,
}) => {
  test.setTimeout(240_000);
  await page.route("**/back-cracks-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/back-cracks-page");
  // tsx names inner functions with a helper the page lacks.
  await page.evaluate("window.__name = (f) => f");
  const found: { key: string; over: number }[] = await page.evaluate(
    async (root) => {
      const cd = await import(`/@fs${root}/apps/client/src/creature-design.ts`);
      const { SPINNING_WINGS } = await import(
        `/@fs${root}/apps/client/src/creature-profile.ts`
      );
      const { SKIN_ART } = await import(
        `/@fs${root}/apps/client/src/skins/skin-art.ts`
      );
      const { GOLDMEND_ART } = await import(
        `/@fs${root}/apps/client/src/skins/goldmend-art.ts`
      );
      // Written so the whole figure keeps it too (the composer swaps the
      // default box for a profile's own): the masks and figures line up.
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
      const out: { key: string; over: number }[] = [];
      for (const skin of Object.keys(GOLDMEND_ART)) {
        const id = skin.replace(/-goldmend$/, "");
        const art = SKIN_ART[skin];
        // Its back pieces (a spinning ring orbits the body: not one).
        const back = ["backpiece", "wings", "tail", "scarf"].filter(
          (p) => p !== "wings" || !SPINNING_WINGS.has(id),
        );
        const under = (art.pattern.parts as string[]).filter(
          (p) => !back.includes(p),
        );
        for (const stage of [1, 2, 3]) {
          const look = { skin, stage };
          const draw = async (pattern: unknown) => {
            SKIN_ART[skin] = { ...art, pattern };
            try {
              return await pixels(
                cd.creatureSvgRenderer(
                  id,
                  "up",
                  "normal",
                  look,
                )(undefined, VIEW),
              );
            } finally {
              SKIN_ART[skin] = art;
            }
          };
          const masks = await Promise.all(
            back.map((p) =>
              pixels(cd.creatureSvgRenderer(id, "up", "normal", look)(p, VIEW)),
            ),
          );
          const cracked = await draw({ ...art.pattern, parts: under });
          const bare = await draw(undefined);
          let over = 0;
          for (let i = 0; i < W * H; i++) {
            if (!masks.some((m) => m[i * 4 + 3] > 128)) continue;
            const d =
              Math.abs(cracked[i * 4] - bare[i * 4]) +
              Math.abs(cracked[i * 4 + 1] - bare[i * 4 + 1]) +
              Math.abs(cracked[i * 4 + 2] - bare[i * 4 + 2]);
            if (d > 60) over++;
          }
          out.push({ key: `${id} stage ${stage}`, over });
        }
      }
      return out;
    },
    ROOT,
  );
  expect(found.length).toBe(18 * 3);
  const bad = found
    .filter((f) => f.over > RIM)
    .map((f) => `${f.key}: ${f.over} crack pixels over a back piece`);
  expect(bad).toEqual([]);
});
