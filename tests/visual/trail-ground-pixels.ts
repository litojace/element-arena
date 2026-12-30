import { readFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { PAINTED_DIR } from "../../scripts/trail-paint/inputs.mjs";

/** Where each modeled picture was cut: every piece's file, and its box in
 *  percent of the picture. Read, not imported: Node wants an attribute on a
 *  JSON import that the game's own code goes without. */
const CUT = JSON.parse(
  readFileSync(`${PAINTED_DIR}pieces.json`, "utf8"),
) as Record<
  string,
  {
    aspect: number;
    pieces: {
      file: string;
      left: number;
      width: number;
      top: number;
      height: number;
    }[];
  }
>;

/** A place on a trail's ground, in its layout's own units: its middle. */
export interface Patch {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** What a patch of the shipped picture holds. */
export interface PatchLook {
  /** Its mean colour, 0 to 255. */
  mean: [red: number, green: number, blue: number];
  /** How much darker than its middle its darkest thirtieth is, 0 to 255:
   *  joints between stones, where a cloud is smooth. */
  joints: number;
  /** Its most see-through point, 0 to 255. */
  leastAlpha: number;
}

/**
 * Looks at places of a trail's shipped picture (`trail-c3-ground`), which
 * comes in pieces (painted/pieces.json): each patch is read from the piece
 * that holds all of it. `width`: how wide its layout is.
 */
export async function lookAtGround(
  page: Page,
  name: string,
  width: number,
  patches: readonly Patch[],
): Promise<PatchLook[]> {
  const picture = CUT[name];
  if (!picture) throw new Error(`no modeled picture is named "${name}"`);
  const height = width / picture.aspect;
  // Every piece's box in the layout's units.
  const pieces = picture.pieces.map((p) => ({
    url: `/@fs${PAINTED_DIR}${p.file}.webp`,
    left: (p.left / 100) * width,
    top: (p.top / 100) * height,
    width: (p.width / 100) * width,
    height: (p.height / 100) * height,
  }));
  return page.evaluate(
    async ({ name, pieces, patches }) => {
      const drawn = new Map<string, CanvasRenderingContext2D>();
      const read = async (url: string) => {
        const known = drawn.get(url);
        if (known) return known;
        const image = new Image();
        image.src = url;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const c = canvas.getContext("2d", { willReadFrequently: true })!;
        c.drawImage(image, 0, 0);
        drawn.set(url, c);
        return c;
      };
      const looks = [];
      for (const { x, y, width, height } of patches) {
        const [left, top] = [x - width / 2, y - height / 2];
        const piece = pieces.find(
          (p) =>
            left >= p.left &&
            top >= p.top &&
            left + width <= p.left + p.width &&
            top + height <= p.top + p.height,
        );
        if (!piece) throw new Error(`${name}: no piece holds (${x}, ${y})`);
        const c = await read(piece.url);
        const scale = c.canvas.width / piece.width;
        const { data } = c.getImageData(
          Math.round((left - piece.left) * scale),
          Math.round((top - piece.top) * scale),
          Math.max(1, Math.round(width * scale)),
          Math.max(1, Math.round(height * scale)),
        );
        const sum = [0, 0, 0];
        let leastAlpha = 255;
        data.forEach((value, i) => {
          if (i % 4 < 3) sum[i % 4] += value;
          else leastAlpha = Math.min(leastAlpha, value);
        });
        const mean = sum.map((n) => Math.round((n * 4) / data.length));
        const lights = Array.from(
          { length: data.length / 4 },
          (_, i) => (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]) / 3,
        ).sort((a, b) => a - b);
        const middle = lights.reduce((a, b) => a + b, 0) / lights.length;
        looks.push({
          mean: mean as [number, number, number],
          joints: Math.round(middle - lights[Math.floor(lights.length / 30)]),
          leastAlpha,
        });
      }
      return looks;
    },
    { name, pieces, patches: [...patches] },
  );
}
