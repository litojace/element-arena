import { clothFront, edgeOn, roundShape } from "../../props/edge-on";
import {
  dot,
  group,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn } from "../../drape";
import { lit } from "../../glow";
import { closeCap, type CloseCap } from "../../stars-stripes/props/close-cap";
import type { Kit } from "../../types";
import { corpsStar, lightSeam } from "../kit/light";
import { BRASS, CHANNEL, DEEP, INK, SONAR } from "./cloth";

/** A diver's bell for a cap: brass, ringed, a light on top that asks the dark. */
const CAP: CloseCap = {
  head: "shadopus",
  cloth: BRASS,
  brow: 61,
  nape: 63,
  top: 33,
  past: 2.4,
  full: 0.7,
  worn: (_, { edge, round }, dir) => {
    const rim = smooth(
      edge.map(([x, y]) => [x, y - 3.6]),
      false,
    );
    const rivets = (
      dir === "left" ? [-0.3, 0.2, 0.7] : [-0.76, -0.38, 0.38, 0.76]
    )
      .map((u) =>
        sewn(
          dot(0, 0, 2, 2, BRASS.deep) + dot(-0.4, -0.5, 1.2, 1.2, BRASS.light),
          round.spot(u, 45),
        ),
      )
      .join("");
    return (
      line(round.level(49.6), BRASS.deep, 1.6) +
      line(round.level(48), BRASS.light, 1.4, 0.9) +
      rivets +
      line(rim, INK, 11) +
      line(rim, DEEP.base, 8.6) +
      lightSeam(rim, SONAR, CHANNEL, 1.9) +
      (dir === "up"
        ? ""
        : dir === "left"
          ? edgeOn(clothFront(round, 51), {
              shape: roundShape(8.7),
              wall: BRASS.deep,
              face: badge,
              deep: 2.4,
              wide: 0.48,
            })
          : sewn(badge, round.spot(0, 51)))
    );
  },
};
const badge =
  dot(0, 0, 9.4, 9.4, INK) +
  dot(0, 0, 8, 8, BRASS.base) +
  corpsStar(6.2, SONAR, CHANNEL);
/** The lamp in its little cage, on the crown. */
const beacon =
  path("M-8 0Q0 3 8 0L6 -6H-6Z", BRASS.base, ' stroke-width="1.9"') +
  lit(
    dot(0, -11, 6.2, 6.6, "#d9fff4") + dot(-1.8, -13, 2, 2, "#ffffff"),
    SONAR,
  ) +
  `<ellipse cx="0" cy="-11" rx="6.8" ry="7.2" fill="none" stroke="${INK}" stroke-width="1.9"/>` +
  line("M0 -18V-4M-6.4 -11Q0 -8.4 6.4 -11", BRASS.deep, 1.6);
export const bellCap = (k: Kit, dir: RedesignView) =>
  group(beacon, `translate(${dir === "left" ? 102 : 100} 35.4) scale(.72)`) +
  closeCap(k, dir, CAP);
