/** The ends of the tails that bear fire, large, for tail-ends-sheet.mts: from
 *  each side, pointing each way, at each size of the flame. */
import type { CharacterId } from "@arena/shared";
import type { FigurePose } from "./figures";
import { newCanvas } from "./paint";
import { BODY_ART_IN_RIG, createStudio } from "./studio";
import { createTails, tailSide } from "./tails";

const CAST: readonly CharacterId[] = ["pyranda", "cindrake"],
  VIEWS = ["down", "left", "up"] as const,
  HEADINGS = [90, 65, 45, 20, 0, -30] as const,
  FIRES = [1, 0.5, 0.2, 0] as const;
/** Pixels an art unit, and one picture's size with the end's place in it. */
const LARGE = 4,
  CUT = { w: 230, h: 230, end: { x: 125, y: 140 } } as const;

export async function drawTailEnds() {
  const studio = await createStudio(CAST),
    tails = await createTails(CAST),
    { c, figures } = studio,
    size = LARGE / BODY_ART_IN_RIG,
    sheet = newCanvas(
      CUT.w * HEADINGS.length * 2,
      CUT.h * FIRES.length * VIEWS.length,
    );
  studio.tails = tails;
  VIEWS.forEach((facing, v) => {
    const pose = (): FigurePose => ({
      ...{ facing, mood: "normal", mouth: "own", act: () => {} },
    });
    figures.draw(v / 30, pose);
    CAST.forEach((id, i) =>
      HEADINGS.forEach((heading, h) =>
        FIRES.forEach((fire, row) => {
          const root = { id, at: { x: 0, y: 0 }, turn: 0, size, out: 0 },
            on = { ...root, under: Infinity },
            bends = { bends: [10, heading / 2, heading, heading], fire },
            { at } = tails.tipOfRooted(studio, on, bends),
            { x, y } = { x: CUT.end.x - at.x, y: CUT.end.y - at.y };
          c.setTransform(1, 0, 0, 1, 0, 0);
          c.fillStyle = "#b9b49a";
          c.fillRect(0, 0, CUT.w, CUT.h);
          tails.drawRooted(studio, { ...on, at: { x, y } }, bends);
          c.fillStyle = "#222";
          c.font = "15px sans-serif";
          c.fillText(`${id} ${facing} ${heading}°, fire ${fire}`, 4, 16);
          sheet.c.drawImage(
            ...([c.canvas, 0, 0, CUT.w, CUT.h] as const),
            (i * HEADINGS.length +
              (tailSide(facing) > 0 ? h : HEADINGS.length - 1 - h)) *
              CUT.w,
            (v * FIRES.length + row) * CUT.h,
            ...([CUT.w, CUT.h] as const),
          );
        }),
      ),
    );
  });
  return sheet.canvas.toDataURL("image/png");
}
