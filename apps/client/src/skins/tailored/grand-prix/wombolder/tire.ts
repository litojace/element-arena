import { flat, group, line, path } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";

/** A monster truck's tire with the boulder jammed in it for a wheel. */
const RUBBER = { lit: "#7d7f92", base: "#454655", deep: "#22222e" },
  LIME = "#d8ff3a";
const ring = (r: number) =>
  `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

/** Face on: its knobs all round, the wall, and the hole the boulder fills. */
const OUT = 38,
  HOLE = 23;
const face = (k: Kit, ink: string) => {
  const count = 16;
  const knobs = Array.from({ length: count }, (_, i) =>
    group(
      path(
        `M-5.4 ${-OUT + 4}L-4.6 ${-OUT - 4}Q0 ${-OUT - 5.4} 4.6 ${-OUT - 4}L5.4 ${-OUT + 4}Z`,
        RUBBER.base,
        ' stroke-width="2"',
      ),
      `rotate(${(360 / count) * i})`,
    ),
  ).join("");
  const grooves = Array.from({ length: count }, (_, i) => {
    const a = (Math.PI * 2 * (i + 0.5)) / count;
    const at = (r: number) =>
      `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
    return `M${at(OUT - 1)}L${at(OUT - 5.4)}`;
  }).join("");
  return (
    knobs +
    `<path d="${ring(OUT)}${ring(HOLE)}" fill="${k.linear(
      "wall",
      [-24, -30, 24, 30],
      [
        [0, RUBBER.lit],
        [0.45, RUBBER.base],
        [1, RUBBER.deep],
      ],
    )}" fill-rule="evenodd" stroke="${ink}" stroke-width="2.1"/>` +
    line(grooves, ink, 2) +
    line(ring(HOLE + 6.4), LIME, 2.6) +
    line(ring(HOLE + 1.4), RUBBER.deep, 2.4) +
    line("M-28.6 -14Q-24 -25 -13 -29.6", "#c7cad8", 2, 0.8)
  );
};
/** From its edge: two rows of blocks, the channel between them. */
const EDGE = { half: 15, tall: 40 };
const tread = (k: Kit) => {
  const { half, tall } = EDGE,
    rows = 6,
    step = (tall * 2) / rows;
  const shape = `M${-half} ${-tall + 10}Q${-half} ${-tall} ${-half + 8} ${-tall}H${half - 8}Q${half} ${-tall} ${half} ${-tall + 10}V${tall - 10}Q${half} ${tall} ${half - 8} ${tall}H${-half + 8}Q${-half} ${tall} ${-half} ${tall - 10}Z`;
  const block = (y: number, way: 1 | -1) =>
    path(
      `M${way * 1.8} ${y}L${way * 18} ${y - 5}V${y + step - 9}L${way * 1.8} ${y + step - 4}Z`,
      RUBBER.base,
      ' stroke-width="1.8"',
    ) +
    line(`M${way * 3.8} ${y + 1.6}L${way * 12.6} ${y - 1.2}`, RUBBER.lit, 1.6);
  return k.form(
    shape,
    RUBBER.deep,
    Array.from(
      { length: rows + 1 },
      (_, i) =>
        block(-tall + i * step + 1, -1) +
        block(-tall + (i - 0.5) * step + 1, 1),
    ).join("") + flat(`M5 ${-tall}H${half}V${tall}H5Z`, "#14141c", 0.3),
  );
};
/** Where it rides, on its back: wide enough to show past the arms. */
const RIDES: Record<RedesignView, string> = {
  down: "translate(100 135) scale(1.22 1.02)",
  up: "translate(100 135) scale(1.08 1)",
  left: "translate(133 134) rotate(3)",
};
const BULGE = "M144 111Q168 112 168 135Q168 158 143 158";
/** What is seen of the boulder itself: the middle, or its bulge in profile. */
export const BOULDER: Record<RedesignView, string> = {
  down: "",
  up: "M73 135a27 25 0 1 0 54 0a27 25 0 1 0 -54 0Z",
  left: `${BULGE}L130 158V111Z`,
};
export const tire = (k: Kit, dir: RedesignView, ink: string) =>
  dir === "left"
    ? line(BULGE, ink, 2.1) + group(tread(k), RIDES.left)
    : group(face(k, ink), RIDES[dir]);
