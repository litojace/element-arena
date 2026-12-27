import { dot, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate } from "../../armor/steel";
import { sewn } from "../../drape";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { robotBody } from "../props/body";
import { CHROME, INK } from "../props/paint";
import { LEATHER, LILAC, PEARL } from "./cloth";

/** A round window in its chest, a small ringed planet far off in it. */
const WINDOW =
  dot(0, 0, 13.4, 13.4, INK) +
  dot(0, 0, 11.8, 11.8, CHROME.base) +
  dot(0, 0, 9, 9, INK) +
  dot(0, 0, 8, 8, "#3a3478") +
  dot(-4.4, -4, 0.9, 0.9, "#ffffff") +
  dot(4.6, 3.8, 0.8, 0.8, "#ffffff") +
  dot(0.4, 0, 3.6, 3.6, "#ffd58a") +
  line("M-5.4 2.2Q0 1.6 6 -2.2", "#fff0fa", 1.5);
/** Its suitcase, strapped on behind. */
const suitcase = (k: Kit) =>
  line("M-6 -14V-19H6V-14", INK, 5.6) +
  line("M-6 -14V-19H6V-14", LEATHER.light, 2.8) +
  plate(k, "case", "M-20 -13Q0 -15.4 20 -13V11Q0 14.6 -20 11Z", LEATHER, {
    span: [-20, -12, 20, 12],
    rim: 1.4,
    inner:
      line("M-11 -18V18M11 -18V18", INK, 6.4) +
      line("M-11 -18V18M11 -18V18", PEARL.base, 4) +
      line("M-22 -3Q0 -.6 22 -3", INK, 1.6),
  }) +
  path(
    "M-14 -5.4H-8V1H-14ZM8 -5.4H14V1H8Z",
    CHROME.base,
    ' stroke-width="1.5"',
  );
export const travellerBody = (k: Kit, dir: RedesignView) =>
  (dir === "left"
    ? group(suitcase(k), "translate(131 131) rotate(4) scale(.5 .92)")
    : "") +
  robotBody(k, dir, {
    paint: LILAC,
    hips: PEARL,
    worked: (_, on) =>
      dir === "up" ? "" : sewn(WINDOW, on.spot(frontOf(dir), 134)),
  }) +
  (dir === "up" ? group(suitcase(k), "translate(100 134)") : "");
