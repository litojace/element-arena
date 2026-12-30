/** The kitchen from above, for the maps of who stands where (draw-ways.mts). */
import {
  footprint,
  round,
  text,
  type Ground,
} from "../../../continuity/maps/ground";
import {
  BAG,
  BARE_CAKE,
  BENCH,
  CAKE,
  CAKE_BOX,
  DOOR,
  OVEN,
  ROOM,
  SACK,
  WALL_Y,
  type Block,
} from "../kitchen-map";

const VIEW = { left: -5.6, right: 8.4, back: -2.1, front: 4.6 } as const;
const block = ({ x, y, wide, deep }: Block, fill: string, name: string) =>
  footprint(
    {
      ...{ x0: x - wide / 2, x1: x + wide / 2 },
      ...{ back: y - deep / 2, front: y + deep / 2 },
    },
    fill,
    name,
  );
const wall = (from: number, to: number, fill: string) =>
  `<rect x="${from}" y="${WALL_Y - 0.12}" width="${to - from}" height=".12" fill="${fill}"/>`;

export const KITCHEN: Ground = {
  ...{ view: VIEW, floor: "#fbf7ef" },
  drawn: [
    wall(ROOM.left, VIEW.right, "#9fc9bb"),
    text(1.2, WALL_Y + 0.2, "cupboards", 0.16, 'fill="#5d8a7c"'),
    wall(DOOR.x - DOOR.wide / 2, DOOR.x + DOOR.wide / 2, "#7a4a2a"),
    text(DOOR.x, WALL_Y + 0.2, "door", 0.16, 'text-anchor="middle"'),
    footprint(
      {
        ...{ x0: OVEN.left, x1: OVEN.face },
        ...{ back: OVEN.back, front: OVEN.front },
      },
      ...(["#5c5a63", "oven", "#fff"] as const),
    ),
    footprint({ x0: OVEN.face - 0.3, x1: OVEN.face, ...OVEN.mouth }, "#ff5a2a"),
    footprint(
      {
        ...{ x0: BENCH.left, x1: BENCH.right },
        ...{ back: BENCH.back, front: BENCH.front },
      },
      "#eed9b6",
    ),
    ...[block(SACK, "#f7f1e4", "flour"), block(CAKE, "#ffc9d6", "cake")],
    block(CAKE_BOX, "#fffdf6", "box"),
    block(BARE_CAKE, "#ffe3b0", ""),
    round({ x: BAG.x, y: BAG.y, radius: 0.11 }, "#f6dfae"),
  ].join(""),
  colors: {
    ...{ cindrake: "#e8501e", mossloth: "#5f7a35", voltkit: "#c08a00" },
    ...{ pyranda: "#96301a", box: "#6b4423", chestnut: "#3a1c10" },
  },
};
