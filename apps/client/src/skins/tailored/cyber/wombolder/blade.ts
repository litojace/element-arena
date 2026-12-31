import { flat, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate } from "../../armor/steel";
import { slungProp } from "../../../modern-designs";
import type { Kit } from "../../types";
import { CHROME, INK } from "../props/paint";
import { CLAY, CREAM, STEEL } from "./cloth";

/** Its blade from the front: broad, hollow, a bright edge along the foot. */
const front = (k: Kit) =>
  plate(
    k,
    "blade",
    "M-33 -15Q0 -10.6 33 -15Q36 -2 34.6 13.4Q0 19.6 -34.6 13.4Q-36 -2 -33 -15Z",
    STEEL,
    {
      span: [-30, -14, 30, 16],
      rim: 1.4,
      inner:
        flat("M-40 -7Q0 -2 40 -7V-20H-40Z", CREAM.base) +
        [-32, -20, -8, 4, 16, 28]
          .map((x) => flat(`M${x} -20h6l-5 18h-6Z`, INK))
          .join("") +
        flat("M-40 -7Q0 -2 40 -7V1Q0 6 -40 1Z", STEEL.light) +
        line("M-40 -7Q0 -2 40 -7", INK, 1.8) +
        line("M-30 1Q0 6 30 1", STEEL.deep, 2, 0.7) +
        line("M-40 10.4Q0 17 40 10.4", INK, 8.6) +
        line("M-40 11.4Q0 18 40 11.4", CHROME.base, 6.4) +
        line("M-40 9.4Q0 16 40 9.4", "#ffffff", 1.3),
    },
  );
/** From the side: hollow like a hand held out, on the arm that lifts it. */
const profile = (k: Kit) =>
  line("M24 6L4 3", INK, 8.4) +
  line("M24 6L4 3", CLAY.base, 5.4) +
  plate(
    k,
    "blade",
    "M-5 -17Q3 -17.6 5 -15Q-1 -1 7 15.6Q1 19 -8 17.6Q-13 -2 -5 -17Z",
    STEEL,
    {
      span: [-9, -14, 7, 16],
      rim: 1,
      inner:
        line("M-12 12.6Q0 16 12 12.6", INK, 7.4) +
        line("M-12 13.4Q0 17 12 13.4", CHROME.base, 5),
    },
  );
export const blade = (k: Kit, dir: RedesignView) =>
  dir === "up"
    ? ""
    : slungProp(
        "blade",
        dir === "left"
          ? group(profile(k), "translate(70 140)")
          : group(front(k), "translate(100 142) scale(1.06 1.16)"),
      );
/** The engine behind: a grille, and a short pipe with a lid. */
const engine = (k: Kit) =>
  line("M13 -14V-25", INK, 9) +
  line("M13 -14V-25", CHROME.base, 5.8) +
  path(
    "M8 -25Q13 -30.6 19.6 -29.4L18.6 -25Z",
    CHROME.base,
    ' stroke-width="1.8"',
  ) +
  plate(k, "engine", "M-25 -13Q0 -18.6 25 -13L27 13Q0 20 -27 13Z", CLAY, {
    span: [-24, -14, 24, 14],
    rim: 1.4,
    inner:
      path(
        "M-16 -8.6Q0 -11.6 16 -8.6V8.6Q0 12.6 -16 8.6Z",
        "#3a3340",
        ' stroke-width="1.8"',
      ) +
      line(
        "M-10 -8V8.6M-5 -8.6V9.4M0 -9V9.8M5 -8.6V9.4M10 -8V8.6",
        STEEL.base,
        2,
      ),
  });
export const engineBehind = (k: Kit, dir: RedesignView) =>
  dir === "up"
    ? group(engine(k), "translate(100 137)")
    : dir === "left"
      ? group(engine(k), "translate(137 136) rotate(4) scale(.62 1)")
      : "";
