import { line, type Pt } from "../../../../champion-redesign/kit";
import { sewn } from "../../drape";
import { fold } from "../../folds";
import { seatOf } from "../../trousers";
import type { Piece, TailorView } from "../../types";
import { jeogori, ROUND, sideOf } from "../jeogori";
import { latticeWindow } from "../props/lattice-window";
import { BEAM, CLAY, INK, SHADE, WHITE } from "./cloth";

/**
 * A coat like a house: clay walls, a collar and hem dark as its beams, and on
 * the belly two papered doors with a light behind them.
 */
const FOOT = 160;
const DOORS: Record<TailorView["facing"], { at: Pt; size: number } | null> = {
  down: { at: [0.02, 143.4], size: 1 },
  left: { at: [-0.4, 143.4], size: 0.86 },
  right: { at: [-0.4, 143.4], size: 0.86 },
  up: null,
};
export const coat = (view: TailorView): Piece => {
  const { dir, facing } = view,
    on = ROUND[sideOf(dir)],
    doors = DOORS[facing];
  const falls =
    dir === "up" ? [-0.5, 0.5] : dir === "left" ? [0.5] : [0.7, -0.7];
  return (k) =>
    seatOf(k, dir, WHITE, 161) +
    jeogori({
      cloth: CLAY,
      collar: BEAM,
      ink: INK,
      shade: SHADE,
      foot: FOOT,
      over: (kit) =>
        falls
          .map((u, i) =>
            fold(
              kit,
              `fall${i}`,
              on.down(u, 138, FOOT + 6),
              u > 0 ? 6 : -6,
              CLAY,
              {
                depth: 0.55,
              },
            ),
          )
          .join("") +
        line(on.level(FOOT - 2), BEAM.base, 4.6) +
        line(on.level(FOOT - 4.6), WHITE.light, 1.1),
    })(view)(k) +
    (doors
      ? sewn(
          latticeWindow(k, INK),
          on.spot(doors.at[0], doors.at[1]),
          doors.size,
        )
      : "");
};
