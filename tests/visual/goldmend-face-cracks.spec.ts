import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * A Goldmend's gold cracks stay off the face (lead, 14 Dec: a crack through
 * Lumoth's eyes and across Terradon's cheek and mouth read as a scar): no
 * crack on the head inside the face, in every view that shows one and at
 * every stage. Measured in pixels, independently of how the art cuts them:
 * the cracks are what the head gains with its pattern on, and the face is
 * the box round the drawn eyes, reaching down past the mouth and, in
 * profile, forward to the snout.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));

test("Goldmend cracks never cross the face", async ({ page }) => {
  test.setTimeout(240_000);
  await page.route("**/face-cracks-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/face-cracks-page");
  // tsx names inner functions with a helper the page lacks.
  await page.evaluate("window.__name = (f) => f");
  const found: { key: string; inFace: number; cracks: number }[] =
    await page.evaluate(async (root) => {
      const cd = await import(`/@fs${root}/apps/client/src/creature-design.ts`);
      const { SKIN_ART } = await import(
        `/@fs${root}/apps/client/src/skins/skin-art.ts`
      );
      const { GOLDMEND_ART } = await import(
        `/@fs${root}/apps/client/src/skins/goldmend-art.ts`
      );
      const VIEW = "0 -12 200 202";
      const S = 2,
        W = 200 * S,
        H = 202 * S;
      const pixels = async (svg: string) => {
        const img = new Image();
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
        await img.decode();
        const c = new OffscreenCanvas(W, H);
        const g = c.getContext("2d")!;
        g.drawImage(img, 0, 0, W, H);
        return g.getImageData(0, 0, W, H).data;
      };
      const out: { key: string; inFace: number; cracks: number }[] = [];
      for (const skin of Object.keys(GOLDMEND_ART)) {
        const id = skin.replace(/-goldmend$/, "");
        const art = SKIN_ART[skin];
        for (const dir of ["down", "left", "right"])
          for (const stage of [1, 2, 3]) {
            const look = { skin, stage };
            const eyes = await pixels(
              cd.creatureSvgRenderer(id, dir, "normal", look)("eyes", VIEW),
            );
            const withCracks = await pixels(
              cd.creatureSvgRenderer(id, dir, "normal", look)("head", VIEW),
            );
            SKIN_ART[skin] = { ...art, pattern: undefined };
            const bare = await pixels(
              cd.creatureSvgRenderer(id, dir, "normal", look)("head", VIEW),
            );
            SKIN_ART[skin] = art;
            // The eyes' box, in pixels.
            let x0 = W,
              x1 = 0,
              y0 = H,
              y1 = 0;
            for (let i = 0; i < W * H; i++)
              if (eyes[i * 4 + 3] > 128) {
                const x = i % W,
                  y = (i / W) | 0;
                x0 = Math.min(x0, x);
                x1 = Math.max(x1, x);
                y0 = Math.min(y0, y);
                y1 = Math.max(y1, y);
              }
            if (x1 < x0) continue;
            // The face: the eyes with a little room, down past the mouth,
            // and in profile forward to the snout (left faces left).
            const fx0 = x0 - (dir === "left" ? 18 : 4) * S,
              fx1 = x1 + (dir === "right" ? 18 : 4) * S,
              fy0 = y0 - 4 * S,
              fy1 = y1 + 14 * S;
            let cracks = 0,
              inFace = 0;
            for (let i = 0; i < W * H; i++) {
              const d =
                Math.abs(withCracks[i * 4] - bare[i * 4]) +
                Math.abs(withCracks[i * 4 + 1] - bare[i * 4 + 1]) +
                Math.abs(withCracks[i * 4 + 2] - bare[i * 4 + 2]);
              if (d < 60) continue;
              cracks++;
              const x = i % W,
                y = (i / W) | 0;
              if (x >= fx0 && x <= fx1 && y >= fy0 && y <= fy1) inFace++;
            }
            out.push({ key: `${id} ${dir} stage ${stage}`, inFace, cracks });
          }
      }
      return out;
    }, ROOT);
  // Every Goldmend is measured in front and both profiles at each stage.
  expect(found.length).toBeGreaterThanOrEqual(18 * 3 * 3 - 9);
  // The heads do carry cracks, so the test can't pass on bare heads.
  expect(found.filter((f) => f.cracks > 0).length).toBeGreaterThan(
    found.length / 2,
  );
  const bad = found
    .filter((f) => f.inFace > 0)
    .map((f) => `${f.key}: ${f.inFace} crack pixels on the face`);
  expect(bad).toEqual([]);
});
