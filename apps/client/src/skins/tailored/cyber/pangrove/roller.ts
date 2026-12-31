import { group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate } from "../../armor/steel";
import { slungProp } from "../../../modern-designs";
import type { Kit } from "../../types";
import { robotBody } from "../props/body";
import { CHROME, INK } from "../props/paint";
import { CREAM, GREEN, STEEL } from "./cloth";

/** The drum across its belly, on a fork at each end. */
const across = (k: Kit) =>
  plate(
    k,
    "drum",
    "M-25 -11Q0 -8 25 -11Q29 -10 29 0Q29 10 25 12Q0 15.6 -25 12Q-29 10 -29 0Q-29 -10 -25 -11Z",
    STEEL,
    {
      span: [0, -11, 0, 14],
      rim: 1.2,
      inner:
        line("M-30 -5Q0 -1.6 30 -5", "#ffffff", 2.6, 0.8) +
        line("M-30 6.6Q0 10.4 30 6.6", STEEL.deep, 3, 0.6) +
        line("M-20.6 -14Q-24 0 -20.6 15M20.6 -14Q24 0 20.6 15", INK, 1.8),
    },
  ) +
  path(
    "M-34 -13Q-30 -15 -27 -13V4Q-30.6 7.6 -34 4ZM34 -13Q30 -15 27 -13V4Q30.6 7.6 34 4Z",
    CREAM.base,
    ' stroke-width="1.9"',
  ) +
  `<circle cx="-30.5" cy="0" r="2" fill="${CHROME.base}" stroke="${INK}" stroke-width="1.3"/><circle cx="30.5" cy="0" r="2" fill="${CHROME.base}" stroke="${INK}" stroke-width="1.3"/>`;
/** Its round end, from the side. */
const endOn = (k: Kit) =>
  plate(k, "drum", "M-13 0A13 13 0 1 1 13 0A13 13 0 1 1 -13 0Z", STEEL, {
    span: [-9, -11, 9, 12],
    rim: 1.3,
    inner:
      `<circle r="8.4" fill="none" stroke="${INK}" stroke-width="1.8"/>` +
      line("M-5.6 -4.6Q-3 -7 1 -7", "#ffffff", 1.6),
  }) +
  line("M20 -9L0 0", INK, 8.6) +
  line("M20 -9L0 0", CREAM.base, 5.6) +
  `<circle r="3.4" fill="${CHROME.base}" stroke="${INK}" stroke-width="1.7"/>`;
export const rollerBody = (k: Kit, dir: RedesignView) =>
  robotBody(k, dir, { paint: GREEN, hips: CREAM }) +
  (dir === "up"
    ? ""
    : slungProp(
        "drum",
        dir === "left"
          ? group(endOn(k), "translate(76 144)")
          : group(across(k), "translate(100 143)"),
      ));
