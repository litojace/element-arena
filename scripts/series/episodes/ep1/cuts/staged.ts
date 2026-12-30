/** What a frame of episode 1 shows (drawn-at.ts), told as the other films' are
 *  (continuity/jumps.ts): along its drawing and up, in champion's heights. */
import type { View } from "../../../continuity/holes";
import type { Standing } from "../../../continuity/jumps";
import type { FigureMark } from "../../../continuity/marks-of";
import { FRAME } from "../../../engine/camera";
import type { DrawnAt } from "./drawn-at";
import { placeOf, TALL } from "./places";

const WAYS: Readonly<Record<FigureMark["facing"], number>> = {
  ...{ right: 0, down: 90, left: 180, up: -90 },
};
const MIDDLE = { x: FRAME.width / 2, y: FRAME.height / 2 } as const;
const yes = (it: boolean) => (it ? "yes" : "no");

const figure = (it: FigureMark): Standing => ({
  who: it.who,
  at: { x: it.x / TALL, y: 0, up: -it.y / TALL },
  faces: WAYS[it.facing],
  is: { sits: yes(it.sits), "a ball": yes(it.wound) },
});
export const stagedIn = ({ figures, boxes, camera }: DrawnAt): Standing[] => [
  ...figures.map(figure),
  ...boxes.map(({ foot }) => ({
    who: "box",
    at: {
      x: (camera.x + (foot.x - MIDDLE.x) / camera.zoom) / TALL,
      y: 0,
      up: -(camera.y + (foot.y - MIDDLE.y) / camera.zoom) / TALL,
    },
  })),
];
export const viewOf = ({ scene, local, camera }: DrawnAt): View => ({
  place: placeOf(scene, local),
  lands: ({ x, up }) => ({
    x: MIDDLE.x + (x * TALL - camera.x) * camera.zoom,
    y: MIDDLE.y + (-up * TALL - camera.y) * camera.zoom,
    size: TALL * camera.zoom,
  }),
});
