/**
 * Do a Spire zone's crystals keep their own light on the stones in play: how
 * much of a stone shows its zone's crystal, read from the picture the stage
 * draws it from.
 */
import { expect, type Page } from "@playwright/test";

/** A zone's crystal: which of a stone's pixels are it, and the least share of
 * the stone they may take. */
interface Crystal {
  is: (rgb: number[], light: number) => boolean;
  least: number;
}
const CRYSTALS: Record<number, Crystal> = {
  // Amber.
  1: { is: ([r, , b], light) => light > 170 && r - b > 90, least: 0.08 },
  // Aquamarine.
  2: {
    is: ([r, g, b], light) => light > 150 && g - r > 60 && b - r > 50,
    least: 0.08,
  },
  // Candle gold.
  3: { is: ([r, , b], light) => light > 170 && r - b > 60, least: 0.08 },
  // Rose.
  4: {
    is: ([r, g, b], light) => light > 150 && r - g > 50 && r - b > 15,
    least: 0.06,
  },
  // Clear and cool, on warm stone.
  5: { is: ([r, , b], light) => light > 140 && b - r > 15, least: 0.04 },
  // Fire opal.
  6: { is: ([r, , b], light) => light > 150 && r - b > 80, least: 0.03 },
  // Electric yellow.
  7: { is: ([r, g, b]) => r > 200 && g > 160 && b < 120, least: 0.02 },
};

/** The solid pixels of the first stone that stands on the platform (the stairs
 * stand at its edge, x 0). */
const stonePixels = (page: Page) =>
  page.evaluate(() => {
    const scene = (window as any).__spireGame.scene.getScene("arena");
    const stone = scene.children.list.find(
      (o: any) => /^spire-(block|cover-)/.test(o.name ?? "") && o.x > 0,
    );
    if (!stone) throw new Error("no stone stands on the Spire's court");
    const { cutX, cutY, cutWidth, cutHeight } = stone.frame;
    const { data } = (stone.texture.getSourceImage() as HTMLCanvasElement)
      .getContext("2d")!
      .getImageData(cutX, cutY, cutWidth, cutHeight);
    const solid: number[][] = [];
    for (let i = 0; i < data.length; i += 4)
      if (data[i + 3] > 200) solid.push([...data.slice(i, i + 3)]);
    return solid;
  });

/** Each floor of a zone has its own set of stones, and not every set carries
 * crystals: the elite's, halfway up, does in every zone. */
export const carriesCrystals = (floor: number) => floor % 10 === 5;

export async function expectCrystals(page: Page, zone: number) {
  const { is, least } = CRYSTALS[zone]!;
  const stone = await stonePixels(page);
  const share =
    stone.filter((p) => is(p, 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2])).length /
    stone.length;
  console.log(JSON.stringify({ zone, crystals: +share.toFixed(3) }));
  expect(share, `zone ${zone}'s crystals on its stone`).toBeGreaterThan(least);
}
