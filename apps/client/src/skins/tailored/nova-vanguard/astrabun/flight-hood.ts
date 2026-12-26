import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { seam } from "../../folds";
import { closeCap, type CloseCap } from "../../stars-stripes/props/close-cap";
import type { Kit } from "../../types";
import { corpsStar, lightSeam } from "../kit/light";
import { CHANNEL, COMET, ICE, INK, SILVER, SPACE, TAIL } from "./cloth";

const HOOD: CloseCap = {
  head: "astrabun",
  cloth: SPACE,
  brow: 65,
  nape: 78,
  top: 47,
  past: 1.7,
  full: 0.6,
  worn: (_, { rib, round }, dir) =>
    (dir === "left" ? [-0.35, 0.4] : [-0.42, 0.42])
      .map((u) => seam(rib(u), SPACE, 1.4))
      .join("") + (dir === "up" ? "" : line(round.level(63), ICE.base, 2.4, 0)),
};
/** The clear visor, swung up over the brow; its hinges stay at the temples. */
const VISOR: Record<
  "down" | "left",
  { glass: string; shine: string; rim: string }
> = {
  down: {
    glass:
      "M60 64Q58 44 76 39Q100 33 124 39Q142 44 140 64Q121 53 100 53Q79 53 60 64Z",
    shine: "M67 53Q70 46 80 43.6M85 42.4L90 41.6",
    rim: "M60 64Q79 53 100 53Q121 53 140 64",
  },
  left: {
    glass: "M62 63Q58 44 76 38Q92 33.6 108 37Q112 46 109 61Q88 50 62 63Z",
    shine: "M67.6 52.4Q71 45 80 42.4M85 41.2L90 40.6",
    rim: "M62 63Q88 50 109 61",
  },
};
const visor = (dir: "down" | "left") => {
  const { glass, shine, rim } = VISOR[dir];
  return (
    path(glass, TAIL, ' fill-opacity=".5" stroke-width="2"') +
    line(shine, "#ffffff", 3, 0.95) +
    line(rim, INK, 6.4) +
    line(rim, SILVER.mid, 3.8) +
    line(rim, SILVER.lit, 1.1, 0.9)
  );
};
/** The round cup over each side, where the visor turns. */
const hinge = (wide: number) =>
  group(
    dot(0, 0, 8.6, 9.4, INK) +
      dot(0, 0, 7, 7.8, SILVER.mid) +
      corpsStar(5.4, COMET, CHANNEL),
    `scale(${wide} 1)`,
  );
export const flightHood = (k: Kit, dir: RedesignView) =>
  closeCap(k, dir, HOOD) +
  (dir === "up"
    ? lightSeam("M88 62Q100 65 112 62", TAIL, CHANNEL, 2)
    : visor(dir)) +
  (dir === "left"
    ? group(hinge(1), "translate(110 68)")
    : group(hinge(0.6), "translate(60 69)") +
      group(hinge(0.6), "translate(140 69)"));
