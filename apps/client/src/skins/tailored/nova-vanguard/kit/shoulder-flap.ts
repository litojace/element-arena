import { drape, type Drape } from "../../drape";
import type { Piece, TailoredLayers, TailorView } from "../../types";

/**
 * A flap that hangs from one shoulder over the upper arm: a half cape, a leaf
 * of quilting. It lies on the arm's own layer, over the sleeve, so it goes with
 * the arm. It is worn on the champion's left: the near arm in profile.
 */
export interface FlapPlace {
  on: Drape;
  top: number;
  foot: number;
}
type Row = readonly [y: number, left: number, right: number];
const place = (top: Row, foot: Row): FlapPlace => ({
  on: drape([
    [...top, 2],
    [...foot, 3.4],
  ]),
  top: top[0],
  foot: foot[0],
});
const across = ([y, left, right]: Row): Row => [y, 200 - right, 200 - left];

const ROWS: Record<TailorView["arms"], Record<"front" | "near", [Row, Row]>> = {
  rest: {
    front: [
      [113, 110, 130],
      [141, 121, 147],
    ],
    near: [
      [112, 95, 119],
      [142, 89, 118],
    ],
  },
  raised: {
    front: [
      [113, 107, 131],
      [138, 105, 133],
    ],
    near: [
      [113, 94, 118],
      [139, 87, 115],
    ],
  },
};
export const withFlap = (
  layers: TailoredLayers,
  { dir, armsDir, arms }: TailorView,
  drawn: (place: FlapPlace) => Piece,
): TailoredLayers => {
  const [top, foot] = ROWS[arms][dir === "left" ? "near" : "front"],
    behind = armsDir === "up",
    arm = behind ? "armL" : "armR",
    flap = drawn(behind ? place(across(top), across(foot)) : place(top, foot)),
    sleeve = layers[arm];
  return {
    ...layers,
    [arm]: {
      ...sleeve,
      over: ((k) => (sleeve?.over?.(k) ?? "") + flap(k)) satisfies Piece,
    },
  };
};
