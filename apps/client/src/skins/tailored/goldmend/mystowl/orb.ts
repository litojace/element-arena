import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { beads, goldRod, goldwork } from "../../vestment/porcelain";
import { constellation } from "../../vestment/stars";
import { INK, WARE } from "./ware";

/**
 * What it carries: the Seeing Orb, a night sky in a ball of glass, turning
 * in the gold rings of an armillary. One ring at Stage I, one more at each
 * stage; the far half of each passes behind the ball.
 */
const R = 13.4;
const arc = (rx: number, ry: number, near: boolean) =>
  `M${-rx} 0A${rx} ${ry} 0 0 ${near ? 0 : 1} ${rx} 0`;
const RINGS = [
  { rx: 18.4, ry: 5, turn: -16 },
  { rx: 18, ry: 4, turn: 74 },
  { rx: 22.4, ry: 5, turn: 24 },
] as const;
const PLACE = { down: [100, 152], left: [66, 151] } as const;
const SIZE = [0.94, 1, 1.08] as const;
export const seeingOrb = (k: Kit, { dir, stage }: TailorView) => {
  if (dir === "up") return "";
  const [x, y] = PLACE[dir],
    worn = RINGS.slice(0, stage);
  const half = (near: boolean) =>
    worn
      .map(({ rx, ry, turn }) =>
        group(goldRod(arc(rx, ry, near), INK, 2.4), `rotate(${turn})`),
      )
      .join("");
  const ball =
    livingLight(dot(0, 0, R + 5, R + 5, WARE.light, 0.3), WARE.light) +
    k.form(
      `M0 ${-R}A${R} ${R} 0 1 1 0 ${R}A${R} ${R} 0 1 1 0 ${-R}Z`,
      k.radial(
        "orb",
        [-2, -4, R * 1.5],
        [
          [0, "#ff9be8"],
          [0.35, "#8f58dc"],
          [0.75, "#33207e"],
          [1, "#150c40"],
        ],
      ),
      flat("M-12 4Q-4 -2 2 3Q7 7 13 1V13H-12Z", "#7fe9ff", 0.35) +
        constellation([
          [-5, 3, 2],
          [0, -2, 2.8],
          [5, 1, 1.8],
          [4, 6, 1.6],
        ]) +
        line("M-7.4 -3.4Q-6 -7.6 -1.6 -8.6", "#ffffff", 2.4, 0.95) +
        dot(6, 7, 1.2, 1.2, "#ffffff", 0.7),
    );
  return group(
    half(false) +
      ball +
      half(true) +
      goldwork(
        k,
        "seat",
        "M-6 12.4Q0 15.4 6 12.4L8 17.6Q0 20.4 -8 17.6Z",
        [-6, 10, 6, 17],
      ) +
      (stage < 2
        ? ""
        : beads(
            [
              [-17.7, 5.1],
              [-5, -17.3],
            ],
            1.9,
          )),
    `translate(${x} ${y}) scale(${SIZE[stage - 1]})`,
  );
};
