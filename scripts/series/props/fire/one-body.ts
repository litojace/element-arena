import type { Page } from "playwright";

/** From so much of 255 on it is fire and no haze; so many dots of haze round it
 *  are its own. */
const EDGE = { solid: 110, soft: 3 } as const;
/** A painted flame with its largest piece only: what came loose from it is a
 *  round, dark drop, and near a face that reads as blood. */
export async function oneBody(page: Page, png: Buffer): Promise<Buffer> {
  const url = await page.evaluate(
    async ({ from, solid, soft }) => {
      const image = new Image();
      image.src = from;
      await image.decode();
      const canvas = document.createElement("canvas"),
        [wide, tall] = [image.width, image.height];
      [canvas.width, canvas.height] = [wide, tall];
      const c = canvas.getContext("2d")!;
      c.drawImage(image, 0, 0);
      const picture = c.getImageData(0, 0, wide, tall),
        { data } = picture,
        piece = new Int32Array(wide * tall),
        sizes = [0];
      for (let start = 0; start < piece.length; start++) {
        if (piece[start] || data[start * 4 + 3] < solid) continue;
        const name = sizes.length,
          open = [start];
        let size = 0;
        piece[start] = name;
        while (open.length) {
          const at = open.pop()!,
            x = at % wide;
          size++;
          for (const next of [
            ...(x > 0 ? [at - 1] : []),
            ...(x < wide - 1 ? [at + 1] : []),
            ...[at - wide, at + wide],
          ])
            if (piece[next] === 0 && data[next * 4 + 3] >= solid) {
              piece[next] = name;
              open.push(next);
            }
        }
        sizes.push(size);
      }
      const body = sizes.indexOf(Math.max(...sizes));
      piece.forEach((name, i) => {
        if (name !== body) data[i * 4 + 3] = 0;
      });
      c.putImageData(picture, 0, 0);
      return canvas.toDataURL("image/png");
    },
    { from: `data:image/png;base64,${png.toString("base64")}`, ...EDGE },
  );
  return Buffer.from(url.split(",")[1], "base64");
}
