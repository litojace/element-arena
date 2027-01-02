import { raisedWingSleeves, UNDERSIDE } from "../../raised-wing-sleeves";
import { dot, line, path, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn } from "../../drape";
import { capBill } from "../../stars-stripes/props/cap-bill";
import {
  capPlaces,
  closeCap,
  type CloseCap,
} from "../../stars-stripes/props/close-cap";
import type { Kit, TailoredCostume } from "../../types";
import { corpsStar } from "../kit/light";
import { CHANNEL, GOLD, INK, NAVY, SAIL, WIND } from "./cloth";
import { captainsCoat, captainsWings } from "./coat";
import { windVane } from "./vane";

/** Wings of gold either side of the corps star. */
const badge =
  path(
    "M-4 1Q-9 -7 -17 -6Q-15 1.6 -5 5ZM4 1Q9 -7 17 -6Q15 1.6 5 5Z",
    GOLD.mid,
    ' stroke-width="1.7"',
  ) +
  dot(0, 0, 6.6, 6.6, INK) +
  dot(0, 0, 5.3, 5.3, GOLD.mid) +
  corpsStar(4.2, WIND, CHANNEL);
const CAP: CloseCap = {
  head: "halcyra",
  cloth: SAIL,
  brow: 67,
  nape: 75,
  top: 47,
  past: 2,
  full: 0.74,
  worn: (_, { edge, round }, dir) => {
    const band = smooth(
      edge.map(([x, y]) => [x, y - 4]),
      false,
    );
    return (
      line(band, INK, 12) +
      line(band, NAVY.base, 9.6) +
      line(
        smooth(
          edge.map(([x, y]) => [x, y - 9.4]),
          false,
        ),
        GOLD.mid,
        2,
      ) +
      (dir === "up"
        ? ""
        : sewn(badge, round.spot(dir === "left" ? -0.64 : 0, 58)))
    );
  },
};
const peakedCap = (k: Kit, dir: RedesignView) =>
  closeCap(k, dir, CAP) +
  capBill(k, dir, capPlaces(dir, CAP), { cloth: NAVY, long: 17 });

/**
 * Halcyra "Gale Captain": it commands the crew's ship by the feel of the wind,
 * in a double-breasted long coat with a vane at its shoulder.
 */
export const HALCYRA: TailoredCostume = {
  // Its sighting lens would lie over the cap.
  takesOff: ["flame"],
  dress: (view) => {
    const { dir } = view;
    return {
      ...raisedWingSleeves(view, captainsWings(dir), UNDERSIDE.long),
      body: {
        ...(dir !== "up" && { under: (k: Kit) => windVane(k, dir) }),
        over: (k) => captainsCoat(k, dir),
      },
      head: { over: (k) => peakedCap(k, dir) },
    };
  },
};
