import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf, type Side } from "../../alma-mexicana/garment";
import { plate, type Steel } from "../../armor/steel";
import type { Drape } from "../../drape";
import { headShade } from "../../folds";
import { seat } from "../../stars-stripes/props/seat";
import type { Kit } from "../../types";
import { CHROME, enamel, INK, RUBBER } from "./paint";

/** How a robot's shell is pressed, from the front and in profile. */
type ShellCut = Record<Side, string>;
/** Round as a barrel. */
export const TUB: ShellCut = {
  front:
    "M82 107Q100 113 118 107Q127 112 130.4 124Q134 137 130.4 149Q116 156.6 100 156.6Q84 156.6 69.6 149Q66 137 69.6 124Q73 112 82 107Z",
  side: "M85 107Q99 113 113 107Q121.6 112 126.4 123Q132.6 136 129.8 149Q116 156.6 101 156.6Q86 156.6 71.6 149Q68.6 137 73 124Q77 112 85 107Z",
};
/** Square at the shoulders, its corners worn round. */
export const CRATE: ShellCut = {
  front:
    "M80 107Q100 112.4 120 107Q129.4 110 130.8 118L132.4 145Q131.6 151.6 125 152.8Q100 157.4 75 152.8Q68.4 151.6 67.6 145L69.2 118Q70.6 110 80 107Z",
  side: "M83 107Q99 112.4 114 107Q123.6 110 125.6 118L130.8 145Q130.4 151.6 124 152.8Q100 157.4 78 152.8Q71 151.6 70.4 145L74 118Q75.6 110 83 107Z",
};
/** The hip piece the legs come out of. */
const HIPS: ShellCut = {
  front:
    "M69.4 156.4Q100 164.6 130.6 156.4Q132.6 162 130.4 166Q116 171 100 171Q84 171 69.6 166Q67.4 162 69.4 156.4Z",
  side: "M72 156.4Q101 164.6 129.6 156.4Q131.6 162 129.4 166Q116 171 101 171Q86 171 72.4 166Q70 162 72 156.4Z",
};
export interface RobotBody {
  paint: Steel;
  /** The hip piece, if it is another color than the shell. */
  hips?: Steel;
  cut?: ShellCut;
  /** Pressed into the shell or fixed on it, inside its edge. */
  worked?: (k: Kit, on: Drape) => string;
}
/** The ring its neck turns in. */
const NECK: Record<RedesignView, string> = {
  down: "M75 114.6Q86 122.6 100 122.6Q114 122.6 125 114.6",
  left: "M78 114.6Q87 122.4 98 122.4Q111 122.4 121 114.4",
  up: "M75 113.8Q86 120.4 100 120.4Q114 120.4 125 113.8",
};
const neckRing = (dir: RedesignView) =>
  line(NECK[dir], INK, 9) +
  line(NECK[dir], CHROME.deep, 6) +
  line(NECK[dir], CHROME.base, 3.6) +
  line(NECK[dir], CHROME.edge, 1.1, 0.9);
/** A robot's trunk: a shell, a ribbed rubber waist, and the hips under it. */
export const robotBody = (
  k: Kit,
  dir: RedesignView,
  { paint, hips = paint, cut = TUB, worked }: RobotBody,
) => {
  const side = sideOf(dir),
    on = SHIRT.on[side];
  return (
    seat(k, dir, RUBBER) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: RUBBER,
      ink: INK,
      folds: [],
      sewnOn: () =>
        [150.4, 154.6]
          .map(
            (v) =>
              line(on.level(v), RUBBER.deep, 2.4) +
              line(on.level(v - 1.8), RUBBER.light, 1.1, 0.8),
          )
          .join(""),
    }) +
    plate(k, "hips", HIPS[side], hips, {
      span: [72, 156, 126, 170],
      rim: 1.2,
    }) +
    plate(k, "shell", cut[side], paint, {
      span: [72, 112, 128, 150],
      inner:
        `<g stroke="${INK}" stroke-width="1.9" stroke-linejoin="round">${worked?.(k, on) ?? ""}</g>` +
        headShade(k, enamel(paint), [112, 126]),
    }) +
    neckRing(dir)
  );
};
