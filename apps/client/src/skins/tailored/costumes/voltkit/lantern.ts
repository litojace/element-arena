import { carriedLayer } from "../../../../art/creature-part-order";
import { proportioned } from "../../../../art/creature-scale";
import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { CreaturePart } from "../../../../creature-design";
import { slungProp } from "../../../modern-designs";
import { ribbonBow, RIBBON_RED } from "../../props/ong-dia-mask";
import {
  bambooRod,
  starLantern,
  type LanternPlace,
} from "../../props/star-lantern";
import { INK } from "./cloth";
import { type Candle, type Kit, type TailorView } from "../../types";

type Dir = TailorView["dir"];
/** A point of the art of `part`, in the finished picture. */
const pictured = (part: CreaturePart, [x, y]: Pt): Candle => {
  const [px, py] = proportioned(part, x, y);
  return { part, x: px, y: py };
};

/**
 * The lantern on its rod, slung over the shoulder that the tail leaves free;
 * a red ribbon from under the scarf ties the rod on, so both paws are free in
 * every pose. `tie`: the ribbon's run, its knot on the rod at the end.
 */
export const POLE: Record<Dir, { lantern: LanternPlace; foot: Pt; tie: Pt[] }> =
  {
    down: {
      lantern: { x: 16, y: 77, r: 21, lean: -10 },
      foot: [90, 156],
      tie: [
        [84, 118],
        [74, 115.4],
        [61, 124.4],
      ],
    },
    left: {
      lantern: { x: 178, y: 52, r: 21, facing: 0.9, lean: 12 },
      foot: [100, 150],
      tie: [
        [112, 119],
        [119, 116],
        [128, 115],
      ],
    },
    up: {
      lantern: { x: 184, y: 77, r: 21, lean: 10 },
      foot: [100, 164],
      tie: [
        [115, 121],
        [117.4, 134],
        [115, 148.6],
      ],
    },
  };
/** Behind the torso, and from the front behind the arms too. */
export const slungOn = (dir: Dir): CreaturePart =>
  dir === "down" ? carriedLayer("voltkit") : "body";
export const slung =
  ({ dir, small }: TailorView) =>
  (k: Kit) => {
    const { lantern, foot } = POLE[dir];
    return (
      bambooRod(foot, [lantern.x, lantern.y], 3.6) +
      slungProp("star-lantern", starLantern(k, "star", { ...lantern, small }))
    );
  };
/** The ribbon that ties the rod on: under the scarf's roll, over all else. */
export const rodTie = (dir: Dir) => {
  const run = POLE[dir].tie,
    d = smooth(run, false);
  return (
    line(d, INK, 7.4) +
    line(d, RIBBON_RED, 4) +
    ribbonBow(run[run.length - 1], 0.62)
  );
};
export const slungCandle = (dir: "down" | "left"): Candle => {
  const { x, y } = POLE[dir].lantern;
  return pictured(slungOn(dir), [x, y]);
};
