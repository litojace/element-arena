/** The lake from above, for the maps of who stands where (draw-ways.mts). */
import {
  footprint,
  round,
  text,
  type Ground,
} from "../../../continuity/maps/ground";
import {
  BLACK_ICE,
  BOAT,
  DARK_FROM,
  DOOR,
  FLAG,
  HOLE,
  REEDS,
  ROUGH_FROM,
  shoreAt,
  SNOWMAN,
} from "../lake/map";

const VIEW = { left: -4, right: 30, back: -7.8, front: 2.8 } as const;

function shore() {
  const edge = Array.from({ length: 40 }, (_, i) => {
    const y = VIEW.back + ((VIEW.front - VIEW.back) * i) / 39;
    return `L${shoreAt(y).toFixed(2)} ${y.toFixed(2)}`;
  });
  return `<path d="M-9 ${VIEW.back}${edge.join("")}L-9 ${VIEW.front}Z" fill="#fff" stroke="#8fa3c4" stroke-width=".03"/>${text(-1.9, 1.6, "shore", 0.2)}`;
}
const drawn = [
  ...BLACK_ICE.map(
    ({ x, y, rx, ry }) =>
      `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#9fb4d6"/>`,
  ),
  `<rect x="${DARK_FROM}" y="${VIEW.back}" width="${ROUGH_FROM - DARK_FROM}" height="${VIEW.front - VIEW.back}" fill="#9fb4d6"/>`,
  text(ROUGH_FROM + 0.1, 1.9, "rough ice", 0.18),
  ...[shore(), round({ ...SNOWMAN, radius: 0.35 }, "#fff", "snowman")],
  ...REEDS.map(({ x, y }) => round({ x, y, radius: 0.15 }, "#d5c38a")),
  ...[round({ ...HOLE, radius: 0.14 }, "#33507e"), text(5.6, -1.1, "flag")],
  round({ ...FLAG, radius: 0.05 }, "#d43a2f"),
  footprint(
    {
      x0: BOAT.x - 1.2,
      x1: BOAT.x + 1.2,
      back: BOAT.y - 0.4,
      front: BOAT.y + 0.4,
    },
    ...(["#c99a7c", "boat"] as const),
  ),
  footprint(
    {
      ...{ x0: DOOR.x - DOOR.wide / 2, x1: DOOR.x + DOOR.wide / 2 },
      ...{ back: DOOR.y - 0.1, front: DOOR.y + 0.1 },
    },
    "#3f6fb5",
  ),
  text(DOOR.x, DOOR.y - 0.18, "door", 0.18, 'text-anchor="middle"'),
].join("");

export const LAKE: Ground = {
  ...{ view: VIEW, floor: "#e3ebf7", drawn },
  colors: {
    ...{ mossloth: "#5f7a35", pyranda: "#96301a", voltkit: "#c08a00" },
    ...{ glacelle: "#2f86c0", box: "#6b4423" },
  },
};
