import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { onTheWing } from "../../../carry-strap";
import { slungProp } from "../../../modern-designs";
import { sewn, type Drape } from "../../drape";
import { fabric } from "../../fabric";
import { seam } from "../../folds";
import type { Kit, TailoredCostume } from "../../types";
import { wingCaps } from "../../wing-caps";
import { garment, SHIRT } from "../garment";
import { blossom, ROSE } from "../props/flowers";
import { STRAW, strawHat, type StrawHat } from "../props/straw-hat";

const INK = "#3f1a10";
const TEAL = fabric("cotton", "#1f9a94", { light: "#8ff0d8", deep: "#0b4a58" }),
  SHIRTING = fabric("cotton", "#fff4df", { light: "#ffffff", deep: "#b99188" }),
  RED = fabric("cotton", "#dc2f45", { light: "#ff9a8c", deep: "#7c0f27" });
const PAPERS = ["#ff4f8b", "#ffc93a", "#5a6df0", "#ff7a2f", "#a04fe0"];

// ------------------------------------------------------- The picture cards
/** The game's pictures (sun, rose, moon, star): never a word on one. */
const PICTURES: readonly (readonly [field: string, art: string])[] = [
  [
    "#59c3e8",
    dot(0, 0, 3.4, 3.4, "#ffb21f") +
      line(
        "M0 -6.4V-4.6M0 6.4V4.6M-6 0H-4.6M6 0H4.6M-4.4 -4.4L-3.2 -3.2M4.4 -4.4L3.2 -3.2M-4.4 4.4L-3.2 3.2M4.4 4.4L3.2 3.2",
        "#ff7a1f",
        1.5,
      ),
  ],
  [
    "#fff0c4",
    line("M0 1V7", "#2f8a55", 1.6) +
      flat("M0 5Q4 1.6 6 3Q4 6.6 0 5Z", "#2f8a55") +
      group(blossom(ROSE, 2.7), "translate(0 -1.6)"),
  ],
  [
    "#3b4bb0",
    flat("M2.6 -5.6A6 6 0 1 0 4.4 4.4A5 5 0 0 1 2.6 -5.6Z", "#fff0a8") +
      dot(3.6, -1.4, 0.9, 0.9, "#ffffff"),
  ],
  [
    "#e2405a",
    flat(
      "M0 -6L1.7 -2L6 -1.8L2.7 1L3.8 5.2L0 2.8L-3.8 5.2L-2.7 1L-6 -1.8L-1.7 -2Z",
      "#ffd84a",
    ),
  ],
];
const card = (i: number) => {
  const [field, art] = PICTURES[i];
  return (
    path(
      "M-7.6 -11Q-7.6 -12 -6.6 -12H6.6Q7.6 -12 7.6 -11V11Q7.6 12 6.6 12H-6.6Q-7.6 12 -7.6 11Z",
      "#fffaf0",
      ' stroke-width="1.7"',
    ) +
    flat("M-5.8 -10H5.8V10H-5.8Z", field) +
    art
  );
};
/** Four of them fanned out from one corner at (0, 0). */
const fan = () =>
  [0, 1, 2, 3]
    .map((i) =>
      group(card(i), `rotate(${-48 + i * 26}) translate(0 -19) scale(1.12)`),
    )
    .join("");
/** A feather of the wing, folded over the corner they are held by. */
const feather =
  path("M15 9Q9 -9 -8 -14Q-15 -10 -11 -3Q-4 8 6 12Q12 13 15 9Z", "#84481d") +
  line("M12 8Q3 -2 -9 -9", "#c98a52", 1.4) +
  line("M2 -7L1 -3M7 -2L5 2M-4 -10L-5 -7", "#4a2410", 1.1, 0.8);
/** In the wing, on its own layer, so it goes with it. */
const cards = (dir: RedesignView) =>
  onTheWing(
    group(
      slungProp("cards", fan() + feather),
      dir === "down"
        ? "translate(54 158) rotate(-10)"
        : dir === "up"
          ? "translate(144 154) rotate(24)"
          : "translate(78 156) rotate(-24)",
    ),
  );

// ------------------------------------------------------------- The clothes
/** Cut paper: little banners on one string along the hem. */
const banners = (on: Drape) =>
  [-0.84, -0.56, -0.28, 0, 0.28, 0.56, 0.84]
    .map((u, i) =>
      sewn(
        path(
          "M-5.4 0H5.4V8.6L3.6 11L1.8 8.6L0 11L-1.8 8.6L-3.6 11L-5.4 8.6Z",
          PAPERS[i % PAPERS.length],
          ' stroke-width="1.2"',
        ) +
          dot(0, 4.4, 1.5, 1.5, "#fff8ea") +
          dot(-3.2, 3, 0.7, 0.7, "#fff8ea") +
          dot(3.2, 3, 0.7, 0.7, "#fff8ea"),
        on.spot(u, 154),
      ),
    )
    .join("") + line(on.level(154), "#fff8ea", 1.5);
/** The shirt front in the waistcoat's opening, and its bow tie. */
const opening = (dir: RedesignView) => {
  const x = dir === "left" ? 84 : 100;
  const v = `M${x - 15} 104L${x} 136L${x + 15} 104Z`;
  return (
    path(v, SHIRTING.base, ` stroke="${TEAL.deep}"`) +
    line(`M${x} 118V134`, SHIRTING.deep, 1) +
    line(`M${x - 16.4} 107L${x} 139L${x + 16.4} 107`, "#ffd25a", 1.6)
  );
};
const bow = (k: Kit, dir: RedesignView) => {
  const x = dir === "left" ? 83 : 100,
    y = 123;
  return (
    k.form(
      `M${x} ${y}Q${x - 7} ${y - 8} ${x - 13} ${y - 6}Q${x - 15} ${y} ${x - 13} ${y + 6}Q${x - 7} ${y + 7} ${x} ${y}Q${x + 7} ${y + 7} ${x + 13} ${y + 6}Q${x + 15} ${y} ${x + 13} ${y - 6}Q${x + 7} ${y - 8} ${x} ${y}Z`,
      RED.base,
      [-9, 9]
        .map(
          (dx) =>
            dot(x + dx, y - 2.4, 1.1, 1.1, "#fff") +
            dot(x + dx * 1.1, y + 2.6, 1.1, 1.1, "#fff"),
        )
        .join(""),
    ) +
    dot(x, y, 3, 3.4, RED.deep) +
    dot(x - 0.4, y - 0.6, 1.8, 2, RED.base)
  );
};
const waistcoat = (k: Kit, dir: RedesignView) =>
  garment(k, dir, {
    cut: SHIRT,
    cloth: TEAL,
    ink: INK,
    backSeam: true,
    sewnOn: (_, on) => {
      const u = dir === "left" ? -0.5 : 0;
      return (
        line(on.level(150), "#ffd25a", 1.8) +
        (dir === "up"
          ? ""
          : opening(dir) +
            seam(on.down(u, 137, 154), TEAL, 1.4) +
            [141, 147]
              .map((v) => {
                const { x, y } = on.spot(u + 0.1, v);
                return (
                  dot(x, y, 2, 2, "#a8641a") +
                  dot(x, y - 0.3, 1.5, 1.5, "#ffd25a")
                );
              })
              .join(""))
      );
    },
  }) +
  banners(SHIRT.on[dir === "left" ? "side" : "front"]) +
  (dir === "up" ? "" : bow(k, dir));

// ----------------------------------------------------------------- The hat
/** Flat on top and flat of brim, a card in its band. */
const HAT: StrawHat = {
  head: "mystowl",
  straw: STRAW,
  y: 63,
  brim: 15,
  crown: 18,
  cut: [0.9, 0.95],
  dome: 3,
  band: { cloth: RED, wide: 6.4 },
  worn: (_, on, dir) =>
    dir === "up"
      ? ""
      : sewn(
          group(card(1), "rotate(14) translate(0 -5)"),
          on.spot(dir === "left" ? -0.2 : 0.46, 56),
          0.86,
        ),
};
/** Its two tall plumes a side; the lowest would come out under the brim. */
const PLUMES = {
  both: "M-40 -60H240V30H162L158 40L155.2 42.4Q146.9 62.4 122 76L100 90L78 76Q53.1 62.4 44.8 42.4L42 40L38 30H-40Z",
  one: "M-40 -60H240V30H156L152 40L149.2 42.4Q140.9 62.4 116 76L94 90H-40Z",
};
const CAPS = {
  cloth: SHIRTING,
  ink: INK,
  shade: [110, 126],
  edged: (hem: string) =>
    line(hem, RED.deep, 6) + line(hem, RED.base, 4) + line(hem, "#ffd25a", 1),
} as const;

/**
 * Mystowl "Lotería": the caller of the fair's picture game, who makes up a
 * verse for each card it draws.
 */
export const MYSTOWL: TailoredCostume = {
  dress: ({ dir }) => {
    const caps = wingCaps(dir, CAPS);
    return {
      wings:
        dir === "down"
          ? { over: (k) => caps(k) + cards(dir) }
          : dir === "up"
            ? { under: () => cards(dir), over: caps }
            : { over: caps },
      body: {
        ...(dir === "left" && { under: () => cards(dir) }),
        over: (k) => waistcoat(k, dir),
      },
      earFar: { keep: dir === "left" ? PLUMES.one : PLUMES.both },
      flame: { keep: "", over: (k) => strawHat(k, dir, HAT) },
    };
  },
};
