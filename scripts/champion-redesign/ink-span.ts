import type { Page } from "playwright";

/** The view a champion is measured in, in art units. */
const [X, Y, W, H] = [-20, -40, 240, 250];
export const MEASURED_VIEW = `${X} ${Y} ${W} ${H}`;
/** How solid ink must be to count: past any glow, short of thin ice. */
const SOLID = 190;

/** How far a drawing in MEASURED_VIEW reaches left and right of its middle. */
export async function inkSpan(page: Page, svg: string) {
  const [x0, x1] = await page.evaluate(
    async ([svg, W, H, SOLID]) => {
      const image = new Image(W, H);
      image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
      await image.decode();
      const g = new OffscreenCanvas(W, H).getContext("2d")!;
      g.drawImage(image, 0, 0, W, H);
      const { data } = g.getImageData(0, 0, W, H);
      let [x0, x1] = [W, 0];
      for (let i = 3; i < data.length; i += 4)
        if (data[i] >= SOLID) {
          const x = ((i - 3) / 4) % W;
          x0 = Math.min(x0, x);
          x1 = Math.max(x1, x + 1);
        }
      return [x0, x1];
    },
    [svg, W, H, SOLID] as const,
  );
  return { width: x1 - x0, left: x0 + X - 100, right: x1 + X - 100 };
}
