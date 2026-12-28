/**
 * The three sitting on a ground line, drawn alone in a page and measured
 * point by point, for check-seats.mts.
 */
import { paintArms } from "../props/arms";
import { alive, seated } from "./acting";
import { RESTING, type Armed } from "./resting";
import { drawConstruction } from "./construction";
import { drawFigure, drawLegs } from "./figure";
import type { FigurePose } from "./figures";
import { GROUND } from "./legs";
import type { Placed } from "./stage";
import { createStudio, type Studio } from "./studio";

const CAST = Object.keys(RESTING) as Armed[];
const VIEWS = ["right", "left", "down"] as const;
/** The place's units a rig unit, and where each stands. */
const SIZE = 12,
  FOOT = { x: 540, y: 1300 } as const;
/** The rows of a picture a figure is in. */
const CUT = { x: 40, y: 250, w: 1000, h: 1120 } as const;

/** The lowest solid row in a strip of the picture, in rig units under the
 *  figure's own line; none where nothing is drawn. */
function lowest({ c }: Studio, from: number, to: number) {
  const left = Math.round(FOOT.x + Math.min(from, to) * SIZE),
    wide = Math.max(1, Math.round(Math.abs(to - from) * SIZE)),
    { width, height } = c.canvas,
    { data } = c.getImageData(left, 0, Math.min(wide, width), height);
  for (let i = data.length - 1; i > 0; i -= 4)
    if (data[i] > 200) return (Math.floor(i / 4 / wide) + 1 - FOOT.y) / SIZE;
  return NaN;
}

export async function measureSeats() {
  const studio = await createStudio(CAST),
    arms = await paintArms(),
    { c, figures } = studio;
  const seen = [],
    pictures: string[] = [];
  const clear = (paper?: string) => {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    if (paper) {
      c.fillStyle = paper;
      c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    }
  };
  let t = 0;
  for (const facing of VIEWS) {
    const poseAt = (id: string, only?: FigurePose["only"]): FigurePose => ({
      ...{ facing, mood: "normal", mouth: "own", only },
      act(s) {
        seated(s, id as Armed);
        alive(s, t, 2, 0.5);
      },
    });
    for (let i = 0; i < 12; i++) figures.draw((t += 1 / 30), poseAt);
    for (const id of CAST) {
      const p: Placed = { id, ...FOOT, tall: 85 * SIZE, sits: 1 };
      const torso = figures.torso(id);
      studio.limbsDrawn.length = 0;
      clear();
      drawLegs(studio, p, "all");
      const legs = studio.limbsDrawn.map(({ part, joints, long }) => {
        const [hip, , ankle] = joints.map(({ x, y }) => ({
          x: (x - FOOT.x) / SIZE,
          y: (y - FOOT.y) / SIZE,
        }));
        return { part, long, hip, ankle };
      });
      const near = legs.at(-1)!,
        way = Math.sign(near.ankle.x - near.hip.x);
      // The near one alone: the far one's sole would hide that it is up.
      clear();
      drawLegs(studio, p, "near");
      const under = {
        thigh: lowest(studio, near.hip.x, near.hip.x + way * 2),
        heel: lowest(studio, near.ankle.x - 1, near.ankle.x + way * 3),
      };
      clear();
      figures.drawOnly(["body"]);
      studio.drawCell(p);
      const bottom = lowest(studio, torso.bottom.x - 4, torso.bottom.x + 4);
      figures.drawAgain();
      seen.push({
        who: id,
        facing,
        torso,
        bottom,
        ground: GROUND,
        legs,
        under,
      });
      // For the eye: as it is, and its construction over it.
      clear("#cbb989");
      figures.draw(t, (it) =>
        poseAt(it, [
          ...(["tail", "wings", "backpiece", "body", "armL", "armR"] as const),
          ...(["shoulder", "head", "earFar", "ears", "eyes"] as const),
          ...(["scarf", "flame", "hat"] as const),
        ]),
      );
      studio.limbsDrawn.length = 0;
      drawFigure(studio, arms, p);
      const paper = document.createElement("canvas");
      paper.width = CUT.w * 2;
      paper.height = CUT.h;
      const out = paper.getContext("2d")!;
      const { x, y, w, h } = CUT;
      out.drawImage(c.canvas, x, y, w, h, 0, 0, w, h);
      drawConstruction(studio, p);
      out.drawImage(c.canvas, x, y, w, h, w, 0, w, h);
      pictures.push(paper.toDataURL("image/png"));
      figures.draw(t, poseAt);
    }
  }
  return { seen, pictures };
}
