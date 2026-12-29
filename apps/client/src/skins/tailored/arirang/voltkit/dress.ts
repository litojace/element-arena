import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { softBow } from "../../bow";
import { collarBand } from "../../collar-band";
import type { Drape } from "../../drape";
import { clothFill, type Fabric } from "../../fabric";
import { strip } from "../../grand-prix/props/panel";
import { flapOverTail } from "../../over-tail/flap";
import { fading, fold } from "../../folds";
import { seatOf } from "../../trousers";
import type { Kit, TailorView } from "../../types";
import { jeogori } from "../jeogori";
import { BLUE, INK, NAVY, RED, SHADE, TROUSER, WHITE, YELLOW } from "./cloth";

/**
 * The farmers' band's dress: a white jacket and trousers, an open vest, and
 * three sashes: one over each shoulder, crossed on chest and back, the third
 * round the waist, tied behind.
 */
const FOOT = 148;
/** How far round the vest's two fronts reach, at the neck and at its hem. */
const VEST: Record<
  "down" | "left",
  readonly (readonly [number, number, number])[]
> = {
  down: [
    [-1.2, -0.62, -0.46],
    [1.2, 0.62, 0.46],
  ],
  left: [[1.2, -0.1, -0.2]],
};
const vest = (k: Kit, on: Drape, dir: RedesignView) => {
  if (dir === "up")
    return (
      flat(
        "M40 90H160V180H40Z",
        clothFill(k, "vest", NAVY, [70, 118, 130, 142]),
      ) + line(on.level(FOOT - 0.6), NAVY.light, 1, 0.5)
    );
  return VEST[dir]
    .map(([out, top, foot], i) => {
      const inner = [0, 0.5, 1].map((t): Pt => {
        const { x, y } = on.spot(
          top + (foot - top) * t,
          107 + (FOOT - 104) * t,
        );
        return [x, y];
      });
      const [a, b, c] = inner,
        edge = out < 0 ? 30 : 170;
      return (
        fading(k, `vests${i}`, inner, out < 0 ? -5 : 5, WHITE.deep, 0.6, true) +
        flat(
          `M${edge} 90L${a[0]} 90L${a.join(" ")}Q${b.join(" ")} ${c.join(" ")}V180H${edge}Z`,
          clothFill(k, `vest${i}`, NAVY, [70, 118, 130, 142]),
        ) +
        line(`M${a.join(" ")}Q${b.join(" ")} ${c.join(" ")}`, INK, 1.4) +
        line(
          `M${a[0] + out * 1.4} ${a[1]}Q${b[0] + out * 1.4} ${b[1]} ${c[0] + out * 1.4} ${c[1]}`,
          NAVY.light,
          1,
          0.7,
        )
      );
    })
    .join("");
};
/** From each shoulder down to the other hip. */
const ACROSS: Record<
  RedesignView,
  readonly (readonly [Fabric, readonly Pt[]])[]
> = {
  down: [
    [
      BLUE,
      [
        [118, 108],
        [106, 122],
        [92, 133],
        [74, 143],
      ],
    ],
    [
      RED,
      [
        [82, 108],
        [94, 122],
        [108, 133],
        [126, 143],
      ],
    ],
  ],
  left: [
    [
      BLUE,
      [
        [102, 108],
        [94, 122],
        [84, 133],
        [72, 142],
      ],
    ],
    [
      RED,
      [
        [94, 108],
        [104, 121],
        [116, 133],
        [130, 142],
      ],
    ],
  ],
  up: [
    [
      RED,
      [
        [118, 108],
        [106, 122],
        [92, 133],
        [74, 143],
      ],
    ],
    [
      BLUE,
      [
        [82, 108],
        [94, 122],
        [108, 133],
        [126, 143],
      ],
    ],
  ],
};
const sashes = (k: Kit, on: Drape, dir: RedesignView) =>
  ACROSS[dir]
    .map(([cloth, run], i) =>
      collarBand(k, `sash${i}`, run, {
        cloth,
        on: dir === "up" ? NAVY : WHITE,
        wide: 8.4,
        edge: cloth.deep,
        worked: (lineAt) => line(lineAt(-0.2), cloth.light, 1, 0.7),
      }),
    )
    .join("") +
  line(on.level(147), WHITE.deep, 3, 0.5) +
  flat(
    on.band(137.4, 145.6),
    clothFill(k, "belt", YELLOW, [70, 138, 130, 144]),
  ) +
  line(on.level(137.4) + on.level(145.6), YELLOW.deep, 1.4) +
  line(on.level(140), YELLOW.light, 1, 0.9) +
  line(on.level(142.6), YELLOW.deep, 0.9, 0.6);
/** Tied behind: one bow for all three, their long ends hanging. */
const TIED: Record<
  RedesignView,
  { at: Pt; size: number; ends: number } | null
> = {
  down: null,
  left: { at: [129, 141], size: 0.62, ends: 0.6 },
  // On its own layer, over the tail.
  up: null,
};
const ends = (k: Kit, [x, y]: Pt, wide: number) =>
  (
    [
      [RED, -11, 21],
      [BLUE, 11, 21],
      [YELLOW, 0, 23],
    ] as const
  )
    .map(([cloth, lean, long], i) =>
      k.form(
        `M${x - 2.6 * wide} ${y}L${x + (lean - 4) * wide} ${y + long}L${x + (lean + 4) * wide} ${y + long + 0.6}L${x + 2.6 * wide} ${y}Z`,
        clothFill(k, `end${i}`, cloth, [
          x + (lean - 4) * wide,
          y + 10,
          x + (lean + 4) * wide,
          y + 13,
        ]),
        line(
          `M${x} ${y}L${x + (lean + 1) * wide} ${y + long}`,
          cloth.deep,
          1,
          0.6,
        ),
        { kind: "seam" },
      ),
    )
    .join("");
/** Behind, the three sashes' ends are long and broad, and fall over its tail. */
export const SASHES_FALL = flapOverTail({
  top: 145,
  foot: 164,
  wide: [9, 19],
  cloth: YELLOW,
  worn: (k, on) =>
    (
      [
        [RED, -1.2, -0.3],
        [BLUE, 0.3, 1.2],
      ] as const
    )
      .map(([cloth, from, to], i) => {
        const side = smooth(on.down(i ? from : to, 140, 176), false);
        return (
          flat(
            strip(on, [Math.max(-1, from), Math.min(1, to)], [140, 176]),
            clothFill(k, `fall${i}`, cloth, [
              i ? 104 : 82,
              150,
              i ? 118 : 96,
              162,
            ]),
          ) +
          line(side, INK, 2) +
          fold(
            k,
            `fallf${i}`,
            on.down((from + to) / 2, 146, 172, 3),
            4,
            cloth,
            {
              depth: 0.6,
            },
          )
        );
      })
      .join("") +
    line(on.level(161.4), WHITE.base, 1.5, 0.9) +
    line(on.level(164), WHITE.base, 1, 0.8),
  hungBy: (k) =>
    softBow(k, {
      cloth: YELLOW,
      edge: YELLOW.light,
      at: [100, 143],
      size: 0.98,
    }),
});
const tied = (k: Kit, dir: RedesignView) => {
  const at = TIED[dir];
  return at
    ? ends(k, at.at, at.ends) +
        softBow(k, {
          cloth: YELLOW,
          edge: YELLOW.light,
          at: at.at,
          size: at.size,
          loops: dir === "left" ? [0.4, 1] : [1, 1],
        })
    : "";
};
const jacket = jeogori({
  cloth: WHITE,
  collar: WHITE,
  ink: INK,
  shade: SHADE,
  foot: FOOT,
  overOf: NAVY,
  over: (k, on, { dir }) => vest(k, on, dir) + sashes(k, on, dir),
});
export const dress = (view: TailorView) => (k: Kit) =>
  seatOf(k, view.dir, { ...TROUSER, deep: "#dfd8ce" }) +
  jacket(view)(k) +
  tied(k, view.dir);
