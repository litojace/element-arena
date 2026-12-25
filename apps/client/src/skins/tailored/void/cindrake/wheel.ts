import { group, line, path, type Pt } from "../../../../champion-redesign/kit";
import { plate, rivets, rune } from "../../armor/steel";
import { lit } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { IRON, MOLTEN } from "./iron";

/**
 * The cog-sun of Stage III: a mill wheel of iron on its back, with a molten
 * seam round it and fire between its teeth. Face on from the front and from
 * behind; in profile it is seen from its edge.
 */
const TEETH = 16,
  STEP = (Math.PI * 2) / TEETH,
  MIDDLE: Pt = [100, 82];
const RADII = { inner: 69.7, seam: 74.1, rim: 79.1, rivet: 82.2, tooth: 87.4 };
/** Half a tooth, in steps: at its root and at its tip. */
const TOOTH = { root: 0.27, tip: 0.2 };
const [X, Y] = MIDDLE;
const at = (r: number, a: number): Pt => [
  +(X + Math.sin(a) * r).toFixed(1),
  +(Y - Math.cos(a) * r).toFixed(1),
];
const each = <T>(draw: (a: number, i: number) => T) =>
  Array.from({ length: TEETH }, (_, i) => draw(i * STEP, i));
const ring = (r: number, way: 0 | 1 = 0) =>
  `M${X} ${Y - r}A${r} ${r} 0 1 ${way} ${X} ${Y + r}A${r} ${r} 0 1 ${way} ${X} ${Y - r}Z`;
const COG = `M${each((a) =>
  (
    [
      [RADII.rim, -TOOTH.root],
      [RADII.tooth, -TOOTH.tip],
      [RADII.tooth, TOOTH.tip],
      [RADII.rim, TOOTH.root],
    ] as const
  ).map(([r, half]) => at(r, a + half * STEP).join(" ")),
)
  .flat()
  .join("L")}Z${ring(RADII.inner)}`;
const TONGUES = each((a) => {
  const p = (r: number, off: number) => at(r, a + STEP / 2 + off).join(" ");
  return `M${p(RADII.rim - 3, -0.09)}Q${p(RADII.tooth - 2, -0.13)} ${p(RADII.tooth + 1.6, 0.03)}Q${p(RADII.tooth - 3, 0.03)} ${p(RADII.rim - 3, 0.09)}Z`;
}).join("");
const faceOn = (k: Kit) =>
  path(
    TONGUES,
    k.radial(
      "sun",
      [X, Y, RADII.tooth + 1.6],
      [
        [0.86, "#fff0b8"],
        [0.92, MOLTEN],
        [1, IRON.rune],
      ],
    ),
    ' stroke-width="1.8"',
  ) +
  plate(k, "cog", COG, IRON, {
    span: [X - 72, Y - 72, X + 72, Y + 72],
    rim: 1.6,
  }) +
  lit(
    line(ring(RADII.seam), "#1a0708", 4.4) +
      line(ring(RADII.seam), IRON.rune, 2.6) +
      line(ring(RADII.seam), IRON.hot, 1.1),
    IRON.rune,
  ) +
  rivets(
    IRON,
    each((a) => at(RADII.rivet, a)),
    1.7,
  );

/** Its edge: the teeth of the near half, one over the other, fire between. */
const EDGE = { from: 147, to: 161 };
const edgeOn = (k: Kit) => {
  const { from, to } = EDGE,
    height = (a: number, r = RADII.tooth) => +(Y - Math.cos(a) * r).toFixed(1);
  const [top, foot] = [height(0, RADII.rim), height(Math.PI, RADII.rim)];
  const teeth = Array.from({ length: TEETH / 2 + 1 }, (_, i) => {
    const a = i * STEP,
      upper = height(Math.max(0, a - TOOTH.root * STEP)),
      lower = height(Math.min(Math.PI, a + TOOTH.root * STEP));
    // The first and the last are seen from their tips down to the rim.
    const y0 = i === TEETH / 2 ? foot - 3 : upper,
      y1 = i === 0 ? top + 3 : lower;
    return plate(k, `t${i}`, `M${from} ${y0}H${to}V${y1}H${from}Z`, IRON, {
      span: [from, y0, to, y1 + 4],
      rim: 1.2,
    });
  });
  return (
    plate(k, "axle", `M122 120H${from + 4}V129H122Z`, IRON, {
      span: [122, 120, 130, 130],
      rim: 1.1,
    }) +
    lit(
      path(
        `M${from + 2} ${top}H${to - 2}V${foot}H${from + 2}Z`,
        k.linear(
          "gap",
          [from, 0, to, 0],
          [
            [0, MOLTEN],
            [0.4, "#fff0b8"],
            [1, IRON.rune],
          ],
        ),
      ),
      IRON.rune,
    ) +
    teeth.join("")
  );
};
export const wheel = (k: Kit, dir: TailorView["dir"]) =>
  dir === "left" ? edgeOn(k) : faceOn(k);
/** From behind, what holds the wheel to its back: a hub and three spokes. */
export const hub = (k: Kit) =>
  [0, 120, 240]
    .map((turn, i) =>
      group(
        plate(
          k,
          `spoke${i}`,
          `M${X - 4} ${Y - 70.6}H${X + 4}L${X + 5.6} ${Y}H${X - 5.6}Z`,
          IRON,
          { span: [X - 5, Y - 70, X + 5, Y], rim: 1.1 },
        ),
        `rotate(${turn} ${X} ${Y})`,
      ),
    )
    .join("") +
  plate(k, "hub", ring(12, 1), IRON, {
    span: [X - 10, Y - 10, X + 10, Y + 10],
  }) +
  rune(IRON, `M${X - 4} ${Y + 4}L${X} ${Y - 6}L${X + 4} ${Y + 4}Z`, 1.4);
