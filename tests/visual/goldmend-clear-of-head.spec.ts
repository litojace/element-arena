import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Goldmend pieces that ring or stand beside the head are never drawn under
 * a head part (lead, 14 Dec, after CLAUDE.md's halo rule): Auralynx's
 * crystal mandorla rises clear of its ears and their crystals from the
 * front and the side (from behind it is drawn over them, as every back
 * piece is), and Pyranda's tail candle stands clear of its face, its sweat
 * drop and the chestnut in its paw, in every view. Measured in pixels: the
 * piece alone against the head's layers (and the paw's) where both are
 * solid.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));

const CASES = [
  {
    id: "auralynx",
    piece: "[data-goldmend-mandorla]",
    layer: "backpiece",
    clearOf: ["earFar", "head", "ears", "eyes", "flame", "hat"],
    dirs: ["down", "left", "right"],
  },
  {
    id: "pyranda",
    piece: "[data-gm-candle]",
    layer: "tail",
    clearOf: ["earFar", "head", "ears", "eyes", "flame", "hat", "armR"],
    dirs: ["down", "left", "right", "up"],
  },
];

test("Goldmend pieces beside the head stay clear of it", async ({ page }) => {
  test.setTimeout(180_000);
  await page.route("**/clear-of-head-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/clear-of-head-page");
  // tsx names inner functions with a helper the page lacks.
  await page.evaluate("window.__name = (f) => f");
  const found: { key: string; piece: number; overlap: number }[] =
    await page.evaluate(
      async ({ root, cases }) => {
        const cd = await import(
          `/@fs${root}/apps/client/src/creature-design.ts`
        );
        const VIEW = "-70 -60 340 270";
        const S = 2,
          W = 340 * S,
          H = 270 * S;
        const solid = async (svg: string, only?: string) => {
          const shown = only
            ? svg.replace(
                /<svg\b[^>]*>/,
                (open) =>
                  `${open}<style>*{visibility:hidden}${only},${only} *{visibility:visible}</style>`,
              )
            : svg;
          const img = new Image();
          img.src =
            "data:image/svg+xml;charset=utf-8," + encodeURIComponent(shown);
          await img.decode();
          const c = new OffscreenCanvas(W, H);
          const g = c.getContext("2d")!;
          g.drawImage(img, 0, 0, W, H);
          const d = g.getImageData(0, 0, W, H).data;
          const out = new Uint8Array(W * H);
          for (let i = 0; i < W * H; i++) out[i] = d[i * 4 + 3] > 128 ? 1 : 0;
          return out;
        };
        const out: { key: string; piece: number; overlap: number }[] = [];
        for (const c of cases)
          for (const dir of c.dirs)
            for (const stage of [2, 3]) {
              const look = { skin: `${c.id}-goldmend`, stage };
              const draw = cd.creatureSvgRenderer(c.id, dir, "normal", look);
              const piece = await solid(draw(c.layer, VIEW), c.piece);
              const head = new Uint8Array(W * H);
              for (const part of c.clearOf) {
                const p = await solid(draw(part, VIEW));
                for (let i = 0; i < W * H; i++) head[i] |= p[i];
              }
              let n = 0,
                overlap = 0;
              for (let i = 0; i < W * H; i++) {
                n += piece[i];
                overlap += piece[i] & head[i];
              }
              out.push({ key: `${c.id} ${dir} ${stage}`, piece: n, overlap });
            }
        return out;
      },
      { root: ROOT, cases: CASES },
    );
  for (const f of found) {
    // The piece is there to measure...
    expect(f.piece, `${f.key}: piece drawn`).toBeGreaterThan(200);
    // ...and no head part is over it (a few anti-aliased edge pixels).
    expect(f.overlap, `${f.key}: under a head part`).toBeLessThanOrEqual(4);
  }
});
