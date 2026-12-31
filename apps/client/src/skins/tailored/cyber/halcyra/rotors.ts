import {
  dot,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { slungProp } from "../../../modern-designs";
import { CHROME, INK } from "../props/paint";
import { CLOUD, COBALT } from "./cloth";

/** One rotor in its guard, seen from a little above: it stands still. */
const rotor = (lean: number) =>
  group(
    path("M-4.4 1H4.4L3.4 9H-3.4Z", COBALT.base, ' stroke-width="1.9"') +
      `<ellipse cx="0" cy="0" rx="14.6" ry="5.4" fill="${CLOUD.base}" fill-opacity=".5" stroke="${INK}" stroke-width="5"/>` +
      `<ellipse cx="0" cy="0" rx="14.6" ry="5.4" fill="none" stroke="${CHROME.base}" stroke-width="2.2"/>` +
      path(
        "M0 -1.6Q-7 -4.6 -12 -1.6Q-7 1 0 1.4Q7 4 12 1.4Q7 -1.6 0 -1.6Z",
        CLOUD.base,
        ' stroke-width="1.5"',
      ) +
      dot(0, -0.4, 2.8, 2.2, INK) +
      dot(0, -0.8, 1.6, 1.2, CHROME.base),
    `rotate(${lean})`,
  );
/** Where the four sit, and where the frame that carries them is fixed. */
const FRAME: Record<RedesignView, { hub: Pt; at: readonly Pt[] }> = {
  down: {
    hub: [100, 132],
    at: [
      [41, 112],
      [159, 112],
    ],
  },
  left: {
    hub: [124, 131],
    at: [
      [153, 104],
      [160, 134],
    ],
  },
  up: {
    hub: [100, 132],
    at: [
      [41, 112],
      [159, 112],
      [70, 151],
      [130, 151],
    ],
  },
};
export const rotors = (dir: RedesignView) => {
  const { hub, at } = FRAME[dir],
    arms = at
      .map(([x, y]) => `M${hub.join(" ")}Q${x} ${hub[1] + 2} ${x} ${y + 8}`)
      .join("");
  return slungProp(
    "rotors",
    line(arms, INK, 7.4) +
      line(arms, CHROME.deep, 4.6) +
      line(arms, CHROME.light, 1.4, 0.9) +
      at
        .map(([x, y]) => group(rotor(x < 100 ? -6 : 6), `translate(${x} ${y})`))
        .join("") +
      (dir === "up"
        ? path(
            "M-12 -10Q0 -12 12 -10V9Q0 12 -12 9Z",
            CLOUD.base,
            ' stroke-width="2" transform="translate(100 131)"',
          ) + line("M94 126H106M94 131H106M94 136H106", COBALT.deep, 1.8)
        : ""),
  );
};
