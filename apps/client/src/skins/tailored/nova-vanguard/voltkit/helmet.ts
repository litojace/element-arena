import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import {
  closeCap,
  type CapPlaces,
  type CloseCap,
} from "../../stars-stripes/props/close-cap";
import type { Kit } from "../../types";
import { lightSeam } from "../kit/light";
import { AMBER, CHANNEL, INK, NAVY, PULSE, SHELL } from "./cloth";

/** The slits the wind goes in by, tapered along the shell. */
const vent = (on: CapPlaces, u: number, wide: number) => {
  const mid = on.rib(u),
    side = (by: number): Pt[] => {
      const other = on.rib(u + by);
      return [1, 2, 3].map((i) => {
        const [x, y] = other[i],
          t = [0.3, 1, 0.5][i - 1];
        return [mid[i][0] + (x - mid[i][0]) * t, y - (i === 3 ? 1 : 0)];
      });
    };
  return path(
    `${smooth([mid[1], ...side(wide).slice(1, 2), mid[3], ...side(-wide).slice(1, 2)])}`,
    CHANNEL,
    ` stroke="${SHELL.deep}" stroke-width="1.4"`,
  );
};
const VENTS: Record<RedesignView, readonly number[]> = {
  down: [-0.56, 0, 0.56],
  left: [-0.44, 0.06, 0.56],
  up: [-0.56, 0, 0.56],
};
const HELMET: CloseCap = {
  head: "voltkit",
  cloth: SHELL,
  brow: 64,
  nape: 79,
  top: 44,
  past: 2.4,
  full: 0.5,
  worn: (_, on, dir) => {
    const rim = smooth(on.edge, false);
    return (
      VENTS[dir].map((u) => vent(on, u, 0.17)).join("") +
      line(rim, NAVY.deep, 9) +
      line(rim, NAVY.base, 6.6) +
      line(rim, AMBER.base, 1.8)
    );
  },
};
/** The clear visor, pushed up off the brow. */
const visor = (k: Kit, dir: RedesignView) => {
  if (dir === "up") return "";
  const side = dir === "left";
  const shape = side
    ? "M55 62Q62 50 75 47Q92 44.6 104 53L108 66Q104 70 99 67Q93 57 78 57.4Q67 60 60 67Q54 67 55 62Z"
    : "M61 61Q78 47 100 46.6Q122 47 139 61Q139 66 134 66.6Q118 57 100 56.8Q82 57 66 66.6Q61 66 61 61Z";
  return k.form(
    shape,
    k.linear("visor", side ? [58, 48, 100, 60] : [64, 48, 136, 64], [
      [0, "#e6fffb", 0.95],
      [0.45, PULSE, 0.9],
      [1, "#1f9fb0", 0.92],
    ]),
    line(
      side ? "M62 58Q70 51.6 82 50" : "M70 57.6Q80 51.4 92 50.4",
      "#ffffff",
      2.6,
      0.95,
    ),
  );
};
/** Where the visor turns, and the aerial that listens for its next address. */
const hinge = (x: number, y: number, wide = 1) =>
  group(
    dot(0, 0, 6.4, 6.4, INK) +
      dot(0, 0, 4.9, 4.9, NAVY.base) +
      dot(0, 0, 2.6, 2.6, AMBER.base) +
      dot(-1.4, -2.4, 1.3, 0.9, "#ffffff", 0.8),
    `translate(${x} ${y}) scale(${wide} 1)`,
  );
const aerial = (k: Kit, x: number, y: number, lean: number) =>
  group(
    line("M0 0V-19", INK, 4.4) +
      line("M0 0V-19", SHELL.base, 2.2) +
      line("M-2.6 -7H2.6M-2 -12H2", INK, 1.6) +
      flat("M-1 -1H1V-4H-1Z", AMBER.base) +
      dot(0, -21, 4, 4, INK) +
      lightSeam("M0 -21V-21.1", PULSE, CHANNEL, 3.4),
    `translate(${x} ${y}) rotate(${lean})`,
  );
export const helmet = (k: Kit, dir: RedesignView) =>
  closeCap(k, dir, HELMET) +
  visor(k, dir) +
  (dir === "left"
    ? aerial(k, 104, 66, 16) + hinge(103, 67)
    : dir === "down"
      ? aerial(k, 139, 70, 12) + hinge(139.4, 71, 0.7) + hinge(60.6, 71, 0.7)
      : aerial(k, 61, 72, -12) + hinge(60.6, 74, 0.7) + hinge(139.4, 74, 0.7));
