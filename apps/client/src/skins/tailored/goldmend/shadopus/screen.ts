import {
  dot,
  flat,
  line,
  mirrored,
  type Pt,
} from "../../../../champion-redesign/kit";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailorView } from "../../types";
import { goldLine, goldwork, tile } from "../../vestment/porcelain";
import { INK, WARE, WASH } from "./ware";

/**
 * What it has written so far, rolled up on its back from Stage II. At Stage
 * III it stands open behind: a folding screen, the sea painted across it in
 * one breath, with a moon left white.
 */
type Leaf = readonly [Pt, Pt, Pt, Pt];
const outline = (leaf: Leaf) => `M${leaf.map((p) => p.join(" ")).join("L")}Z`;
/** A leaf's inside, `by` of the way in from its frame. */
const inside = (leaf: Leaf, by: number): Leaf => {
  const cx = leaf.reduce((sum, [x]) => sum + x, 0) / 4,
    cy = leaf.reduce((sum, [, y]) => sum + y, 0) / 4;
  return leaf.map(([x, y]): Pt => [
    +(x - Math.sign(x - cx) * by).toFixed(1),
    +(y - Math.sign(y - cy) * by).toFixed(1),
  ]) as unknown as Leaf;
};
/** A leaf's picture, on paper this large before the leaf turns away. */
const SHEET = { wide: 34, tall: 118 };
const SEA = [
  [WASH[2], "M-1 76Q8 62 18 66Q27 69 35 59V150H-1Z"],
  [
    WASH[1],
    "M-1 98Q1 76 15 74Q28 73 29 85Q24 79 18 83Q15 91 24 93Q31 93 35 86V150H-1Z",
  ],
  [WASH[0], "M-1 108Q8 99 17 103Q26 108 35 100V150H-1Z"],
] as const;
const FOAM = "M4 88Q8 79 16 78.4Q23 78 26 81M1 105Q9 98 17 101.6Q24 105 30 102";
const painting = (moon: boolean) =>
  (moon
    ? dot(18, 26, 11, 11, WASH[2], 0.7) + dot(18, 26, 8.8, 8.8, "#ffffff")
    : flat("M-1 60L9 45L15 52L23 40L35 58V64H-1Z", WASH[2]) +
      line("M7 22Q11 18 14 22Q17 18 22 21", WASH[1], 1.6)) +
  SEA.map(([color, d]) => flat(d, color)).join("") +
  line(FOAM, "#ffffff", 1.9, 0.95);
/** `turned`: the leaf is folded away from the light. */
const leafOf = (
  k: Kit,
  name: string,
  leaf: Leaf,
  { moon = false, turned = false },
) => {
  const [a, b, , d] = inside(leaf, 4.4),
    paper = outline(inside(leaf, 4.4));
  const across = (v: number) => (v / SHEET.wide).toFixed(3),
    down = (v: number) => (v / SHEET.tall).toFixed(3);
  return (
    k.form(
      outline(leaf),
      k.linear(
        `${name}f`,
        [a[0], a[1], b[0], d[1]],
        [
          [0, WASH[1]],
          [0.3, WARE.pool],
          [1, WARE.glaze],
        ],
      ),
      "",
    ) +
    k.cut(
      flat(paper, WARE.white) +
        `<g transform="matrix(${across(b[0] - a[0])} ${across(b[1] - a[1])} 0 ${down(d[1] - a[1])} ${a.join(" ")})">${painting(moon)}</g>` +
        (turned ? flat(paper, WARE.glaze, 0.2) : ""),
      paper,
    ) +
    goldLine(paper, 1.5)
  );
};
/** The viewer's right half: two leaves, their fold toward us. */
const NEAR: Leaf = [
    [139, 18],
    [177, 4],
    [177, 168],
    [139, 152],
  ],
  OUT: Leaf = [
    [177, 4],
    [216, 19],
    [216, 150],
    [177, 168],
  ];
const hinges = (k: Kit, name: string, x: number, ys: readonly number[]) =>
  ys
    .map((y, i) =>
      goldwork(
        k,
        `${name}h${i}`,
        `M${x - 4} ${y}H${x + 4}V${y + 10}H${x - 4}Z`,
        [x - 4, y, x + 4, y + 10],
      ),
    )
    .join("");
const half = (k: Kit, name: string) =>
  leafOf(k, `${name}n`, NEAR, { turned: true }) +
  leafOf(k, `${name}o`, OUT, { moon: true });
const PROFILE = {
  near: [
    [128, 20],
    [150, 6],
    [150, 166],
    [128, 154],
  ] as Leaf,
  out: [
    [150, 6],
    [170, 16],
    [170, 156],
    [150, 166],
  ] as Leaf,
};
/** The roll itself, across its back. */
const roll = (k: Kit) => {
  const cap = (name: string, x: number) =>
    goldwork(k, name, `M${x - 3} 125H${x + 3}V147H${x - 3}Z`, [
      x,
      126,
      x + 1,
      146,
    ]);
  return (
    cap("ca", 57) +
    cap("cb", 143) +
    tile(k, "roll", "M59 127Q100 131 141 127V145Q100 149 59 145Z", WARE, {
      span: [100, 128, 101, 147],
      rim: 1.2,
      inner: line("M60 139Q100 143 140 139", WARE.shade, 1.6),
    }) +
    [80, 120]
      .map(
        (x) => line(`M${x} 127V148`, INK, 7) + goldLine(`M${x} 128V147`, 2.4),
      )
      .join("")
  );
};
const rollEnd = (k: Kit) =>
  tile(
    k,
    "end",
    "M122 128A9.6 9.6 0 1 1 122 147.2A9.6 9.6 0 1 1 122 128Z",
    WARE,
    {
      span: [114, 130, 130, 146],
      rim: 1.4,
      inner: line("M122 133A4.6 4.6 0 1 1 117.6 139", WASH[1], 1.6),
    },
  );
export const onBack =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? (stage < 3
          ? ""
          : leafOf(k, "pn", PROFILE.near, { turned: true }) +
            leafOf(k, "po", PROFILE.out, { moon: true }) +
            hinges(k, "p", 150, [32, 128])) + rollEnd(k)
      : fromBehindToo(
          dir,
          (stage < 3
            ? ""
            : half(k, "r") +
              hinges(k, "r", 177, [30, 128]) +
              mirrored(half(k, "l") + hinges(k, "l", 177, [31, 129]))) +
            roll(k),
        );
