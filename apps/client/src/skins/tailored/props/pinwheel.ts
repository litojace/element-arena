import {
  dot,
  group,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";

/** A paper pinwheel on a bamboo stick: four squares' corners turned in to a pin. */
const PAPER = [
  ["#ff8a7a", "#d8332c"],
  ["#8fd4ff", "#2f7fd8"],
  ["#fff0a0", "#f2b32c"],
  ["#a6ecc0", "#2f9d6a"],
] as const;
const STICK = { lit: "#fff3c4", base: "#dcb565" };
export interface Pinwheel {
  /** Its pin, and the lower end of its stick. */
  at: Pt;
  foot: Pt;
  r: number;
  ink: string;
}
const n = (v: number) => +v.toFixed(1);
export function pinwheel({ at: [x, y], foot: [fx, fy], r, ink }: Pinwheel) {
  const stick = `M${x} ${y}L${fx} ${fy}`;
  const blade = ([lit, base]: (typeof PAPER)[number], i: number) =>
    group(
      // The back of the sheet, and its corner folded over it.
      path(
        `M0 0L${n(-r * 0.12)} ${n(-r)}L${n(r * 0.62)} ${n(-r * 0.72)}Z`,
        base,
        ` stroke="${ink}" stroke-width="1.5"`,
      ) +
        path(
          `M0 0Q${n(r * 0.1)} ${n(-r * 0.62)} ${n(r * 0.62)} ${n(-r * 0.72)}Q${n(r * 0.5)} ${n(-r * 0.16)} 0 0Z`,
          lit,
          ` stroke="${ink}" stroke-width="1.3"`,
        ),
      `rotate(${i * 90 + 14})`,
    );
  return (
    line(stick, ink, 5) +
    line(stick, STICK.base, 2.8) +
    line(stick, STICK.lit, 0.9, 0.9) +
    group(
      PAPER.map(blade).join("") +
        dot(0, 0, 2.9, 2.9, ink) +
        dot(0, 0, 1.9, 1.9, "#ffd65a") +
        dot(-0.5, -0.6, 0.7, 0.7, "#ffffff"),
      `translate(${x} ${y})`,
    )
  );
}
