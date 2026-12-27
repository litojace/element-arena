import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { onTheWing } from "../../../carry-strap";
import { slungProp } from "../../../modern-designs";
import { garment, GOWN, sideOf } from "../../alma-mexicana/garment";
import { standingRound } from "../../alma-mexicana/props/round-crown";
import { clothFill, fabric } from "../../fabric";
import { fold } from "../../folds";
import { lit } from "../../glow";
import { ringEdges, type TiltedRing } from "../../props/tilted-ring";
import type { Kit, TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";

const INK = "#055545";
/** Copper gone green in the sea air, and where it still shines. */
const COPPER = fabric("cotton", "#4fb6a0", {
    light: "#c4f7e2",
    deep: "#1d6a66",
  }),
  MANTLE = fabric("cotton", "#3a9c8c", { light: "#a6ecd6", deep: "#12524f" });
const GOLD = "#ffc23a",
  DARK = "#0e4a45";

// -------------------------------------------------------------- The clothes
/** The mantle: from the far shoulder across to the hip, in long soft folds. */
const WRAP = {
  front: {
    shape:
      "M112 105Q123 110 127 121Q131 134 133 150Q118 157 99 153Q80 148 69.6 137Q71 126 76 117Q95 121 112 105Z",
    folds: [
      [
        [118, 109],
        [103, 126],
        [73, 129],
      ],
      [
        [122, 113],
        [110, 134],
        [74, 137],
      ],
      [
        [126, 121],
        [118, 143],
        [86, 146],
      ],
    ],
    hem: "M133 150Q118 157 99 153Q80 148 69.6 137",
  },
  side: {
    shape:
      "M104 105Q118 110 123 121Q130 134 131.6 149Q116 157 98 153Q81 148 72 136Q74 125 78 117Q92 120 104 105Z",
    folds: [
      [
        [108, 109],
        [98, 126],
        [76, 128],
      ],
      [
        [114, 113],
        [104, 134],
        [76, 137],
      ],
      [
        [122, 122],
        [116, 143],
        [86, 146],
      ],
    ],
    hem: "M131.6 149Q116 157 98 153Q81 148 72 136",
  },
} as const;
const mantle = (k: Kit, dir: RedesignView) => {
  const { shape, folds, hem } = WRAP[sideOf(dir)];
  const drawn = k.form(
    shape,
    clothFill(k, "mantle", MANTLE, [72, 118, 130, 148]),
    folds
      .map((run, i) =>
        fold(k, `m${i}`, run as readonly Pt[], 6, MANTLE, { depth: 0.75 }),
      )
      .join("") +
      line(hem, MANTLE.deep, 7, 0.6) +
      line(hem, COPPER.light, 3.4),
  );
  // Thrown over one shoulder: from behind it falls from the other side.
  return dir === "up" ? group(drawn, "translate(200 0) scale(-1 1)") : drawn;
};
const gown = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: GOWN,
    cloth: COPPER,
    ink: INK,
    // A stola falls in many narrow folds.
    folds: [
      [-0.84, 150, 5],
      [-0.56, 150, 6],
      [-0.24, 153, 6],
      [0.08, 154, 6],
      [0.4, 154, 6],
      [0.7, 150, 6],
    ],
    sewnOn: (_, on) =>
      line(on.level(163.6), COPPER.deep, 4.4, 0.6) +
      line(on.level(163.6), COPPER.light, 2),
  }) + mantle(k, dir);

// ---------------------------------------------------------------- The crown
const RING: TiltedRing = {
  head: "mystowl",
  brow: 67,
  nape: 73,
  tall: 10,
  thick: 1.4,
};
/** One of the seven rays. */
const ray = (k: Kit, i: number) =>
  k.form(
    "M-3.6 2L-1 -27Q0 -29.4 1 -27L3.6 2Z",
    k.linear(
      `ray${i}`,
      [-3, 0, 3, 0],
      [
        [0, COPPER.light],
        [0.5, COPPER.base],
        [1, COPPER.deep],
      ],
    ),
    line("M0 1V-24", COPPER.light, 0.9, 0.8),
  );
const RAYS = [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9];
/** A ring of rays, open at the top: no hat over the skull. */
const crown = (k: Kit, dir: RedesignView) => {
  const at = ringEdges(RING, dir);
  const run = (t: number) => smooth(at(t), false);
  const windows = at(0.52)
    .slice(1, -1)
    .map(([x, y], i, all) => {
      const u = (2 * i) / (all.length - 1) - 1,
        wide = 3 * Math.sqrt(1 - (u * 0.75) ** 2);
      return (
        dot(x, y, wide + 1, 3.7, DARK) +
        lit(dot(x, y, wide, 2.6, "#ffe48a"), GOLD, "chase", i % 2)
      );
    })
    .join("");
  return `<g>${
    standingRound(
      dir,
      RING,
      RAYS.map((u, i) => ({
        art: ray(k, i),
        u,
        size: 1 - Math.abs(u) * 0.12,
      })),
      58,
    ) +
    path(
      `${run(0)}${smooth([...at(1)].reverse(), false).replace("M", "L")}Z`,
      clothFill(k, "crown", COPPER, [60, 60, 140, 72]),
    ) +
    line(run(0.12), COPPER.light, 1.6) +
    line(run(0.92), COPPER.deep, 1.8) +
    windows
  }</g>`;
};

// ---------------------------------------------------------------- The torch
/** Its flame in gold leaf, on a balcony of copper; held at (0, 0). */
const torch = (k: Kit) =>
  k.form(
    "M-3.4 12L-4.4 -14H4.4L3.4 12Q0 14 -3.4 12Z",
    k.linear(
      "haft",
      [-4, 0, 4, 0],
      [
        [0, COPPER.light],
        [0.5, COPPER.base],
        [1, COPPER.deep],
      ],
    ),
    line("M-5 -9H5M-5 6H5", COPPER.deep, 1.6),
  ) +
  lit(
    k.form(
      "M-8 -21Q-12 -30 -5 -37Q-5 -32 -2 -32Q-4 -41 4 -47Q3 -40 7 -36Q12 -30 8 -21Q0 -18 -8 -21Z",
      k.linear(
        "fire",
        [0, -46, 0, -20],
        [
          [0, "#ff9a1f"],
          [0.5, GOLD],
          [1, "#fff3b0"],
        ],
      ),
      flat("M-3 -22Q-5 -28 0 -33Q5 -28 3.4 -22Q0 -20.6 -3 -22Z", "#fffbe0"),
    ),
    GOLD,
  ) +
  k.form(
    "M-11 -22H11L8 -13Q0 -10.6 -8 -13Z",
    clothFill(k, "cup", COPPER, [-10, -20, 10, -12]),
    line("M-10 -19H10", COPPER.light, 1.4) +
      line("M-6 -18V-13M-2 -18V-12M2 -18V-12M6 -18V-13", COPPER.deep, 1.2),
  ) +
  line("M-12 -22H12", INK, 5) +
  line("M-12 -22H12", COPPER.light, 2.6);
/** A feather of the wing, folded over the haft. */
const feather =
  path("M12 7Q8 -7 -6 -9Q-12 -6 -9 0Q-3 8 5 10Q10 10.6 12 7Z", "#2ea58d") +
  line("M9 6Q2 -2 -6 -5", "#a8f7de", 1.3) +
  line("M2 -4.6L1 -1.4M6 0L4 3", INK, 1.1, 0.7);
/** In the wing, on its own layer, so it goes with it. */
const held = (k: Kit, dir: RedesignView) =>
  onTheWing(
    group(
      slungProp("torch", torch(k) + feather),
      dir === "down"
        ? "translate(44 152) rotate(-14) scale(1.18)"
        : dir === "up"
          ? "translate(156 152) rotate(14) scale(1.18)"
          : "translate(63 152) rotate(-20) scale(1.18)",
    ),
  );
/** Its two tall plumes a side; the lowest would come out under the crown. */
const PLUMES = {
  both: "M-40 -60H240V30H162L158 40L155.2 42.4Q146.9 62.4 122 76L100 90L78 76Q53.1 62.4 44.8 42.4L42 40L38 30H-40Z",
  one: "M-40 -60H240V30H156L152 40L149.2 42.4Q140.9 62.4 116 76L94 90H-40Z",
};
const CAPS = {
  cloth: COPPER,
  ink: INK,
  shade: [110, 126],
  edged: (hem: string) =>
    line(hem, COPPER.deep, 5) + line(hem, COPPER.light, 2.4),
} as const;

/**
 * Mystowl "Lady Liberty": draped in copper gone green, seven rays round the
 * brow and the torch in its wing.
 */
export const MYSTOWL: TailoredCostume = {
  heldOff: true,
  dress: ({ dir }) => {
    const caps = wingCaps(dir, CAPS);
    return {
      wings:
        dir === "down"
          ? { over: (k) => caps(k) + held(k, dir) }
          : dir === "up"
            ? { under: (k) => held(k, dir), over: caps }
            : { over: caps },
      body: {
        ...(dir === "left" && { under: (k: Kit) => held(k, dir) }),
        over: (k) => gown(k, dir),
      },
      earFar: { keep: dir === "left" ? PLUMES.one : PLUMES.both },
      flame: { keep: "", over: (k) => crown(k, dir) },
    };
  },
};
