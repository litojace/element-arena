import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

// The hearts at each end of a supporter's title (title-supporter.css,
// `--heart-mark`) are whole: the owner saw both lobes cut flat on top
// (15 Dec: "2 hình trái tim ở hai đầu title bị cắt lẹm khúc trên"), because
// the lobes' arcs rose above the mask's view box. The mark is drawn as the
// CSS has it and again with room on every side, at the same scale: the
// two must cover the same area, and the mark never touches its own edge.
const css = readFileSync(
  new URL(
    "../../apps/client/src/themes/poster/title-supporter.css",
    import.meta.url,
  ),
  "utf8",
);
const mark = decodeURIComponent(
  /--heart-mark:\s*url\("data:image\/svg\+xml,([^"]+)"\)/.exec(css)![1],
);

test("the supporter title's heart is whole inside its mask", async ({
  page,
}) => {
  const viewBox = /viewBox='([^']+)'/.exec(mark)![1].split(/\s+/).map(Number);
  const result = await page.evaluate(
    async ({ mark, viewBox }) => {
      const SCALE = 24;
      const ROOM = 6;
      const draw = async (svg: string, w: number, h: number) => {
        const img = new Image();
        img.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = Math.round(w * SCALE);
        c.height = Math.round(h * SCALE);
        const g = c.getContext("2d")!;
        g.drawImage(img, 0, 0, c.width, c.height);
        const px = g.getImageData(0, 0, c.width, c.height).data;
        let area = 0;
        let edge = 0;
        for (let y = 0; y < c.height; y++)
          for (let x = 0; x < c.width; x++) {
            const a = px[(y * c.width + x) * 4 + 3];
            if (a < 128) continue;
            area++;
            if (x === 0 || y === 0 || x === c.width - 1 || y === c.height - 1)
              edge++;
          }
        return { area, edge };
      };
      const [x, y, w, h] = viewBox;
      const sized = (vb: string, w: number, h: number) =>
        mark
          .replace(/viewBox='[^']+'/, `viewBox='${vb}'`)
          .replace("<svg ", `<svg width='${w * SCALE}' height='${h * SCALE}' `);
      const asIs = await draw(sized(`${x} ${y} ${w} ${h}`, w, h), w, h);
      const W = w + 2 * ROOM,
        H = h + 2 * ROOM;
      const roomy = await draw(
        sized(`${x - ROOM} ${y - ROOM} ${W} ${H}`, W, H),
        W,
        H,
      );
      return { asIs, roomy };
    },
    { mark, viewBox },
  );
  // Nothing of the heart lies outside its box: the same area with room.
  expect(result.asIs.area).toBeGreaterThan(0);
  expect(
    Math.abs(result.asIs.area - result.roomy.area) / result.roomy.area,
  ).toBeLessThan(0.002);
  // A lobe cut flat runs along the box's edge; a whole one never meets it.
  expect(result.asIs.edge).toBe(0);
});
