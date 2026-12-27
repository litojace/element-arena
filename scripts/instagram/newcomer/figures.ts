/**
 * The 18 champions as the game draws them now, each cut to its drawing. All
 * are drawn at one scale, so a small one stays small beside a big one.
 */
import type { Page } from "@playwright/test";
import { creatureSvg } from "../../../apps/client/src/creature-design";
import { FIGHTER_IDS } from "../../../packages/shared/src/index";

/** Pixels the game's whole drawing box is painted at. */
const PAINTED = 1100;

export type Figure = { src: string; width: number; height: number };
export type Figures = Record<string, Figure>;

export async function figures(page: Page): Promise<Figures> {
  const drawings = Object.fromEntries(
    FIGHTER_IDS.map((id) => [id, creatureSvg(id)]),
  );
  return page.evaluate(
    async ({ drawings, size }) => {
      const cut: Record<string, Figure> = {};
      for (const [id, svg] of Object.entries(drawings)) {
        const root = new DOMParser().parseFromString(
          svg,
          "image/svg+xml",
        ).documentElement;
        const [, , w, h] = root
          .getAttribute("viewBox")!
          .split(/[\s,]+/)
          .map(Number);
        root.setAttribute("width", String(size));
        root.setAttribute("height", String((size * h) / w));
        const img = new Image();
        img.src =
          "data:image/svg+xml;charset=utf-8," +
          encodeURIComponent(new XMLSerializer().serializeToString(root));
        await img.decode();
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = Math.round((size * h) / w);
        const c = canvas.getContext("2d")!;
        c.drawImage(img, 0, 0, canvas.width, canvas.height);
        const { data } = c.getImageData(0, 0, canvas.width, canvas.height);
        let [left, top, right, bottom] = [canvas.width, canvas.height, 0, 0];
        for (let y = 0; y < canvas.height; y++)
          for (let x = 0; x < canvas.width; x++)
            if (data[(y * canvas.width + x) * 4 + 3] > 8) {
              left = Math.min(left, x);
              right = Math.max(right, x + 1);
              top = Math.min(top, y);
              bottom = Math.max(bottom, y + 1);
            }
        const part = document.createElement("canvas");
        part.width = right - left;
        part.height = bottom - top;
        part.getContext("2d")!.drawImage(canvas, -left, -top);
        cut[id] = {
          src: part.toDataURL("image/png"),
          width: part.width,
          height: part.height,
        };
      }
      return cut;
    },
    { drawings, size: PAINTED },
  );
}
