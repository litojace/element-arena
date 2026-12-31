import {
  dot,
  group,
  line,
  mirrored,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate } from "../../armor/steel";
import { sewn, type Drape } from "../../drape";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { softLight } from "../../neon-campus/props/soft-light";
import { CRATE, robotBody } from "../props/body";
import { CHROME, INK } from "../props/paint";
import { ICE, PINK, SNOW } from "./cloth";

/** How cold it is inside: a drop of pink low in a glass tube. */
const thermometer = (k: Kit) =>
  softLight(k, [0, 4, 13], PINK) +
  line("M0 -9V6", INK, 7) +
  dot(0, 7, 5.4, 5.4, INK) +
  line("M0 -9V6", "#ffffff", 4) +
  dot(0, 7, 3.8, 3.8, PINK) +
  line("M0 0V6", PINK, 2.2) +
  dot(-1.2, 5.8, 1.1, 1.1, "#ffffff");
/** Its door: a long handle, hinges, frost along the foot. */
const door = (k: Kit) =>
  path("M-20 -17Q0 -19.6 20 -17V15Q0 18.6 -20 15Z", SNOW.base) +
  line("M-17 -14.4Q0 -16.6 16.6 -14.4", "#ffffff", 1.6, 0.95) +
  path(
    "M-20 9Q-15 4.6 -11.6 9.6Q-7 5.6 -3.4 11Q1 7 5 11.4Q10 6.6 13.6 10.6Q17 7 20 9.6V15Q0 18.6 -20 15Z",
    "#d5f0ff",
    ' stroke-width="1.2"',
  ) +
  line("M12.6 -9V4", INK, 6.4) +
  line("M12.6 -9V4", CHROME.base, 3.8) +
  line("M11.8 -8.4V2", "#ffffff", 1.1) +
  path(
    "M-21.6 -11H-16V-5H-21.6ZM-21.6 1H-16V7H-21.6Z",
    CHROME.base,
    ' stroke-width="1.6"',
  ) +
  group(thermometer(k), "translate(-4 -4)");
/** The cooling pipe behind, laid to and fro. */
const COIL =
  "M-15 -13H11Q16 -13 16 -8.6Q16 -4.4 11 -4.4H-11Q-16 -4.4 -16 0Q-16 4.4 -11 4.4H11Q16 4.4 16 8.8Q16 13 11 13H-15";
const pipes = (on: Drape) =>
  sewn(
    path("M-21 -19Q0 -21.6 21 -19V18Q0 21.6 -21 18Z", SNOW.base) +
      line(COIL, INK, 5.6) +
      line(COIL, CHROME.base, 3.2) +
      line(COIL, "#ffffff", 0.9),
    on.spot(0, 132),
  );
export const freezer = (k: Kit, dir: RedesignView) =>
  robotBody(k, dir, {
    paint: ICE,
    hips: SNOW,
    cut: CRATE,
    worked: (kit, on) =>
      dir === "up"
        ? pipes(on)
        : sewn(door(kit), on.spot(frontOf(dir) * 0.9, 132)),
  });
/** A round shoulder of tin over the root of a fin, on the viewer's right. */
const SHOULDER =
  "M112 110Q124 105 131.4 109Q138 114 139.4 126Q140 139 131 148.6Q124.6 147 121 138.6Q115 124 112 110Z";
export const shoulder = (k: Kit) =>
  plate(k, "shoulder", SHOULDER, ICE, {
    span: [118, 108, 140, 146],
    rim: 0,
    inner:
      line("M131.4 109Q138 114 139.4 126Q140 139 131 148.6", INK, 9) +
      line("M131.4 109Q138 114 139.4 126Q140 139 131 148.6", CHROME.base, 6.4) +
      line("M131.4 109Q138 114 139.4 126Q140 139 131 148.6", "#ffffff", 1.2),
  });
export const otherShoulder = (k: Kit) => mirrored(shoulder(k));
