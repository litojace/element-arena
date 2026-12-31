import {
  dot,
  flat,
  group,
  line,
  mirrored,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { garment } from "../../alma-mexicana/garment";
import { sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fold, seam } from "../../folds";
import type { Kit, TailoredLayers } from "../../types";
import { standCollar } from "../kit/collar";
import { cutTo, FRONT } from "../kit/cuts";
import { lightSeam } from "../kit/light";
import { CHANNEL, GOLD, INK, NAVY, SAIL, WIND } from "./cloth";
import { windVane } from "./vane";

const LONG = cutTo({ hem: 161, wide: [37, 36], sag: 6 });
const button = (on: Drape, u: number, v: number) =>
  Math.abs(u) > 0.96
    ? ""
    : sewn(
        dot(0, 0, 3, 3, INK) +
          dot(0, 0, 2.1, 2.1, GOLD.mid) +
          dot(-0.5, -0.6, 0.8, 0.8, GOLD.lit),
        on.spot(u, v),
      );
const gold = (d: string, wide = 2.6) =>
  line(d, GOLD.deep, wide + 1.6) + line(d, GOLD.mid, wide);
/** The plastron: a pale front buttoned over on both sides. */
const plastron = (k: Kit, on: Drape, c: number) => {
  const edge = (way: 1 | -1) =>
    (
      [
        [0.5, 108],
        [0.52, 122],
        [0.36, 140],
        [0.3, 146],
      ] as const
    ).map(([u, v]): Pt => {
      const { x, y } = on.spot(Math.max(-1, c + way * u), v);
      return [x, y];
    });
  const left = smooth(edge(-1), false),
    right = smooth([...edge(1)].reverse(), false);
  return (
    flat(
      `${left}${right.replace("M", "L")}Z`,
      clothFill(k, "plastron", SAIL, [80, 116, 118, 146]),
    ) +
    gold(left, 1.8) +
    gold(right, 1.8) +
    [124, 132, 140]
      .map((v, i) => {
        const u = 0.38 - i * 0.05;
        return button(on, c - u, v) + button(on, c + u, v);
      })
      .join("")
  );
};
export const captainsCoat = (k: Kit, dir: RedesignView) => {
  const c = FRONT[dir];
  return (
    garment(k, dir, {
      cut: LONG,
      cloth: NAVY,
      ink: INK,
      folds: [
        [-0.8, 148, 6],
        [0.52, 150, 5],
        [0.82, 146, 6],
      ],
      sewnOn: (kit, on) =>
        gold(on.level(159)) +
        (dir === "up"
          ? seam(on.down(0, 146, 166), NAVY, 2) +
            button(on, -0.2, 146) +
            button(on, 0.2, 146)
          : plastron(kit, on, c) + seam(on.down(c, 150, 166), NAVY, 2)) +
        lightSeam(on.level(149), WIND, CHANNEL, 1.7),
    }) +
    standCollar(k, dir, {
      cloth: NAVY,
      lining: SAIL.base,
      edge: GOLD.mid,
      tall: 11,
      gap: 5,
    })
  );
};

/** Cloth down to the bend of the wing, its own feathers free below the cuff. */
const SLEEVE = {
  open: {
    shape:
      "M112 110Q131 108.6 142 121Q149 130 151.4 140Q143 146.6 134 143Q127 146.6 119 142Q118 124 112 110Z",
    outline: "M124 110.6Q135 113 142 121Q149 130 151.4 140",
    hem: "M151.4 140Q143 146.6 134 143Q127 146.6 119 142",
    shoulder: [131, 114, 26],
  },
  /** From behind it goes on to the middle of the back. */
  behind: {
    shape:
      "M99 118Q116 112.4 130 114Q137 116 142 121Q149 130 151.4 140Q143 146.6 134 143Q127 146.6 119 142Q110 146 99 144Z",
    outline: "M130 114Q137 116 142 121Q149 130 151.4 140",
    hem: "M151.4 140Q143 146.6 134 143Q127 146.6 119 142Q110 146 99 144",
    shoulder: [133, 118, 28],
  },
  side: {
    shape:
      "M95 122Q98 113 109 113.4Q121 115 129 125.6Q136 134 139.6 141Q130 149.4 117 146.4Q104 145.4 98 139Q93 130 95 122Z",
    outline: "M129 125.6Q136 134 139.6 141",
    hem: "M139.6 141Q130 149.4 117 146.4Q104 145.4 98 139",
    shoulder: [110, 119, 8],
  },
} as const;
/** A gold epaulette on the shoulder, its fringe hanging past the end. */
const epaulette = (k: Kit) => {
  const cords = [-9, -6, -3, 0, 3, 6, 9];
  const fringe = cords
    .map((x) => `M${x} 2V${(9 - Math.abs(x) * 0.18).toFixed(1)}`)
    .join("");
  return (
    line(fringe, INK, 4.6) +
    line(fringe, GOLD.mid, 2.5) +
    line(fringe, GOLD.lit, 0.8, 0.8) +
    k.form(
      "M-11.6 2.4Q-12.6 -4.6 0 -5.4Q12.6 -4.6 11.6 2.4Q0 6 -11.6 2.4Z",
      k.linear(
        "epaulette",
        [0, -6, 0, 5],
        [
          [0, GOLD.lit],
          [0.5, GOLD.mid],
          [1, GOLD.deep],
        ],
      ),
      line("M-8 0Q0 2.6 8 0", GOLD.lit, 1.2),
    )
  );
};
const sleeve = (k: Kit, name: string, view: keyof typeof SLEEVE) => {
  const {
    shape,
    outline,
    hem,
    shoulder: [x, y, turn],
  } = SLEEVE[view];
  return (
    k.form(
      shape,
      clothFill(k, name, NAVY, [100, 112, 148, 142]),
      fold(
        k,
        `${name}f`,
        [
          [122, 116],
          [130, 128],
          [131, 146],
        ],
        6,
        NAVY,
        { depth: 0.7 },
      ) +
        line(hem, SAIL.deep, 13) +
        line(hem, SAIL.base, 11.4) +
        group(gold(hem, 1.8), "translate(0 -5.6)"),
      { outline },
    ) +
    line(hem, INK, 2.1) +
    group(epaulette(k), `translate(${x} ${y}) rotate(${turn})`)
  );
};
export const captainsWings = (dir: RedesignView): TailoredLayers =>
  dir === "left"
    ? { armR: { over: (k) => sleeve(k, "near", "side") } }
    : dir === "down"
      ? {
          armR: { over: (k) => sleeve(k, "r", "open") },
          armL: { over: (k) => mirrored(sleeve(k, "l", "open")) },
        }
      : {
          // The wings' layer lies over the coat from behind; so does the vane.
          wings: {
            over: (k) =>
              sleeve(k, "r", "behind") +
              mirrored(sleeve(k, "l", "behind")) +
              windVane(k, dir),
          },
        };
