import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CHARACTERS } from "../../packages/shared/src/characters";

/**
 * A glowing piece's light falls round it, never on it (owner, 17 Dec: "Lọ
 * chemical chói quá"). The rig adds each light layer over its part, and the
 * part already shows the piece in its lit colours, so a layer that drew the
 * piece again washed it to white at the pulse's peak: Cindrake's Neon
 * Campus flask lost its green liquid and its label, Pangrove's Arirang
 * chest panel and Sunbara's paint palette went blank (animation/assets.ts
 * `lumeStyle`). Here every light layer of every look, in every view, is
 * drawn next to its pieces alone: where a piece is solid, the layer must
 * add next to nothing.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));

for (const id of Object.keys(CHARACTERS).sort())
  test(`${id}: glow layers light round their pieces, not on them`, async ({
    page,
  }) => {
    await page.route("**/glow-round-page", (r) =>
      r.fulfill({ contentType: "text/html", body: "<body></body>" }),
    );
    await page.goto("/glow-round-page");
    // esbuild's keepNames helper, which page.evaluate's code may call.
    await page.evaluate("window.__name = (f) => f");
    const lit: string[] = await page.evaluate(
      async ({ root, id }) => {
        const { rigLooks } = await import(
          `/@fs${root}/apps/client/src/animation/rig-drawings.ts`
        );
        const { rigAssets } = await import(
          `/@fs${root}/apps/client/src/animation/assets.ts`
        );
        const S = 2;
        const svgOf = (url: string) =>
          decodeURIComponent(escape(atob(url.split(",")[1])));
        const draw = async (svg: string, w: number, h: number) => {
          const img = new Image();
          img.src =
            "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
          await img.decode();
          const c = new OffscreenCanvas(w, h);
          const g = c.getContext("2d", { willReadFrequently: true })!;
          g.drawImage(img, 0, 0, w, h);
          return g.getImageData(0, 0, w, h).data;
        };
        const out: string[] = [];
        for (const look of rigLooks().filter((l: any) => l.id === id))
          for (const a of rigAssets(look.id, look.look) as any[]) {
            if (!a.key.includes("~lume-")) continue;
            const W = Math.ceil(a.width * S),
              H = Math.ceil(a.height * S);
            const layer = svgOf(a.url);
            // The same layer without its glow: only its pieces, solid.
            const pieces = layer.replace(
              /<g filter="url\(#lume-glow\)">/,
              "<g>",
            );
            const [glow, solid] = await Promise.all([
              draw(layer, W, H),
              draw(pieces, W, H),
            ]);
            let inside = 0,
              washed = 0;
            for (let i = 3; i < solid.length; i += 4) {
              if (solid[i] < 250) continue;
              inside++;
              if (glow[i] > 24) washed++;
            }
            // A sliver of a pixel at a piece's anti-aliased edge may keep
            // some light; the piece's body may not.
            if (inside && washed / inside > 0.05)
              out.push(`${a.key}: ${washed} of ${inside} solid pixels lit`);
          }
        return out;
      },
      { root: ROOT, id },
    );
    expect(lit, "light layers drawing over their own pieces").toEqual([]);
  });
