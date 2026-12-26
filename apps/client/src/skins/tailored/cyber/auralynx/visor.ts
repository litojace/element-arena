import { line, path, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate } from "../../armor/steel";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";
import type { Kit } from "../../types";
import { earPod } from "../props/helmet";
import { CHROME, INK } from "../props/paint";
import { PEARL, PERIWINKLE } from "./cloth";

const BAND: TiltedRing = {
  head: "auralynx",
  brow: 68,
  nape: 82,
  tall: 9,
  thick: 1.6,
};
const run = (points: readonly Pt[]) => smooth(points, false);
/** The tinted glass, turned up off its eyes. */
const GLASS = {
  down: "M63 66Q62 52 74 47Q100 38.6 126 47Q138 52 137 66Q119 56.6 100 56.6Q81 56.6 63 66Z",
  left: "M58 64Q58 50 72 45Q88 41 102 47L105 68Q82 53 58 64Z",
} as const;
const SHINE = {
  down: "M70 57.4Q75 51.4 86 48.6M92 47.6L97 47.2",
  left: "M63.6 56.6Q68 50.4 77 48.4M82 47.8L87 48",
} as const;
export const visor = (k: Kit, dir: RedesignView) => {
  const at = ringEdges(BAND, dir),
    shape = `${run(at(0))}${run([...at(1)].reverse()).replace("M", "L")}Z`;
  const band = plate(k, "band", shape, PERIWINKLE, {
    span: [60, 60, 140, 78],
    rim: 1.3,
    inner: line(run(at(0.55)), CHROME.base, 1.8),
  });
  const pods =
    dir === "left"
      ? earPod([111, 74], PEARL, 1)
      : earPod([60, 74], PEARL, 0.6) + earPod([140, 74], PEARL, 0.6);
  if (dir === "up") return band + pods;
  return (
    path(
      GLASS[dir],
      k.linear(
        "glass",
        [62, 44, 136, 66],
        [
          [0, "#f0ffff"],
          [0.4, "#8ef0ff"],
          [0.75, "#8f9bff"],
          [1, "#f0a4ea"],
        ],
      ),
    ) +
    line(SHINE[dir], "#ffffff", 2.6, 0.95) +
    band +
    // The sight in the middle of its brow: a round lens in a chrome ring.
    (dir === "down"
      ? `<g transform="translate(100 62)">${LENS}</g>`
      : `<g transform="translate(66 62) scale(.6 1)">${LENS}</g>`) +
    pods
  );
};
const LENS =
  `<circle r="7" fill="${CHROME.base}" stroke-width="2"/>` +
  `<circle r="4.2" fill="#27305c" stroke="${INK}" stroke-width="1.2"/>` +
  `<circle cx="-1.3" cy="-1.5" r="1.4" fill="#ffffff" stroke="none"/>`;
