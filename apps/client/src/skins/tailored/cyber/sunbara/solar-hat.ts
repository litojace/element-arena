import { edgeOn, roundShape } from "../../props/edge-on";
import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate } from "../../armor/steel";
import type { Kit } from "../../types";
import { softLight } from "../../neon-campus/props/soft-light";
import { CHROME, INK } from "../props/paint";
import { CELL, CORE, CREAM, TAN } from "./cloth";

const WIDE = 50,
  DEEP = 12.6;
const around = (share: number, turn: number) => {
  const a = (turn * Math.PI) / 180;
  return `${(Math.cos(a) * WIDE * share).toFixed(1)} ${(Math.sin(a) * DEEP * share).toFixed(1)}`;
};
const ring = (share: number) =>
  `M${around(share, 180)}A${WIDE * share} ${DEEP * share} 0 1 1 ${around(share, 0)}A${WIDE * share} ${DEEP * share} 0 1 1 ${around(share, 180)}Z`;
/** The brim: a wheel of solar cells in a cream frame, lying nearly flat. */
const brim = (k: Kit) => {
  const spokes = Array.from({ length: 14 }, (_, i) => (i * 360) / 14)
    .map((a) => `M0 0L${around(0.92, a)}`)
    .join("");
  return (
    line(ring(1), INK, 7) +
    flat(ring(1), CREAM.deep) +
    `<g transform="translate(0 -2.4)">${
      line(ring(0.98), CREAM.base, 5) +
      flat(
        ring(0.94),
        k.linear(
          "cells",
          [-46, -8, 46, 8],
          [
            [0, "#7fb4ee"],
            [0.4, CELL],
            [1, "#1d3470"],
          ],
        ),
      ) +
      line(spokes + ring(0.72), "#dbe9ff", 1.5, 0.95) +
      line(ring(0.94), INK, 1.4)
    }</g>`
  );
};
const core = (k: Kit) =>
  softLight(k, [0, 0, 14], CORE) +
  dot(0, 0, 7.2, 7.2, INK) +
  dot(0, 0, 5.6, 5.6, CHROME.base) +
  dot(0, 0, 4, 4, CORE) +
  dot(-1, -1.2, 1.5, 1.4, "#ffffff");
/** The crown in the middle, its core a small light on the band. */
const crown = (k: Kit, dir: RedesignView) =>
  plate(k, "crown", "M-24 -3Q-23 -23 0 -24Q23 -23 24 -3Q0 6 -24 -3Z", TAN, {
    span: [-22, -20, 22, 0],
    rim: 1.2,
    inner:
      line("M-28 -6.4Q0 3 28 -6.4", INK, 8) +
      line("M-28 -6.4Q0 3 28 -6.4", CHROME.base, 5.4) +
      line("M-28 -8Q0 1.4 28 -8", "#ffffff", 1.1),
  }) +
  (dir === "up"
    ? ""
    : dir === "left"
      ? edgeOn(
          { at: [-24.6, -7.4], turn: 8 },
          {
            shape: roundShape(6.4),
            wall: CHROME.deep,
            face: core(k),
            deep: 2.2,
            wide: 0.52,
          },
        )
      : group(core(k), "translate(0 -2.6)"));
const AT: Record<RedesignView, string> = {
  down: "translate(100 61)",
  left: "translate(106 58) rotate(5)",
  up: "translate(100 62)",
};
export const solarHat = (k: Kit, dir: RedesignView) =>
  `<g data-hat="worn">${group(brim(k) + crown(k, dir), AT[dir])}</g>`;
