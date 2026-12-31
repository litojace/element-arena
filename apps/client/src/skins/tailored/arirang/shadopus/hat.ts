import { flat, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { stitches } from "../../folds";
import type { Kit } from "../../types";
import { gat, gatShade, type GatFit } from "../props/gat";
import { HEAD, INK, RUST } from "./cloth";

/** The same hat a gentleman wears, years later: faded brown, its brim frayed. */
const FADED = { lit: "#a89b86", base: "#4d4438", deep: "#1f1a14", head: HEAD };
const HAT: Record<RedesignView, GatFit> = {
  down: { at: [100, 53], across: 52, tilt: 10, crown: 28, tall: 27, lean: -3 },
  left: { at: [102, 53], across: 50, tilt: 7.4, crown: 28, tall: 27, lean: 4 },
  up: { at: [100, 54], across: 52, tilt: 11, crown: 28, tall: 28, lean: 3 },
};
/** Where the weave has gone at the edge, by its angle round the brim. */
const GONE: Record<RedesignView, readonly number[]> = {
  down: [28, 152],
  left: [38, 160],
  up: [24, 140],
};
const n = (v: number) => v.toFixed(1);
const fraying = (fit: GatFit, dir: RedesignView) => {
  const {
    at: [x, y],
    across,
    tilt,
  } = fit;
  const spot = (turn: number, reach: number) => {
    const a = (turn * Math.PI) / 180;
    return `${n(x + Math.cos(a) * across * reach)} ${n(y + Math.sin(a) * tilt * reach)}`;
  };
  return GONE[dir]
    .map((turn) => {
      const hole = `M${spot(turn - 11, 1.04)}L${spot(turn - 6, 0.8)}L${spot(turn - 1, 0.9)}L${spot(turn + 4, 0.76)}L${spot(turn + 10, 1.04)}Z`;
      const hairs = [-9, -4, 1, 6]
        .map(
          (by, i) =>
            `M${spot(turn + by, 0.84)}L${spot(turn + by + (i % 2 ? 2 : -2), 1.07)}`,
        )
        .join("");
      return (
        flat(hole, HEAD) +
        flat(hole, INK, 0.28) +
        line(hairs, INK, 2) +
        line(hairs, FADED.lit, 0.9)
      );
    })
    .join("");
};
/** A patch on the crown, sewn with whatever thread there was. */
const mended = ({ at: [x, y] }: GatFit) =>
  flat(
    `M${x + 3} ${y - 17}L${x + 12} ${y - 18}L${x + 13} ${y - 9}L${x + 4} ${y - 8}Z`,
    RUST.base,
  ) +
  stitches(
    `M${x + 4.4} ${y - 15.8}L${x + 10.8} ${y - 16.6}L${x + 11.6} ${y - 10.2}L${x + 5.2} ${y - 9.4}Z`,
    "#fff4dc",
    0.9,
    1.7,
  );
export const hat = (dir: RedesignView) => (k: Kit) => {
  const fit = HAT[dir],
    { at, lean = 0 } = fit;
  return (
    (dir === "up" ? "" : gatShade(fit, INK)) +
    `<g transform="rotate(${lean} ${at.join(" ")})">${gat(k, { ...fit, lean: 0 }, FADED)}${mended(fit)}${fraying(fit, dir)}</g>`
  );
};
