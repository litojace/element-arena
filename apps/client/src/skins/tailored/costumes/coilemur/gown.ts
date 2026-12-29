import { line, type Pt } from "../../../../champion-redesign/kit";
import { drape, sewn, type Drape } from "../../drape";
import { fivePanelGown } from "../../five-panel-gown";
import { hem } from "../../folds";
import { withTailRoom } from "../../tail-room";
import type { Kit } from "../../types";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { BROWN, FIGURE, GOLD, INK, IVORY, SHADE } from "./cloth";
import { sash } from "./sash";

/**
 * The gown of a musician of the ca tài tử: an áo ngũ thân cut short, to the
 * knee, so that he can sit down and play in it, in brown silk with round
 * medallions woven in.
 */
const HEM = 158.6;

/** A round flower in its ring, in the thread of the cloth. */
const medallion = () =>
  line("M-4.6 0A4.6 4.6 0 1 1 4.6 0A4.6 4.6 0 1 1 -4.6 0Z", FIGURE, 1.1, 0.75) +
  line(
    "M0 0Q-2.4 -3 0 -3.2Q2.4 -3 0 0Q3 -2.4 3.2 0Q3 2.4 0 0Q2.4 3 0 3.2Q-2.4 3 0 0Q-3 2.4 -3.2 0Q-3 -2.4 0 0Z",
    FIGURE,
    0.9,
    0.75,
  );
/** Staggered rows, as they come off the loom: how far down, and where round. */
const ROWS: readonly (readonly [down: number, round: readonly number[]])[] = [
  [122, [-0.38, 0.3]],
  [134.4, [-0.72, 0, 0.66]],
  [152, [-0.78, -0.3, 0.2, 0.68]],
];
/** Behind, the sash rises over the one in the middle. */
const woven = (on: Drape, dir: RedesignView) =>
  ROWS.flatMap(([v, round]) =>
    round
      .filter((u) => u !== 0 || dir !== "up")
      .map((u) => sewn(medallion(), on.spot(u, v))),
  ).join("");

/** Front and back. */
const ROUND =
  "M84 106Q77 112 74 121Q70 132 69 142Q67.4 151 64.4 158.6Q82 164.4 100 164.4Q118 164.4 135.6 158.6Q132.6 151 131 142Q130 132 126 121Q123 112 116 106Z";
const whole = fivePanelGown({
  cloth: BROWN,
  under: IVORY,
  ink: INK,
  shade: SHADE,
  hem: HEM + 3,
  cut: {
    front: ROUND,
    side: "M86 106Q80 112 76.4 121.6Q72.8 132 72 142Q70.4 151 67.8 158.4Q84 164.4 101 164.4Q120 164.4 136.6 158.2Q133.2 151 131 142Q129.6 131 123 120.6Q119 112 113 106Z",
  },
  on: {
    front: drape([
      [108, 80, 120, 4],
      [121, 74, 126, 5],
      [142, 69, 131, 5.6],
      [HEM, 65, 135, 5.6],
    ]),
    side: drape([
      [108, 83, 116, 4],
      [121, 76.4, 123, 5],
      [142, 72, 131, 5.6],
      [HEM, 68.4, 136, 5.8],
    ]),
  },
  folds: {
    front: [
      {
        run: [
          [77, 146],
          [75, 153],
          [73, 163],
        ],
        width: 6,
        depth: 0.65,
      },
      {
        run: [
          [122, 133],
          [124.6, 147],
          [127, 163],
        ],
        width: 7,
        depth: 0.7,
      },
    ],
    side: [
      {
        run: [
          [114, 130],
          [117, 146],
          [121, 163],
        ],
        width: 7,
        depth: 0.7,
      },
    ],
  },
  worn: (k, on, dir) =>
    woven(on, dir) +
    hem(on.level(HEM - 0.6), BROWN, BROWN.base, FIGURE, 1.7) +
    sash(k, on, dir),
  closed: { metal: GOLD, ink: INK, shade: BROWN.deep },
  buttonsAt: [
    [100, 128],
    [87, 135.2],
    [75.4, 141],
    [73, 147.2],
    [71.4, 153.4],
  ],
});

/** Cut shorter behind, in one soft curve from hip to hip over the tail. */
const BACK: readonly Pt[] = [
  [62, 158],
  [74, 152.4],
  [86, 146.4],
  [100, 143.6],
  [114, 147.4],
  [126, 154],
  [138, 158],
];
export const gown = (k: Kit, dir: RedesignView) =>
  dir === "up"
    ? withTailRoom(k, whole(k, dir), {
        shape: ROUND,
        edge: BACK,
        cloth: BROWN,
        turned: { base: BROWN.base, light: FIGURE },
      })
    : whole(k, dir);
