/**
 * Where a frame put its things: every painted picture and every box, by their
 * corners, once somebody asks. For engine/measure-stands.ts, which compares
 * them over a change of shots as it does the figures.
 */
import { BOX } from "../props/box-size";
import type { SeenBox, Spot3 } from "../props/box-view";
import type { Point } from "./arms";
import type { Picture } from "./paint";
import type { Studio } from "./studio";

export interface LaidThing {
  name: string;
  /** Its corners in the picture, always told in one order. */
  corners: Point[];
  /** How far its lid is up, if it has one. */
  lid?: number;
}

const inPicture = (c: CanvasRenderingContext2D, corners: readonly Point[]) => {
  const now = c.getTransform();
  return corners.map((at) => {
    const { x, y } = now.transformPoint(at);
    return { x, y };
  });
};

/** A picture, put down on the film's own sheet. */
export function layPicture({ c, laid }: Studio, picture: Picture) {
  const { name, x, y, w, h } = picture;
  if (!laid || !name) return;
  const corners = [
    { x, y },
    { x: x + w, y },
    { x: x + w, y: y + h },
    { x, y: y + h },
  ];
  laid.push({ name, corners: inPicture(c, corners) });
}

const BOX_CORNERS: readonly Spot3[] = [0, BOX.tall].flatMap((up) =>
  [-1, 1].flatMap((across) =>
    [-1, 1].map((away): Spot3 => [
      across * BOX.half,
      up,
      (away * BOX.deep) / 2,
    ]),
  ),
);
/** The box: the pen is at the middle of its foot. */
export function layBox({ c, laid }: Studio, seen: SeenBox, lid: number) {
  if (!laid) return;
  const corners = BOX_CORNERS.map((corner) => {
    const [x, y] = seen.at(corner);
    return { x, y };
  });
  laid.push({ name: "the box", corners: inPicture(c, corners), lid });
}
