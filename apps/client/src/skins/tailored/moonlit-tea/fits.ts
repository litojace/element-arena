import type { Kimono } from "../wa-no-kokoro/kimono";
import { drape } from "../drape";

/** How a robe is cut for a body: its outline, the body under it, where the obi goes. */
export interface Fit extends Pick<Kimono, "cut" | "on" | "waist" | "foot"> {
  obi: readonly [from: number, to: number];
}
/** To the ankles, as most of the plush bodies wear it. */
export const ANKLE: Fit = {
  cut: {
    front:
      "M84 106Q77 111 74.4 119.6Q71.4 133 71.4 148L68 167Q84 172 100 172Q116 172 132 167L128.6 148Q128.6 133 125.6 119.6Q123 111 116 106Z",
    side: "M87 106Q80.4 111 77.6 119.6Q74 133 74 148L70.4 167Q86 172 101.4 172Q117 172 132.4 167L128.6 148Q128.4 133 122.6 119.6Q120 111 113 106Z",
  },
  on: {
    front: drape([
      [108, 80, 120, 5],
      [119.6, 74.4, 125.6, 6],
      [148, 71.4, 128.6, 6],
      [167, 68, 132, 5],
    ]),
    side: drape([
      [108, 84, 116, 5],
      [119.6, 77.6, 122.6, 6],
      [148, 74, 128.6, 6],
      [167, 70.4, 132.4, 5],
    ]),
  },
  waist: 144,
  foot: 168,
  obi: [133, 143.6],
};
