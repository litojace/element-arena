import { clothFront, edgeOn } from "../../props/edge-on";
import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { broadHat, type BroadHat, type HatPlaces } from "../kit/broad-hat";
import { braid, GOLD } from "../kit/gold";
import { FELT, INK, JEWEL, KRAKEN, LINING, SUCKER } from "./cloth";

/** The badge: a gold star, a drop of deep light in it. */
const STAR = `M${Array.from({ length: 10 }, (_, i) => {
  const a = (Math.PI * i) / 5 - Math.PI / 2,
    r = i % 2 ? 4.6 : 9.4;
  return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
}).join("L")}Z`;
const star =
  path(STAR, GOLD.mid, ' stroke-width="1.9"') +
  dot(0, 0, 2.6, 2.6, INK) +
  dot(0, 0, 1.7, 1.7, JEWEL);
/**
 * A little kraken's arm that has moved in: once round the hat where the crown
 * meets the brim, its tip curling up at one side.
 */
const tentacle = ({ round, middle, half }: HatPlaces, dir: RedesignView) => {
  // Its tip is on its left: the viewer's right in front.
  const way = dir === "up" ? -1 : 1,
    y = 57,
    x = middle + way * (half + 3);
  const tip = `M${x - way * 6} ${y + 1}Q${x + way * 10} ${y + 1} ${x + way * 13} ${y - 10}Q${x + way * 14} ${y - 21} ${x + way * 5} ${y - 21}Q${x - way * 1} ${y - 19} ${x + way * 2} ${y - 13.6}Q${x + way * 5} ${y - 11.6} ${x + way * 6.4} ${y - 15}`;
  const run = round.level(y - 3);
  const both = (color: string, wide: number, tipWide: number) =>
    line(run, color, wide) + line(tip, color, tipWide);
  return (
    both(INK, 11, 9.4) +
    both(KRAKEN.mid, 7.8, 6.2) +
    group(
      line(run, KRAKEN.lit, 1.8, 0.85) + line(tip, KRAKEN.lit, 1.3, 0.85),
      "translate(-.6 -1.8)",
    ) +
    [-0.84, -0.6, -0.36, 0.36, 0.6, 0.84]
      .map((u) => {
        const spot = round.spot(u, y - 1.6);
        return dot(spot.x, spot.y, 1.7, 1.5, SUCKER);
      })
      .join("") +
    dot(x + way * 11.4, y - 8, 1.4, 1.5, SUCKER) +
    dot(x + way * 12, y - 14, 1.2, 1.3, SUCKER)
  );
};
const HAT: BroadHat = {
  head: "shadopus",
  felt: FELT,
  y: 58,
  brim: 13,
  crown: 31,
  top: 0.88,
  ends: [0, 0],
  sideEnds: [1, 2],
  band: { cloth: LINING, wide: 5 },
  trim: (d) => braid(d, 2.6),
  worn: (_, on, dir) => {
    const { x, y } = on.round.spot(0, 41);
    return (
      tentacle(on, dir) +
      (dir === "up"
        ? ""
        : dir === "left"
          ? edgeOn(clothFront(on.round, 41), {
              shape: STAR,
              wall: GOLD.deep,
              face: star,
              deep: 2,
              wide: 0.52,
            })
          : group(
              star,
              `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1 1)`,
            ))
    );
  },
};
export const krakenHat = (k: Kit, dir: RedesignView) => broadHat(k, dir, HAT);
