import { dot, group, line, mirrored } from "../../../../champion-redesign/kit";
import { opening, plate, rivets } from "../../armor/steel";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailorView } from "../../types";
import { BRASS, INK, IRON } from "./iron";

/**
 * Its boulder is the boiler now: from behind the round smokebox door, strap
 * hinges and all; side on the barrel, its bands and its dome. At Stage III two
 * driving wheels stand at its sides, and the smoke goes up behind it.
 */
const circle = (r: number) =>
  `M0 ${-r}A${r} ${r} 0 1 1 0 ${r}A${r} ${r} 0 1 1 0 ${-r}Z`;
const around = (count: number, r: number, from = 0) =>
  Array.from({ length: count }, (_, i) => {
    const a = from + (i * 2 * Math.PI) / count;
    return [
      +(Math.sin(a) * r).toFixed(1),
      +(-Math.cos(a) * r).toFixed(1),
    ] as const;
  });
/** Right across the door: short ones and the wheel together read as a letter. */
const STRAP = "M-25 -4.4H15Q20 0 15 4.4H-25Z";
/** Its hand wheel: five spokes, and a knob on the rim to turn it by. */
const HAND_SPOKES = around(5, 8.6)
    .map(([x, y]) => `M0 0L${x} ${y}`)
    .join(""),
  [KNOB] = around(1, 9.4, 0.9);
const door = (k: Kit) =>
  group(
    plate(k, "ring", circle(42), IRON, { span: [-34, -30, 34, 30], rim: 2 }) +
      rivets(IRON, around(12, 36.4, 0.26), 2) +
      opening(k, "seam", IRON, circle(31), [0, 0, 34]) +
      plate(k, "door", circle(28), IRON, {
        span: [-22, -20, 22, 20],
        rim: 1.8,
      }) +
      [-12, 12]
        .map((y, i) =>
          group(
            plate(k, `strap${i}`, STRAP, BRASS, {
              span: [-24, -4, 18, 4],
              rim: 1,
            }) +
              rivets(
                IRON,
                [
                  [-19, 0],
                  [13, 0],
                ],
                1.6,
              ),
            `translate(0 ${y})`,
          ),
        )
        .join("") +
      // The wheel that shuts it.
      line(circle(8.6), INK, 6) +
      line(HAND_SPOKES, INK, 3.4) +
      line(HAND_SPOKES, BRASS.light, 1.5) +
      line(circle(8.6), BRASS.light, 2.8) +
      dot(...KNOB, 3.3, 3.3, INK) +
      dot(...KNOB, 1.9, 1.9, BRASS.light) +
      dot(0, 0, 3.4, 3.4, INK) +
      dot(0, 0, 2, 2, IRON.rune),
    "translate(100 134)",
  );
const BARREL =
  "M102 98H150Q163 98 169 110Q174 121 174 132Q174 144 169 154Q163 166 150 166H104Q94 150 95 132Q95 112 102 98Z";
const barrel = (k: Kit) =>
  plate(k, "dome", "M118 101V92Q119 81 129 81Q139 81 140 92V101Z", BRASS, {
    span: [118, 84, 140, 90],
    rim: 1.4,
  }) +
  plate(k, "barrel", BARREL, IRON, { span: [112, 96, 136, 168], rim: 1.8 }) +
  opening(k, "slot", IRON, "M112 134H120V152H112Z", [116, 143, 12]) +
  [
    ["b1", 127],
    ["b2", 148],
  ]
    .map(([name, x]) =>
      plate(
        k,
        name as string,
        `M${+x! - 3.6} 97.4H${+x! + 3.6}Q${+x! + 6} 132 ${+x! + 3.6} 166.6H${+x! - 3.6}Q${+x! - 1.4} 132 ${+x! - 3.6} 97.4Z`,
        BRASS,
        { span: [0, 98, 0.1, 166], rim: 0.9 },
      ),
    )
    .join("") +
  rivets(
    IRON,
    [
      [160, 109],
      [165.6, 122],
      [165.6, 142],
      [160, 155],
    ],
    1.8,
  );

/** A driving wheel round (0, 0): nine spokes, a counterweight, the crank. */
const SPOKES = around(9, 34)
  .map(([x, y]) => `M${(x * 0.3).toFixed(1)} ${(y * 0.3).toFixed(1)}L${x} ${y}`)
  .join("");
const wheel = (k: Kit, name: string) => {
  const rim = `${circle(46)}${circle(36)}`;
  return (
    line(SPOKES, INK, 8) +
    line(SPOKES, IRON.base, 4.8) +
    line(SPOKES, IRON.light, 1.5, 0.85) +
    plate(k, `${name}c`, "M-29 21A36 36 0 0 0 29 21Q0 9 -29 21Z", IRON, {
      span: [-26, 14, 26, 34],
      rim: 1.4,
    }) +
    `<g fill-rule="evenodd">${plate(k, `${name}r`, rim, IRON, {
      span: [-40, -36, 40, 36],
      rim: 1.7,
    })}</g>` +
    line(circle(41), IRON.rune, 2.2) +
    plate(k, `${name}h`, circle(11), BRASS, {
      span: [-9, -9, 9, 9],
      rim: 1.4,
    }) +
    dot(0, 0, 4.4, 4.4, INK) +
    dot(0, 0, 2.6, 2.6, IRON.rune)
  );
};
/** Its smoke, from the mouth of the funnel back, and lit from below. */
const SMOKE: Record<
  "round" | "left",
  readonly (readonly [number, number, number])[]
> = {
  round: [
    [134, 2, 14],
    [66, 2, 14],
    [156, -4, 17],
    [44, -4, 17],
    [100, 4, 14],
    [130, -18, 19],
    [70, -18, 19],
    [100, -23, 16],
  ],
  left: [
    [112, -14, 12],
    [130, -22, 16],
    [152, -16, 20],
    [178, -6, 21],
    [142, 0, 14],
  ],
};
const smoke = (k: Kit, cut: keyof typeof SMOKE) => {
  const blobs = (grow: number, fill: string) =>
    SMOKE[cut]
      .map(([x, y, r]) => dot(x, y, r + grow, r * 0.9 + grow, fill))
      .join("");
  return (
    blobs(2.6, INK) +
    blobs(
      0,
      k.linear(
        "smoke",
        [0, -36, 0, 22],
        [
          [0, "#59614f"],
          [0.55, "#2b3122"],
          [1, "#87a92f"],
        ],
      ),
    ) +
    line(
      SMOKE[cut]
        .map(
          ([x, y, r]) =>
            `M${(x - r * 0.6).toFixed(1)} ${(y - r * 0.2).toFixed(1)}Q${(x - r * 0.4).toFixed(1)} ${(y - r * 0.7).toFixed(1)} ${(x + r * 0.1).toFixed(1)} ${(y - r * 0.68).toFixed(1)}`,
        )
        .join(""),
      "#a9b39a",
      2.2,
      0.6,
    )
  );
};
/** On its back in one view; at Stage III with the wheels and the smoke. */
export const boiler =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const grand = stage > 2;
    if (dir === "left")
      return (
        (grand ? smoke(k, "left") : "") +
        barrel(k) +
        (grand ? group(wheel(k, "wn"), "translate(142 128) scale(.98)") : "")
      );
    const right = (name: string) => group(wheel(k, name), "translate(155 106)");
    return fromBehindToo(
      dir,
      (grand ? smoke(k, "round") + right("wr") + mirrored(right("wl")) : "") +
        door(k),
    );
  };
