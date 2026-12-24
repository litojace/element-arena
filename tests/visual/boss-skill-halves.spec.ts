// Water thrown up round a boss comes in two halves, one behind its body and
// one before it (scripts/boss-skills/paint/water.ts). The near half goes thin
// over a raider: the far one must melt away toward it, never stop in a
// straight cut across the middle.
import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

const SHEETS = "apps/client/src/boss-skills/sheets";
/** Each splash's far halves, in its sheet. */
const FAR = [
  ...Array.from({ length: 8 }, (_, i) => `column-${i}`),
  ...Array.from({ length: 5 }, (_, i) => `surge-${i}`),
];

test("the far half of a splash melts away where the near one goes on", async ({
  page,
}) => {
  const places = JSON.parse(
      readFileSync(`${SHEETS}/tidelotl-thrown.json`, "utf8"),
    ) as Record<string, number[]>,
    picture = readFileSync(`${SHEETS}/tidelotl-thrown.webp`, "base64");
  const strongest = await page.evaluate(
    async ({ picture, halves }) => {
      const image = new Image();
      image.src = `data:image/webp;base64,${picture}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = image.width;
      canvas.height = image.height;
      const pen = canvas.getContext("2d")!;
      pen.drawImage(image, 0, 0);
      return halves.map(([x, y, w, , , ay, density]) => {
        /** The most solid px of a few rows, this far behind its middle line. */
        const at = (behind: number) => {
          const { data } = pen.getImageData(
            x,
            y + Math.round(ay - behind * density) - 3,
            w,
            3,
          );
          return Math.max(...data.filter((_, i) => i % 4 === 3)) / 255;
        };
        return { cut: at(0), whole: at(40) };
      });
    },
    { picture, halves: FAR.map((name) => places[name]) },
  );
  for (const [i, { cut, whole }] of strongest.entries()) {
    expect(whole, `${FAR[i]} stands behind the boss`).toBeGreaterThan(0.6);
    expect(cut, `${FAR[i]} at the middle line`).toBeLessThan(0.2);
  }
});
