import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment, SHIRT, sideOf } from "../../alma-mexicana/garment";
import { sewn } from "../../drape";
import { clothFill } from "../../fabric";
import { lit } from "../../glow";
import { seat } from "../../stars-stripes/props/seat";
import { trousersOf } from "../../trousers";
import type { Kit, TailoredLayers } from "../../types";
import { FRONT } from "../kit/cuts";
import { corpsStar, lightSeam } from "../kit/light";
import { CHANNEL, COMET, GOLD, ICE, INK, SILVER, SPACE, TAIL } from "./cloth";

/** The small panel on its chest: a dial, two lamps and a switch. */
const panel =
  path(
    "M-11 -6.4Q0 -8.4 11 -6.4V6.4Q0 8.4 -11 6.4Z",
    SPACE.base,
    ' stroke-width="1.9"',
  ) +
  line("M-9 -4.4Q0 -6.2 9 -4.4", SPACE.light, 1.1, 0.8) +
  group(corpsStar(4.4, COMET, CHANNEL), "translate(-4.6 .4)") +
  lit(dot(4, -1.6, 1.9, 1.9, TAIL), TAIL) +
  lit(dot(8, -1.4, 1.6, 1.6, COMET), COMET) +
  line("M3 3.4H8.6", SILVER.mid, 2);
/** Quilting: the cloth swells between one stitched round and the next. */
const ROUNDS = [126, 135.4, 144.6];
export const spaceSuit = (k: Kit, dir: RedesignView) => {
  const on = SHIRT.on[sideOf(dir)];
  return (
    seat(k, dir, ICE) +
    garment(k, dir, {
      cut: SHIRT,
      cloth: ICE,
      ink: INK,
      sewnOn: () =>
        ROUNDS.map(
          (v) =>
            line(on.level(v + 1.6), ICE.deep, 3.4, 0.45) +
            line(on.level(v), ICE.deep, 1.5) +
            line(on.level(v - 3), "#ffffff", 2, 0.9),
        ).join("") +
        flat(
          on.band(151, 170),
          clothFill(k, "hips", SPACE, [74, 150, 126, 160]),
        ) +
        lightSeam(on.level(151.6), COMET, CHANNEL, 2) +
        (dir === "up"
          ? sewn(
              path("M-9 -9H9V8Q0 11 -9 8Z", SPACE.base, ' stroke-width="1.9"') +
                line("M-6.6 -6H6.6", SPACE.light, 1.2) +
                group(corpsStar(5.2, COMET, CHANNEL), "translate(0 .6)"),
              on.spot(0, 129),
            )
          : ""),
    }) +
    (dir === "up"
      ? ""
      : sewn(panel, on.spot(FRONT[dir], 139), dir === "left" ? 0.92 : 1))
  );
};
/** The ring a helmet would lock onto. */
const RING: Record<RedesignView, string> = {
  down: "M71 114Q84 124.6 100 124.6Q116 124.6 129 114",
  left: "M74 114Q84 124 97 124Q113 123.6 125 113.6",
  up: "M71 113.6Q84 121.6 100 121.6Q116 121.6 129 113.6",
};
export const neckRing = (dir: RedesignView) =>
  line(RING[dir], INK, 12) +
  line(RING[dir], SILVER.mid, 9) +
  lightSeam(RING[dir], TAIL, CHANNEL, 1.6) +
  group(line(RING[dir], SILVER.lit, 1.4, 0.95), "translate(0 -3)");
/** Boots that kick off from a star: a silver cuff, a jet at the heel. */
export const jetBoots = (dir: RedesignView): TailoredLayers => {
  const legs = trousersOf(dir, ICE),
    middles = dir === "left" ? [88, 112] : [83, 117];
  const boot = (name: "legL" | "legR", x: number) => ({
    over: (k: Kit) =>
      legs[name]!.over!(k) +
      line(`M${x - 12.4} 161Q${x} 164.6 ${x + 12.4} 161`, INK, 6.6) +
      line(`M${x - 12} 161Q${x} 164.6 ${x + 12} 161`, SPACE.base, 4.2) +
      line(`M${x - 12} 160.4Q${x} 164 ${x + 12} 160.4`, COMET, 1.3) +
      (dir === "up" ? lit(dot(x, 168, 2.6, 2, GOLD.mid), COMET) : ""),
  });
  return {
    legL: boot("legL", middles[0]),
    legR: boot("legR", middles[1]),
  };
};
