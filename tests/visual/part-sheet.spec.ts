import { expect, test } from "@playwright/test";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { rigAssets } from "../../apps/client/src/animation/assets";
import { partSheets } from "../../apps/client/src/animation/part-sheet";
import { sizedRigSvg } from "../../apps/client/src/animation/rig-textures";
import { canvasesInMemory } from "./memory-canvases";

// A part cut from its sheet (animation/part-sheet.ts) is the part drawn by
// itself: its own colours, whole, with nothing of its neighbours'.
const FIGHTERS: CharacterId[] = ["cindrake", "glacelle", "mystowl"];
/** Px an art unit. */
const SCALE = 3;
/** Most a colour may differ: a gradient's rounding, seen by nobody. */
const ROUNDING = 2;
/**
 * Chromium smooths a curve far out on a sheet a touch differently: a few
 * single pixels on an edge, a fifth of full strength at most (Cindrake's
 * head from the side in Moonlit Tea, 2,700 px along its sheet: 19 of its
 * 95,000, the two alike at 10x; 27 Dec 2026). A neighbour's paint or a wrong
 * gradient is far more, or far stronger.
 */
const EDGE = { pixels: 24, most: 55 };

for (const who of FIGHTERS)
  test(`${who}'s parts come off their sheets as they are`, async ({ page }) => {
    const own = CHAMPION_SKINS.filter((s) => s.champion === who);
    // (Goldmend's light layers each have a style that hides the rest.)
    const lit = own.filter((s) => s.id.endsWith("-goldmend"));
    const skins = [...own.slice(0, 2), ...lit];
    const assets = [
      null,
      ...skins.map((s) => ({ skin: s.id, stage: 3 as const })),
    ].flatMap((look) => rigAssets(who, look, ["down", "left"]));
    const sheets = partSheets(
      [...new Map(assets.map((a) => [a.key, a])).values()].map((asset) => ({
        asset,
        scale: SCALE,
      })),
    );
    expect(sheets.some(({ svg }) => svg.includes("<style"))).toBe(true);
    const alone = new Map(
      assets.map((a) => [
        a.key,
        sizedRigSvg(a.url, Math.round(a.width * 3), Math.round(a.height * 3))!,
      ]),
    );
    await canvasesInMemory(page);
    await page.goto("/");
    const odd: string[] = [];
    for (const { svg, cells } of sheets)
      odd.push(
        ...(await page.evaluate(
          async ({ svg, cells, rounding, edge }) => {
            const load = async (url: string) => {
              const image = new Image();
              image.src = url;
              await image.decode();
              return image;
            };
            const sheet = await load(`data:image/svg+xml;base64,${btoa(svg)}`);
            const found: string[] = [];
            for (const { key, url, x, y, width, height } of cells) {
              const own = await load(url);
              const [a, b] = [own, sheet].map((image, i) => {
                const canvas = document.createElement("canvas");
                Object.assign(canvas, { width, height });
                const g = canvas.getContext("2d", {
                  willReadFrequently: true,
                })!;
                const [left, top] = i ? [x, y] : [0, 0];
                g.drawImage(
                  image,
                  left,
                  top,
                  width,
                  height,
                  0,
                  0,
                  width,
                  height,
                );
                return g.getImageData(0, 0, width, height).data;
              });
              let most = 0;
              const off = new Set<number>();
              // (By what is seen: a clear pixel's colour counts for nothing.)
              for (let i = 0; i < a.length; i++) {
                const seen = (d: Uint8ClampedArray) =>
                  i % 4 === 3 ? d[i] : (d[i] * d[i - (i % 4) + 3]) / 255;
                const by = Math.abs(seen(a) - seen(b));
                if (by > rounding) off.add(i >> 2);
                most = Math.max(most, by);
              }
              if (off.size > edge.pixels || most > edge.most)
                found.push(`${key}: ${off.size} px, ${most.toFixed(0)} off`);
            }
            return found;
          },
          {
            svg,
            rounding: ROUNDING,
            edge: EDGE,
            cells: [...cells].map(([key, cell]) => ({
              key,
              url: alone.get(key)!,
              ...cell,
            })),
          },
        )),
      );
    expect(odd).toEqual([]);
  });
