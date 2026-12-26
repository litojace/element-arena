import {
  dot,
  flat,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";

/**
 * A branch of young bamboo for the star festival (Tanabata), hung with strips
 * of plain paper: people write their wishes on them; ours are left blank.
 */
const CULM = { lit: "#c8ee8e", base: "#74b94a" },
  LEAF = { lit: "#a5e07c", base: "#4c9f45" },
  PAPER = [
    ["#ff9fb4", "#ee5a7c"],
    ["#fff3a8", "#f4c63c"],
    ["#ffffff", "#e6e3f4"],
    ["#a9e4ff", "#4fa9e8"],
    ["#dfc0ff", "#a678e6"],
  ] as const;
/** A tuft of leaves on the branch: where, and which way it points. */
export type Tuft = readonly [at: Pt, turn: number, size?: number];
export interface WishBamboo {
  /** The branch, from its cut end to its drooping tip. */
  run: readonly Pt[];
  /** Its joints. */
  joints: readonly Pt[];
  tufts: readonly Tuft[];
  /** Each strip's thread hangs from here, this long. */
  strips: readonly (readonly [at: Pt, thread: number])[];
  ink: string;
}
const leaf = (turn: number, long: number, ink: string) =>
  group(
    path(
      `M0 0Q-3.4 ${-long * 0.36} 0 ${-long}Q3.4 ${-long * 0.36} 0 0Z`,
      LEAF.base,
      ` stroke="${ink}" stroke-width="1.5"`,
    ) + flat(`M0 -1Q2.4 ${-long * 0.36} 0 ${-long + 1.4}Z`, LEAF.lit, 0.9),
    `rotate(${turn})`,
  );
const tuft = ([[x, y], turn, size = 1]: Tuft, ink: string) =>
  group(
    [
      [-46, 11],
      [40, 12],
      [-4, 15],
    ]
      .map(([way, long]) => leaf(way, long, ink))
      .join(""),
    `translate(${x} ${y}) rotate(${turn}) scale(${size})`,
  );
const strip = (
  [[x, y], thread]: WishBamboo["strips"][number],
  i: number,
  ink: string,
) => {
  const [lit, base] = PAPER[i % PAPER.length],
    top = y + thread;
  return (
    line(`M${x} ${y}V${top + 1}`, "#ffffff", 0.9) +
    path(
      `M${x - 3.9} ${top}H${x + 3.9}V${top + 19}H${x - 3.9}Z`,
      base,
      ` stroke="${ink}" stroke-width="1.5"`,
    ) +
    flat(`M${x - 3.1} ${top + 0.8}H${x + 0.7}V${top + 18.2}H${x - 3.1}Z`, lit) +
    dot(x, top + 2.6, 0.9, 0.9, ink)
  );
};
export const wishBamboo = ({ run, joints, tufts, strips, ink }: WishBamboo) => {
  const d = smooth(run, false);
  return (
    line(d, ink, 6) +
    line(d, CULM.base, 3.4) +
    line(d, CULM.lit, 1.1, 0.9) +
    joints
      .map(([x, y]) => dot(x, y, 2.6, 2.6, ink) + dot(x, y, 1.6, 1.6, CULM.lit))
      .join("") +
    tufts.map((one) => tuft(one, ink)).join("") +
    strips.map((one, i) => strip(one, i, ink)).join("")
  );
};
