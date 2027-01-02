import {
  dot,
  flat,
  group,
  line,
  mirrored,
} from "../../../../champion-redesign/kit";
import { DUSKVEIL_HOOD } from "../../../../champion-redesign/plush/duskveil";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, fabric } from "../../fabric";
import { fold } from "../../folds";
import { softGlow } from "../../grand-prix/props/soft-glow";
import type { Kit, TailoredCostume } from "../../types";
import {
  WRAITH_CUFF,
  wraithRobe,
  wraithSleeves,
  type WraithSleeve,
} from "../../wraith";
import { lampTurnedLow } from "./lamp";

const INK = "#5a4a3a";
const LINEN = fabric("cotton", "#eadbc4", {
    light: "#fffaf0",
    deep: "#ab8f72",
  }),
  WAX = { lit: "#ffffff", base: "#fff8e8", deep: "#dcc6a4" },
  BRASS = { lit: "#ffeeb0", base: "#dda63e", deep: "#8a5a20" };

/**
 * Wax run down from one line, which goes from the viewer's right to the left:
 * each run its own length, from the left, a drop at its end, and an arch
 * between it and the next.
 */
const runs = (
  k: Kit,
  name: string,
  top: string,
  drops: readonly (readonly [x: number, y: number, half: number])[],
  foot: number,
) => {
  const edge = drops
    .map(([x, y, r], i) => {
      const last = drops[i - 1],
        from = last && last[0] + last[2];
      return (
        (from === undefined
          ? `L${x - r} ${foot}`
          : `Q${(from + x - r) / 2} ${foot - 5} ${x - r} ${foot}`) +
        `L${x - r} ${y - r}Q${x - r} ${y + r * 0.7} ${x} ${y + r * 0.7}Q${x + r} ${y + r * 0.7} ${x + r} ${y - r}L${x + r} ${foot}`
      );
    })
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
/** How far down each drop has run, from the viewer's left. */
const DROPS: Record<"front" | "side", Parameters<typeof runs>[3]> = {
  front: [
    [69, 74, 5],
    [83, 58, 4.4],
    [97, 63, 5],
    [111, 58, 4.4],
    [124, 64, 4.6],
    [137, 80, 4.6],
  ],
  side: [
    [67, 70, 4.6],
    [81, 62, 4.6],
    [94, 58, 4.4],
    [107, 74, 4.6],
    [120, 66, 4.6],
    [132, 84, 4.6],
  ],
};
/**
 * Burnt down to here: the hood's curl is gone, so that the flame in its place
 * stays inside the picture's frame (tests/visual/picture-frame.spec.ts).
 */
const BURNT = 26;
const BELOW = `M20 ${BURNT}H180V150H20Z`;
/** Run down the hood from its top, inside the hood's own outline. */
const onHood = (k: Kit, dir: RedesignView) => {
  const seen = dir === "left" ? "side" : "front",
    shape = DUSKVEIL_HOOD[seen];
  const wax =
    k.cut(
      k.cut(
        runs(k, "hoodwax", "M160 0H40", DROPS[seen], 48) +
          line("M99 30Q95 41 82 50", "#ffffff", 2.4, 0.95),
        shape,
      ),
      BELOW,
    ) + k.cut(line(shape, INK, 2.1), `M40 ${BURNT}H160V56H40Z`);
  return dir === "up" ? mirrored(wax) : wax;
};
/** The flame at the hood's tip, on its wick. */
const flame = (k: Kit) =>
  softGlow(k, "flame", "#ffd98a", [0, -11, 20], 1) +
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
/** The middle of the hood where it is burnt down. */
const TIP: Record<RedesignView, number> = { down: 103, left: 99, up: 97 };
/** The soft rim of wax round the wick, one drop over its edge, and the flame. */
const candleTop = (k: Kit) =>
  k.form(
    "M-9 1Q-9.4 -3 0 -3Q9.4 -3 9 1Q9 4 6.6 4.2Q5 9.4 2.4 4.4Q-2 5.8 -5 4.4Q-8.8 4.6 -9 1Z",
    WAX.base,
    dot(0, -0.4, 5.6, 1.4, WAX.deep) +
      line("M-6.6 1.8Q-3 3.4 0 3", "#ffffff", 1.4, 0.9),
  ) + group(flame(k), "translate(0 -.6) scale(.58)");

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
    // The wax ran on over the dish and down the robe.
    runs(
      k,
      "hemwax",
      "M150 124H50",
      [
        [72, 151, 3.8],
        [85, 163, 4.4],
        [98, 150, 4],
        [112, 161, 4.4],
        [125, 147, 4],
        [137, 158, 3.8],
      ],
      132,
    ),
  );
const sleeve: WraithSleeve = (k, cut) =>
  k.form(
    cut.cloth,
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
      flat(WRAITH_CUFF, BRASS.base) +
      line("M126 148.6Q140 153.6 152 145.8", BRASS.lit, 1.6),
    { outline: cut.edge },
  );

/** Duskveil "Candlelight": it stays up late so that nobody else has to be in the dark. */
export const CANDLELIGHT: TailoredCostume = {
  whole: true,
  headdress: true,
  onShoulders: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...wraithSleeves(view, sleeve, INK),
      ...(dir === "up"
        ? { body: { over: (k: Kit) => robe(k, dir) + dish(k, dir) } }
        : {
            body: { over: (k: Kit) => robe(k, dir) },
            shoulder: { over: (k: Kit) => dish(k, dir) },
          }),
      tail: lampTurnedLow(dir),
      head: { keep: BELOW },
      flame: {
        over: (k) =>
          onHood(k, dir) +
          group(candleTop(k), `translate(${TIP[dir]} ${BURNT})`),
      },
    };
  },
};
