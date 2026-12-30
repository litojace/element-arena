/** Who and what one frame puts down, and where: told by the studio that draws
 *  it, whatever the episode. Runs in the page. */
import type { Point } from "../engine/arms";
import type { Studio } from "../engine/studio";

export interface FigureMark {
  who: string;
  /** Its feet, and its height, in its place's own units. */
  x: number;
  y: number;
  tall: number;
  facing: "down" | "up" | "left" | "right";
  /** What else its scene says of it that a cut may not change. */
  sits: boolean;
  wound: boolean;
  tumbles: boolean;
  overLid: boolean;
  /** Its feet, and the middle of its body, in the picture's pixels. */
  feet: Point;
  body: Point;
}
/** The box: each corner of its front (or of its middle), in pixels. */
export interface BoxMark {
  foot: Point;
  wide: number;
  turn: number;
}
export interface Marks {
  figures: FigureMark[];
  boxes: BoxMark[];
}
/** Where in subjects.ts's grid of the box its lowest corners are. */
const LAST_ROW = -6;

export async function marksOf(
  studio: Studio,
  draw: () => Promise<void> | void,
): Promise<Marks> {
  studio.built = [];
  studio.subjects = [];
  await draw();
  const { built, subjects } = studio;
  studio.built = undefined;
  studio.subjects = undefined;
  const figures = built.map(({ p, view }): FigureMark => {
    const at = (x: number, y: number) => {
      const spot = view.transformPoint({ x, y });
      return { x: spot.x, y: spot.y };
    };
    return {
      ...{ who: p.id, x: p.x, y: p.y, tall: p.tall },
      facing: studio.figures.facing(p.id),
      sits: (p.sits ?? 0) > 0.5,
      wound: !!p.wound,
      tumbles: Math.abs(p.turn ?? 0) > 0.3,
      overLid: !!p.overLid,
      feet: at(p.x, p.y),
      body: at(p.x, p.y - p.tall / 2),
    };
  });
  const boxes = subjects
    .filter(({ name }) => name === "the box")
    .map(({ spots }): BoxMark => {
      const row = spots.slice(LAST_ROW),
        left = row[0],
        right = row.at(-1)!;
      return {
        foot: { x: (left.x + right.x) / 2, y: (left.y + right.y) / 2 },
        wide: Math.hypot(right.x - left.x, right.y - left.y),
        turn: (Math.atan2(right.y - left.y, right.x - left.x) * 180) / Math.PI,
      };
    });
  return { figures, boxes };
}
