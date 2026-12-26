import { dot, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn, type Drape } from "../../drape";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { CRATE, robotBody } from "../props/body";
import { CHROME, INK } from "../props/paint";
import { PEARL, PERIWINKLE } from "./cloth";

/** Its level: a drop of air in green water, still in the middle. */
const LEVEL =
  path(
    "M-13 -5.4H13Q16 -5.4 16 0Q16 5.4 13 5.4H-13Q-16 5.4 -16 0Q-16 -5.4 -13 -5.4Z",
    CHROME.base,
    ' stroke-width="1.9"',
  ) +
  path(
    "M-10 -2.8H10Q12.4 -2.8 12.4 0Q12.4 2.8 10 2.8H-10Q-12.4 2.8 -12.4 0Q-12.4 -2.8 -10 -2.8Z",
    "#b6e86a",
    ' stroke-width="1.4"',
  ) +
  dot(0, -0.4, 3.2, 1.8, "#f7ffe2") +
  line("M-4.8 -2.6V2.6M4.8 -2.6V2.6", INK, 1.1);
/** Round knobs for its sights. */
const knob = (x: number) =>
  dot(x, 11.6, 3.6, 3.6, INK) +
  dot(x, 11.6, 2.4, 2.4, CHROME.base) +
  line(`M${x} 10V12`, INK, 1.1);
/** A rolled map in a tube, strapped across its back. */
const mapTube = (on: Drape) =>
  sewn(
    `<g transform="rotate(-24)">${
      path("M-21 -5H21V7H-21Z", PEARL.base, ' stroke-width="1.9"') +
      line("M-19 -2.6H19", "#ffffff", 1.8, 0.95) +
      line("M-19 5H19", PEARL.deep, 1.6, 0.6) +
      path(
        "M-24 -6.6H-17V8.6H-24ZM17 -6.6H24V8.6H17Z",
        CHROME.base,
        ' stroke-width="1.8"',
      ) +
      line("M-7 -5V7M7 -5V7", INK, 5.4) +
      line("M-7 -5V7M7 -5V7", PERIWINKLE.deep, 3)
    }</g>`,
    on.spot(0, 133),
  );
export const surveyorBody = (k: Kit, dir: RedesignView) =>
  robotBody(k, dir, {
    paint: PERIWINKLE,
    hips: PEARL,
    cut: CRATE,
    worked: (_, on) =>
      dir === "up"
        ? mapTube(on)
        : sewn(LEVEL + knob(-6) + knob(6), on.spot(frontOf(dir), 131)),
  });
