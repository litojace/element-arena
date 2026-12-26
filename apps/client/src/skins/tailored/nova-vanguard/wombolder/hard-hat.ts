import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { lit } from "../../glow";
import { capBill } from "../../stars-stripes/props/cap-bill";
import {
  capPlaces,
  closeCap,
  type CloseCap,
} from "../../stars-stripes/props/close-cap";
import type { Kit } from "../../types";
import { corpsStar } from "../kit/light";
import { BEAM, CHANNEL, INK, SHELL, SLATE, STEEL, VEST } from "./cloth";

/** A hard hat: a glossy shell with a ridge over the crown. */
const HAT: CloseCap = {
  head: "wombolder",
  cloth: SHELL,
  brow: 65,
  nape: 73,
  top: 41,
  past: 2.6,
  full: 0.66,
  worn: (_, { rib, edge }, dir) => {
    const ridge = smooth(rib(dir === "left" ? 0.05 : 0), false);
    return (
      (dir === "left" ? [-0.5, 0.55] : [-0.5, 0.5])
        .map((u) => {
          const d = smooth(rib(u), false);
          return line(d, SHELL.deep, 4, 0.55) + line(d, SHELL.light, 1.4, 0.9);
        })
        .join("") +
      line(ridge, INK, 11) +
      line(ridge, SHELL.base, 8.4) +
      line(ridge, SHELL.light, 2, 0.9) +
      line(
        smooth(
          edge.map(([x, y]) => [x, y - 3]),
          false,
        ),
        SLATE.deep,
        7,
      ) +
      line(
        smooth(
          edge.map(([x, y]) => [x, y - 3]),
          false,
        ),
        SLATE.base,
        5,
      )
    );
  },
};
const lamp = (wide: number) =>
  group(
    path("M-8 -7Q0 -10 8 -7V6Q0 9 -8 6Z", SLATE.base, ' stroke-width="1.9"') +
      dot(0, -0.6, 5.6, 5.6, INK) +
      lit(
        dot(0, -0.6, 4.4, 4.4, "#fffbe4") + dot(-1.2, -1.8, 1.5, 1.5, "#fff"),
        BEAM,
      ),
    `scale(${wide} 1)`,
  );
/** Up from a cup to under the hat, toward the middle of the head. */
const ARM = "M0 -8Q1 -20 7 -28";
/** Ear defenders on an arm down from the hat, over the side of its head. */
const defender = (wide: number) =>
  line(ARM, INK, 6.4) +
  line(ARM, STEEL.mid, 3.6) +
  group(
    path(
      "M-10.6 -11Q0 -16 10.6 -11Q14 0 10.6 11Q0 16 -10.6 11Q-14 0 -10.6 -11Z",
      VEST.base,
      "",
    ) +
      flat(
        "M4 -13Q10 -12 10.6 -11Q14 0 10.6 11Q8 13 4 13.6Q9 0 4 -13Z",
        VEST.deep,
        0.5,
      ) +
      line("M-7.6 -8.6Q0 -12 6 -9.6", VEST.light, 1.8) +
      corpsStar(6.4, BEAM, CHANNEL),
    `scale(${wide} 1)`,
  );
export const hardHat = (k: Kit, dir: RedesignView) =>
  (dir === "left"
    ? group(defender(0.96), "translate(116 92)")
    : group(defender(0.56), "translate(56 90)") +
      group(defender(0.56), "translate(144 90) scale(-1 1)")) +
  closeCap(k, dir, HAT) +
  (dir === "up"
    ? ""
    : capBill(k, dir, capPlaces(dir, HAT), { cloth: SHELL, long: 13 }) +
      group(
        lamp(dir === "left" ? 0.6 : 1),
        dir === "left" ? "translate(74 54) rotate(-10)" : "translate(100 54)",
      ));
