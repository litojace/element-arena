import { expect, test } from "@playwright/test";
import { fileURLToPath } from "node:url";

// The light through Lumiwick's paper (lumiwick-balloon/warmth.ts) is laid over
// it as its temper rises. The light cut for its older body spilled past this
// one and showed as a pale box beside it.
const own = (file: string) =>
  `/@fs${fileURLToPath(new URL(`../../apps/client/src/boss-redesign/lumiwick-balloon/${file}.ts`, import.meta.url))}`;

test("the light through its paper never leaves the balloon, from any side", async ({
  page,
}) => {
  await page.goto("/");
  const seen = await page.evaluate(
    async ([warmth, cloth, shape]) => {
      const { paintWarmth } = await import(/* @vite-ignore */ warmth),
        { paintCloth } = await import(/* @vite-ignore */ cloth),
        { VIEWS } = await import(/* @vite-ignore */ shape);
      /** How opaque each pixel is, painted about the middle of a square. */
      const alphaOf = (paint: (ctx: CanvasRenderingContext2D) => void) => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 260;
        const ctx = canvas.getContext("2d")!;
        ctx.translate(130, 230);
        paint(ctx);
        const { data } = ctx.getImageData(0, 0, 260, 260);
        return data.filter((_, i) => i % 4 === 3);
      };
      const light = alphaOf(paintWarmth);
      return {
        brightest: light.reduce((a, b) => Math.max(a, b), 0),
        spilled: VIEWS.map((_: unknown, view: number) => {
          const body = alphaOf((ctx) => paintCloth(ctx, view, "full"));
          return light.reduce(
            (n, a, i) => n + (a > 2 && body[i]! < 128 ? 1 : 0),
            0,
          );
        }),
      };
    },
    [own("warmth"), own("cloth"), own("shape")] as const,
  );
  expect(seen.brightest, "there is a light to see").toBeGreaterThan(120);
  expect(seen.spilled, "pixels past the paper, a view").toEqual(
    seen.spilled.map(() => 0),
  );
  expect(seen.spilled.length).toBeGreaterThan(3);
});
