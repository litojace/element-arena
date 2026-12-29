/** In the page: Voltkit's head with the box on it, large, drawn by the films'
 *  own code from any side. For draw-worn.mts. */
import { drawFigure } from "../engine/figure";
import type { FigurePose } from "../engine/figures";
import { loadFonts, type FontUrls } from "../engine/fonts";
import type { Placed } from "../engine/stage";
import { createStudio } from "../engine/studio";
import { paintArms } from "../props/arms";
import { drawBoxOnHead } from "../props/box-on-head";
import { onCrown, type Facing } from "../props/on-crown";
import type { BoxView } from "../props/box-view";
import { WORN } from "./worn-sheet";

/** One picture of draw-worn.mts. */
export interface Worn {
  facing: Facing;
  /** How the box is seen. */
  view: Partial<BoxView>;
  /** How far its ears have given way; all the way without it. */
  by?: number;
  /** The box rocks so far, in degrees. */
  tip?: number;
  /** Its head alone. */
  bare?: boolean;
}
const PAPER = "#cdd5de";
/** One of the box's units, in the rig's (render_worn.py). */
const UNIT = 0.5;

export async function openWorn(fonts: FontUrls, number: number) {
  await loadFonts(fonts);
  const studio = await createStudio(["voltkit"]),
    arms = await paintArms(),
    box = await studio.box(number),
    { c, canvas, figures } = studio,
    { size, shows, middle } = WORN,
    rig = size / shows;
  Object.assign(canvas, { width: size, height: size });
  return {
    picture({ facing, view, by = 1, tip = 0, bare }: Worn) {
      const p: Placed = {
        ...{ id: "voltkit", x: size / 2, y: size / 2 + middle * rig },
        tall: 85 * rig,
        crowned: bare ? undefined : { by, turn: view.turn, tip },
      };
      const pose = (): FigurePose => ({
        ...{ facing, mood: "normal", mouth: "own", act: () => {} },
      });
      for (let i = 45; i >= 0; i--) figures.pose(5 - i / 30, pose);
      figures.draw(5, pose);
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = PAPER;
      c.fillRect(0, 0, size, size);
      c.imageSmoothingQuality = "high";
      drawFigure(studio, arms, p);
      const at = onCrown(p);
      if (!bare)
        drawBoxOnHead(studio, p, ({ over, on = c } = {}) => {
          const place = on.getTransform();
          on.save();
          on.translate(at.x, at.y);
          on.scale(UNIT * rig, UNIT * rig);
          studio.drawBox(
            box,
            0,
            0,
            { hop: 0, tip: (tip * Math.PI) / 180, lid: 0, view },
            {
              on,
              over:
                over &&
                ((to) => {
                  to.setTransform(place);
                  over(to);
                }),
            },
          );
          on.restore();
        });
      return canvas.toDataURL("image/png");
    },
  };
}
