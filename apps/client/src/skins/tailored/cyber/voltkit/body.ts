import { flat, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { rivets, steelFill } from "../../armor/steel";
import { sewn, type Drape } from "../../drape";
import { flapOverTail } from "../../over-tail/flap";
import { frontOf } from "../../stars-stripes/props/open-vest";
import type { Kit } from "../../types";
import { CRATE, robotBody } from "../props/body";
import { CHROME, INK } from "../props/paint";
import { CREAM, GOLD } from "./cloth";

/** The hatch the mail goes in by, a letter half posted. */
const LETTERBOX =
  path("M-15 -13Q0 -15 15 -13V11Q0 14 -15 11Z", CREAM.base) +
  line("M-12 -10.6Q0 -12.4 12 -10.6", "#ffffff", 1.4, 0.9) +
  path("M-10.6 0H10.6V6H-10.6Z", INK) +
  path("M-8 -8.4H8V3.4H-8Z", "#ffffff", ' stroke-width="1.6"') +
  line("M-7.4 -7.8L0 -1.6L7.4 -7.8", CHROME.deep, 1.5) +
  path(
    "M-11.6 3Q0 1.8 11.6 3V7.6Q0 9.4 -11.6 7.6Z",
    CHROME.base,
    ' stroke-width="1.7"',
  ) +
  line("M-9.6 4.6Q0 3.6 9.6 4.6", CHROME.edge, 1.1);
/** Its back opens like a van's: two doors and their handles. */
const doors = (on: Drape) =>
  sewn(
    path(
      "M-17 -15Q0 -17 17 -15V13Q0 16 -17 13Z",
      CREAM.base,
      ' stroke-width="1.9"',
    ) +
      flat("M0 -17L17 -15V13L0 16Z", CREAM.deep, 0.16) +
      line("M0 -16V14.6", INK, 1.8) +
      line("M-14.6 -12.6Q-8 -13.8 -3 -14", "#ffffff", 1.4, 0.9) +
      line("M-4 -3V4M4 -3V4", INK, 3.8) +
      line("M-4 -3V4M4 -3V4", CHROME.base, 1.8),
    on.spot(0, 134),
  );
/** The mudguard over its tail's joint: gold tin on two chrome hinges. */
export const MUDGUARD = flapOverTail({
  top: 151,
  foot: 166,
  wide: [17.6, 18.6],
  cut: "round",
  fill: (k) => steelFill(k, "guard", GOLD, [84, 152, 116, 168]),
  worn: (k, on, edge) =>
    line(edge, GOLD.deep, 5, 0.7) +
    line(edge, GOLD.edge, 2.4, 0.9) +
    flat(on.band(159, 164), INK) +
    k.cut(
      Array.from(
        { length: 7 },
        (_, i) => `M${79 + i * 8} 158L${73 + i * 8} 170`,
      )
        .map((d) => line(d, CREAM.base, 3.4))
        .join(""),
      on.band(159, 164),
    ),
  hungBy: () =>
    [89, 111]
      .map(
        (x) =>
          line(`M${x} 151V156.4`, INK, 7) +
          line(`M${x} 151V156.4`, CHROME.base, 4.4) +
          line(`M${x - 1} 151V156`, CHROME.edge, 1.2),
      )
      .join(""),
});
export const courierBody = (k: Kit, dir: RedesignView) =>
  robotBody(k, dir, {
    paint: GOLD,
    hips: CREAM,
    cut: CRATE,
    worked: (_, on) =>
      dir === "up"
        ? doors(on)
        : sewn(group(LETTERBOX, "scale(1.04)"), on.spot(frontOf(dir), 135)) +
          rivets(
            GOLD,
            [-0.74, 0.74].map((u) => {
              const { x, y } = on.spot(u, 146);
              return [x, y] as const;
            }),
            1.4,
          ),
  });
