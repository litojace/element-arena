import {
  flat,
  inTheAir,
  ribbon,
  edged,
  mirrored,
  smooth,
  type Pt,
} from "../../champion-redesign/kit";
import type { Fabric } from "./fabric";
import { hem, sampled } from "./folds";
import type { TailoredLayer } from "./types";

/**
 * How cloth lies over the root of a tail, seen from behind (the owner, 28 Dec:
 * no hole and no ring; the coat runs straight across, and only the tail below it
 * is seen). The garment stays whole on the body's layer. The tail's own layer
 * leaves out what the cloth covers, and draws the edge that rides on the tail,
 * with its shadow: so the edge moves with the tail, and nothing bare ever shows.
 */
export interface ClothOverTail {
  /**
   * The edge, as the back is seen: from the garment's own hem, over the tail, to
   * where the tail's upper side meets the cloth behind it.
   */
  edge: readonly Pt[];
  cloth: Fabric;
  ink: string;
  /** What the edge is turned with, as the garment's own hem is. */
  turned: Pick<Fabric, "base" | "light">;
  /** How wide that is. */
  wide?: number;
  /** Straight from point to point: the edge of a flap, not of a hem. */
  straight?: boolean;
}
/** Far enough out to hold any tail. */
const FAR = 300;

export const clothOverTail = ({
  edge,
  cloth,
  ink,
  turned,
  wide = 1.7,
  straight = false,
}: ClothOverTail): TailoredLayer => {
  const run = straight
      ? `M${edge.map((p) => p.join(" ")).join("L")}`
      : smooth(edge, false),
    [from, to] = [edge[0]!, edge.at(-1)!];
  // The layer is drawn turned round from behind: 200 - x.
  const turn = ([x, y]: Pt): Pt => [200 - x, y];
  const own = edge.map(turn),
    seen = straight
      ? `M${own.map((p) => p.join(" ")).join("L")}`
      : smooth(own, false);
  return {
    keep: `${seen}L${200 - to[0]} ${-FAR}H${FAR}V${FAR}H${-FAR}V${from[1]}Z`,
    over: (k) => {
      const covered = `${run}L${to[0]} ${to[1] - 14}L${from[0]} ${from[1] - 14}Z`;
      /** The shade it throws, thin at both ends. */
      const shade = (drop: number, thick: number) =>
        flat(
          ribbon(
            sampled(straight ? edge.slice(1) : edge, 13)
              .slice(3)
              .map(([x, y], i): [number, number, number] => [
                x - drop * 0.4,
                y + drop,
                (thick / 2) * Math.sin(((i + 0.3) / 9.6) * Math.PI),
              ]),
          ),
          ink,
          0.2,
        );
      return mirrored(
        inTheAir(shade(2.6, 6.4) + shade(1.8, 3.6)) +
          k.cut(hem(run, cloth, turned.base, turned.light, wide), covered) +
          edged(run),
      );
    },
  };
};
