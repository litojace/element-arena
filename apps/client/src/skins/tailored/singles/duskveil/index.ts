import { flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, fabric } from "../../fabric";
import { fold } from "../../folds";
import { softGlow } from "../../grand-prix/props/soft-glow";
import type { Kit, Piece, TailoredCostume } from "../../types";
import { WRAITH_SLEEVE, wraithRobe, wraithSleeves } from "../../wraith";

const INK = "#5a4a3a";
const LINEN = fabric("cotton", "#eadbc4", {
    light: "#fffaf0",
    deep: "#ab8f72",
  }),
  WAX = { lit: "#ffffff", base: "#fff8e8", deep: "#dcc6a4" },
  BRASS = { lit: "#ffeeb0", base: "#dda63e", deep: "#8a5a20" };

/** Wax run down from one line: each run its own length, a drop at its end. */
const runs = (
  k: Kit,
  name: string,
  top: string,
  drops: readonly (readonly [x: number, y: number, half: number])[],
  foot: number,
) => {
  const edge = drops
    .map(
      ([x, y, r]) =>
        `L${x - r} ${foot}L${x - r} ${y - r}Q${x - r} ${y + r * 0.7} ${x} ${y + r * 0.7}Q${x + r} ${y + r * 0.7} ${x + r} ${y - r}L${x + r} ${foot}`,
    )
    .join("");
  return k.form(
    `${top}${edge}Z`,
    k.linear(
      name,
      [70, 0, 134, 0],
      [
        [0, WAX.lit],
        [0.55, WAX.base],
        [1, WAX.deep],
      ],
    ),
    drops
      .map(([x, y, r]) =>
        line(`M${x - r * 0.4} ${foot + 1}V${y - r}`, "#ffffff", 1.6, 0.9),
      )
      .join(""),
  );
};
/** Down the hood from its tip, as from the front; from behind it is turned over. */
const onHood = (k: Kit, dir: RedesignView) => {
  const back = dir === "up";
  const drops: Parameters<typeof runs>[3] = [
    [126, 62, 5],
    [114, 54, 4.6],
    [101, 60, 5],
    [88, 55, 4.6],
    [76, 66, 4.6],
  ];
  const cap =
    "M97 -4Q91 14 86 25Q78 36 70 44L71 47L131 47Q124 34 118 25Q113 12 118 1Q108 -9 97 -4Z";
  const wax = k.form(
    cap.replace(
      "L131 47",
      [...drops]
        .reverse()
        .map(
          ([x, y, r]) =>
            `L${x - r} 47L${x - r} ${y - r}Q${x - r} ${y + r * 0.7} ${x} ${y + r * 0.7}Q${x + r} ${y + r * 0.7} ${x + r} ${y - r}L${x + r} 47`,
        )
        .join("") + "L131 47",
    ),
    k.linear(
      "hoodwax",
      [74, 20, 130, 40],
      [
        [0, WAX.lit],
        [0.55, WAX.base],
        [1, WAX.deep],
      ],
    ),
    line("M98 8Q94 24 86 36M80 50V60M92 48V50M104 48V56", "#ffffff", 2, 0.9),
  );
  return back ? group(wax, "translate(200 0) scale(-1 1)") : wax;
};
/** The flame at the hood's tip, on its wick. */
const flame = (k: Kit) =>
  softGlow(k, "flame", "#ffd98a", [0, -10, 25], 1) +
  line("M0 3Q1 -1 0 -4", INK, 2.6) +
  k.form(
    "M0 -24Q8 -14 7.4 -7Q6.4 0 0 0Q-6.4 0 -7.4 -7Q-7.4 -12 -3.4 -16Q-.8 -19 0 -24Z",
    k.linear(
      "flame",
      [0, -22, 0, 0],
      [
        [0, "#ffb43e"],
        [0.55, "#ffdf6e"],
        [1, "#fff6c8"],
      ],
    ),
    flat(
      "M0 -13Q4 -7 3.2 -4Q2 -1.4 0 -1.4Q-3 -1.6 -3.2 -5Q-3 -8 0 -13Z",
      "#ffffff",
      0.95,
    ),
  );
const TIP: Record<RedesignView, string> = {
  down: "translate(107 -3)",
  left: "translate(107 -3)",
  up: "translate(93 -3)",
};

/** The dish it stands in, worn as a collar: a turned rim, and a ring to carry it by. */
const dish = (k: Kit, dir: RedesignView) => {
  const x = dir === "left" ? 101 : 100,
    wide = dir === "left" ? 31 : 37,
    ring = dir === "up" ? -1 : 1;
  const handle = `M${x + ring * (wide - 3)} 121Q${x + ring * (wide + 13)} 114 ${x + ring * (wide + 12)} 124Q${x + ring * (wide + 9)} 131 ${x + ring * (wide - 5)} 126`;
  return (
    line(handle, INK, 6) +
    line(handle, BRASS.base, 3) +
    k.form(
      `M${x - wide} 115Q${x} 131 ${x + wide} 115Q${x + wide + 1} 122 ${x + wide - 6} 126Q${x} 140 ${x - wide + 6} 126Q${x - wide - 1} 122 ${x - wide} 115Z`,
      k.linear(
        "dish",
        [x - wide, 0, x + wide, 0],
        [
          [0, BRASS.lit],
          [0.4, BRASS.base],
          [1, BRASS.deep],
        ],
      ),
      line(
        `M${x - wide + 2} 119Q${x} 134.6 ${x + wide - 2} 119`,
        BRASS.lit,
        1.8,
        0.95,
      ) +
        line(
          `M${x - wide + 6} 125Q${x} 138 ${x + wide - 6} 125`,
          BRASS.deep,
          2.2,
          0.7,
        ),
    )
  );
};
const robe = (k: Kit, dir: RedesignView) =>
  wraithRobe(
    k,
    dir,
    LINEN,
    // A last run of wax stands in the folds above the hem.
    runs(
      k,
      "hemwax",
      "M50 146H150",
      [
        [138, 160, 4.4],
        [124, 154, 4],
        [111, 163, 4.6],
        [97, 155, 4],
        [84, 162, 4.6],
        [70, 155, 4],
      ],
      150,
    ),
  );
const sleeve: Piece = (k) =>
  k.form(
    `${WRAITH_SLEEVE.edge}Z`,
    clothFill(k, "sleeve", LINEN, [116, 120, 150, 156]),
    fold(
      k,
      "sf",
      [
        [122, 122],
        [136, 134],
        [138, 156],
      ],
      9,
      LINEN,
    ) +
      flat(WRAITH_SLEEVE.cuff, BRASS.base) +
      line("M126 148.6Q140 153.6 152 145.8", BRASS.lit, 1.6),
    { outline: WRAITH_SLEEVE.edge },
  );

/** Duskveil "Candlelight": it stays up late so that nobody else has to be in the dark. */
export const CANDLELIGHT: TailoredCostume = {
  whole: true,
  heldOff: true,
  headdress: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...wraithSleeves(view, sleeve),
      body: { over: (k) => robe(k, dir) + dish(k, dir) },
      flame: { over: (k) => onHood(k, dir) + group(flame(k), TIP[dir]) },
    };
  },
};
