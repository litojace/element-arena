/** In the page: the box alone on plain paper, from each view of views.json. */
import { loadFonts, type FontUrls } from "../engine/fonts";
import { newCanvas } from "../engine/paint";
import { paintBox } from "../props/box";
import { drawBoxSeen, type BoxState } from "../props/box-in-view";
import { PAPER, SHEET } from "./sheet";
import { FRONT, MIDDLE, seenBox, type BoxView } from "../props/box-view";

export interface Asked extends Partial<BoxState> {
  view: Partial<BoxView>;
  number?: number;
}

export async function openViews(fonts: FontUrls) {
  await loadFonts(fonts);
  const boxes = new Map<number, ReturnType<typeof paintBox>>();
  const boxOf = (number: number) => {
    const box = boxes.get(number) ?? paintBox(number);
    boxes.set(number, box);
    return box;
  };
  return {
    /** As a data URL. */
    async picture({
      view,
      number = 10,
      lid = 0,
      side = 0,
      plank,
      roll = 0,
    }: Asked) {
      const box = await boxOf(number);
      const { canvas, c } = newCanvas(SHEET.size, SHEET.size);
      c.fillStyle = PAPER;
      c.fillRect(0, 0, SHEET.size, SHEET.size);
      c.imageSmoothingQuality = "high";
      const seen = seenBox({ ...FRONT, ...view }),
        [x, y] = seen.at([0, MIDDLE, 0]);
      c.translate(SHEET.size / 2, SHEET.size / 2);
      c.scale(SHEET.zoom, SHEET.zoom);
      c.rotate(roll);
      c.translate(-x, -y);
      drawBoxSeen(c, box, seen, { lid, side, plank, roll });
      return canvas.toDataURL("image/png");
    },
  };
}
