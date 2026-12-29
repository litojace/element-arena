import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn } from "../../drape";
import { steelFill } from "../../armor/steel";
import { flapOverTail } from "../../over-tail/flap";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { CRATE, robotBody } from "../props/body";
import { CHROME, INK } from "../props/paint";
import { ARC, LEATHER, STEEL, YELLOW } from "./cloth";

/** A wall socket with a surprised face: two eyes and a mouth. */
const SOCKET =
  path(
    "M-9 -10H9Q12 -10 12 -7V7Q12 10 9 10H-9Q-12 10 -12 7V-7Q-12 -10 -9 -10Z",
    "#ffffff",
    ' stroke-width="1.9"',
  ) +
  line("M-4 -4.6V0M4 -4.6V0", INK, 2.7) +
  dot(0, 5, 2.3, 2, INK) +
  line("M-9 9H9", CHROME.base, 1.2);
/** A fuse board on its back: a row of switches, one of them down. */
const BOARD =
  path(
    "M-15 -12Q0 -14 15 -12V12Q0 15 -15 12Z",
    STEEL.light,
    ' stroke-width="1.9"',
  ) +
  [-9, -3, 3, 9]
    .map(
      (x, i) =>
        path(
          `M${x - 2.2} -7H${x + 2.2}V6H${x - 2.2}Z`,
          "#26304a",
          ' stroke-width="1"',
        ) +
        path(
          `M${x - 1.7} ${i === 2 ? 0 : -6}H${x + 1.7}V${i === 2 ? 5 : -1}H${x - 1.7}Z`,
          YELLOW.base,
          ' stroke-width="1"',
        ),
    )
    .join("");
const BELT: Record<RedesignView, string> = {
  down: "M69.4 153.4Q100 162 130.6 153.4",
  left: "M72 153.4Q101 162 129.6 153.4",
  up: "M69.4 153.4Q100 162 130.6 153.4",
};
/** A pouch with something out of it. */
const pouch = (tool: string) =>
  tool +
  path(
    "M-7.4 -4Q0 -5.4 7.4 -4V7Q0 10 -7.4 7Z",
    LEATHER.base,
    ' stroke-width="1.9"',
  ) +
  line("M-7 -.6Q0 1 7 -.6", LEATHER.deep, 1.5) +
  line("M-5.6 -2.6Q0 -3.6 5 -2.8", LEATHER.edge, 1.1, 0.8);
const DRIVER =
  line("M0 -3V-9", INK, 6.4) +
  line("M0 -3V-9", "#e2574a", 4) +
  line("M-1 -4V-9", "#ffc3b4", 1);
const TAPE =
  dot(0, -4, 5, 5, INK) +
  dot(0, -4, 3.6, 3.6, YELLOW.base) +
  dot(0, -4, 1.7, 1.7, INK);
const belt = (dir: RedesignView) =>
  line(BELT[dir], INK, 7.4) +
  line(BELT[dir], LEATHER.base, 5) +
  line(BELT[dir], LEATHER.light, 1.1, 0.7) +
  (dir === "up"
    ? ""
    : dir === "left"
      ? group(pouch(DRIVER), "translate(82 158)")
      : group(pouch(DRIVER), "translate(82 158)") +
        group(pouch(TAPE), "translate(118 158)") +
        path("M95 153.8H105V162H95Z", CHROME.base, ' stroke-width="1.8"'));
const rivet = ({ x, y }: { x: number; y: number }) =>
  dot(x, y, 1.9, 1.9, INK) + dot(x, y, 1.1, 1.1, CHROME.base);
/** The plate over its tail's joint: high voltage, says the bolt on it. */
export const TAIL_PLATE = flapOverTail({
  top: 148.6,
  foot: 166,
  wide: [18, 18.6],
  fill: (k) => steelFill(k, "tailplate", YELLOW, [84, 148, 116, 168]),
  worn: (_, on, edge) =>
    line(edge, YELLOW.deep, 5, 0.8) +
    line(edge, YELLOW.edge, 2.4, 0.9) +
    sewn(
      path("M2.4 -5L-4 .8H-.4L-2.4 5L4 -1H.6Z", INK, ' stroke-width="1.2"') +
        flat("M1.4 -3.4L-2 .2H.2L-1.2 3.4L2.2 -.4H0Z", ARC),
      on.spot(0, 159),
      1.3,
    ) +
    rivet(on.spot(-0.7, 162.6)) +
    rivet(on.spot(0.7, 162.6)),
  hungBy: (_, on) => rivet(on.spot(-0.72, 152.8)) + rivet(on.spot(0.72, 152.8)),
});
export const electricianBody = (k: Kit, dir: RedesignView) =>
  robotBody(k, dir, {
    paint: STEEL,
    cut: CRATE,
    worked: (_, on) =>
      dir === "up"
        ? sewn(BOARD, on.spot(0, 133))
        : sewn(SOCKET, on.spot(frontOf(dir), 132)),
  }) + belt(dir);
