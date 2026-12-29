/** In the page: a studio with one of the cast alone in it, in the film's
 *  clothes, on plain paper. For the pages here that draw it bent. */
import type { FigurePose } from "../../../engine/figures";
import { castOf, drawFigure } from "../../../engine/figure";
import type { Placed } from "../../../engine/stage";
import { createStudio } from "../../../engine/studio";
import { hasTail } from "../../../engine/tail-art";
import { createTails } from "../../../engine/tails";
import { paintArms } from "../../../props/arms";
import type { Who } from "./dressed";
import { filmLooks } from "./film-looks";

export const PAPER = "#a9bacb";
/** The film's rate, or finer, at which the rig's own clock runs. */
const FINE = 32,
  RUN_UP = 45;

export async function openDressed(who: Who) {
  const looks = filmLooks(),
    studio = await createStudio([who], undefined, looks),
    arms = await paintArms(),
    { c, canvas, figures } = studio;
  if (hasTail(who)) studio.tails = await createTails([who], looks);
  let clock = 0;
  return {
    studio,
    /** Runs the rig up to `t` and draws it there, over what `ground` draws. */
    draw(
      t: number,
      poseAt: (t: number) => FigurePose,
      placedAt: (t: number) => Placed,
      ground: () => void = () => {},
    ) {
      // (The rig's own arms and legs are away while the scene bends them.)
      const stage = castOf({
        poseAt: (at) => poseAt(at),
        placedAt: (at) => [placedAt(at)],
      });
      const from = clock;
      for (let k = RUN_UP; k > 0; k--)
        figures.pose((clock = from + (RUN_UP - k) / FINE), (id) =>
          stage.poseAt(t - k / FINE, id),
        );
      figures.draw((clock += 1 / FINE), (id) => stage.poseAt(t, id));
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = PAPER;
      c.fillRect(0, 0, canvas.width, canvas.height);
      ground();
      drawFigure(studio, arms, placedAt(t));
      clock += 1;
    },
  };
}
/** Pictures of one size side by side, so many in a row. */
export function strip(
  count: number,
  columns: number,
  wide: number,
  high: number,
) {
  const sheet = document.createElement("canvas"),
    s = sheet.getContext("2d")!;
  sheet.width = wide * Math.min(columns, count);
  sheet.height = high * Math.ceil(count / columns);
  return {
    add: (i: number, from: HTMLCanvasElement, x: number, y: number) =>
      s.drawImage(
        from,
        ...([x, y, wide, high] as const),
        ...([(i % columns) * wide, Math.floor(i / columns) * high] as const),
        ...([wide, high] as const),
      ),
    url: () => sheet.toDataURL("image/jpeg", 0.9),
  };
}
