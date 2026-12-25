import { expect, test } from "@playwright/test";
import { showAskedCast } from "./cast";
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
 * `lumeStyle`). Pieces that light in turn must not light each other either:
 * Glacelle's Hua Yun bib, a checkerboard of tiles in two chase layers, went
 * blank white. Here every light layer of every look, in every view, is
 * drawn next to all its part's glowing pieces: where a piece is solid, the
 * layer must add next to nothing.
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
    await showAskedCast(page);
    // esbuild's keepNames helper, which page.evaluate's code may call.
    await page.evaluate("window.__name = (f) => f");
    const lit: string[] = await page.evaluate(
      async ({ root, id }) => {
        const { rigLooks } = await import(
          `/@fs${root}/apps/client/src/animation/rig-drawings.ts`
        );
        const { lumeDrawings, rigAssets } = await import(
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
        for (const look of rigLooks().filter((l: any) => l.id === id)) {
          const assets = rigAssets(look.id, look.look) as any[];
          for (const a of assets) {
            if (!a.key.includes("~lume-")) continue;
            const W = Math.ceil(a.width * S),
              H = Math.ceil(a.height * S);
            const layer = svgOf(a.url);
            // This layer's pieces, then the part's of every layer, solid,
            // without glow or cut: from the part's whole drawing, as the
            // layer's texture leaves the other layers' pieces out.
            const [partKey] = a.key.split("~lume-");
            const part = svgOf(assets.find((b) => b.key === partKey).url);
            const own = lumeDrawings(part)
              .find((d: any) => partKey + d.layer.key === a.key)
              .svg.replace(/<g mask="url\(#lume-cut\)">/, "<g>")
              .replace(/<g filter="url\(#lume-glow\)">/, "<g>");
            const pieces = own.replaceAll(
              'class="lume"',
              'class="lume lume-on"',
            );
            const [glow, solid, mine] = await Promise.all([
              draw(layer, W, H),
              draw(pieces, W, H),
              draw(own, W, H),
            ]);
            let inside = 0,
              washed = 0,
              light = 0;
            let shown = 0;
            for (let i = 3; i < glow.length; i += 4) {
              light += glow[i];
              if (mine[i] >= 128) shown++;
            }
            // A piece's body: a pixel at least `EDGE` pixels inside it, in
            // every direction. The light may reach a piece's edge (the cut
            // is pulled in and softened there, assets.ts `CUT_SOFTEN`), not
            // its body.
            const EDGE = 3;
            const at = (x: number, y: number) => solid[(y * W + x) * 4 + 3];
            const body = (x: number, y: number) => {
              for (let d = -EDGE; d <= EDGE; d++)
                if (at(x + d, y) < 128 || at(x, y + d) < 128) return false;
              return true;
            };
            for (let y = EDGE; y < H - EDGE; y++)
              for (let x = EDGE; x < W - EDGE; x++) {
                if (!body(x, y)) continue;
                inside++;
                if (glow[(y * W + x) * 4 + 3] > 24) washed++;
              }
            // A few pixels where the cut and a tiny piece rasterize apart
            // are no wash: a washed piece lights hundreds.
            // A layer whose pieces show must still glow round them: a cut
            // that failed to draw would hide the light and pass the rest.
            if (shown > 50 && light === 0)
              out.push(`${a.key}: draws no light round ${shown} piece pixels`);
            if (washed > 8 && washed / inside > 0.02)
              out.push(`${a.key}: ${washed} of ${inside} piece pixels lit`);
          }
        }
        return out;
      },
      { root: ROOT, id },
    );
    expect(lit, "light layers drawing over glowing pieces").toEqual([]);
  });
