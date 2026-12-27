import type { CharacterId } from "@arena/shared";
import { dot, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Fabric } from "../../fabric";
import { capBill } from "../../stars-stripes/props/cap-bill";
import {
  capPlaces,
  closeCap,
  type CloseCap,
} from "../../stars-stripes/props/close-cap";
import type { Kit } from "../../types";

/** A cap that is a rubber duck's head: two round eyes, a broad bill, a tuft. */
export interface DuckCap {
  head: CharacterId;
  cloth: Fabric;
  bill: Fabric;
  ink: string;
}
export const duckCap = (
  k: Kit,
  dir: RedesignView,
  { head, cloth, bill, ink }: DuckCap,
) => {
  const cap: CloseCap = {
    head,
    cloth,
    brow: 63,
    nape: 71,
    top: 38,
    past: 2.4,
    full: 0.62,
  };
  const on = capPlaces(dir, cap),
    x = on.middle,
    top = cap.top;
  const eye = ([ex, ey]: readonly [number, number], wide = 1) =>
    dot(ex, ey, 3.6 * wide, 4.3, ink) +
    dot(ex - 1.1 * wide, ey - 1.5, 1.2 * wide, 1.3, "#ffffff");
  const at = (u: number, v: number) => {
    const p = on.round.spot(u, v);
    return [p.x, p.y] as const;
  };
  const eyes = {
    down: () => eye(at(-0.32, 52)) + eye(at(0.32, 52)),
    left: () => eye(at(-0.52, 52), 0.85),
    up: () => "",
  }[dir]();
  // Three soft feathers at the top, one behind the other.
  const tuft =
    path(
      `M${x - 4} ${top + 2}Q${x - 9} ${top - 7} ${x - 1} ${top - 8.6}Q${x + 6} ${top - 11} ${x + 8} ${top - 6}Q${x + 3} ${top - 6} ${x + 5} ${top + 2}Z`,
      cloth.base,
      ' stroke-width="1.9"',
    ) +
    line(
      `M${x - 2.6} ${top - 1}Q${x - 4} ${top - 5} ${x + 1} ${top - 6.4}`,
      cloth.light,
      1.5,
      0.9,
    );
  return (
    tuft +
    closeCap(k, dir, cap) +
    eyes +
    capBill(k, dir, on, { cloth: bill, long: 17 })
  );
};
