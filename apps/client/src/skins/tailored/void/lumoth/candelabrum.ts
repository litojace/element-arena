import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import type { Weapon } from "../../armor/gauntlet";
import { plate, rivets, rune } from "../../armor/steel";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { INK, STEEL, TARNISH } from "./steel";

/**
 * Last Light: the candelabrum it once carried before the dawn, its stem ground
 * to a greatsword. Its branches are the guard; their candles are out, all but
 * one that has never been told.
 */
const BLADE =
  "M-7.4 -26L-8.4 -62L-5.6 -66L-8 -70L-6 -86L0 -98L6 -86L8 -58L5.4 -54L8 -49L7.4 -26Z";
const blade = (k: Kit) =>
  plate(k, "blade", BLADE, STEEL, {
    span: [-8, -80, 9, -30],
    rim: 1.5,
    inner: flat("M0 -98L8 -84V-24H0Z", STEEL.deep, 0.42),
  }) + rune(STEEL, "M0 -36V-80M0 -46L-3.4 -50M0 -56L3.4 -60M0 -66L-3 -70", 1.4);
const candle = (k: Kit, name: string, x: number, y: number, tall: number) =>
  group(
    k.form(
      `M-4 0V${-tall}Q0 ${-tall - 2.4} 4 ${-tall}V0Q4.6 4 2.6 4Q1.4 4 1.4 0Q-1 3 -2 1Q-3 0 -4 0Z`,
      k.linear(
        name,
        [-4, 0, 4, 0],
        [
          [0, "#fff9e2"],
          [0.5, "#e8dab4"],
          [1, "#94825a"],
        ],
      ),
      "",
    ) +
      line(`M0 ${-tall - 1}V${-tall - 4}`, INK, 1.8) +
      plate(k, `${name}c`, "M-6.6 1Q0 4 6.6 1L4 8H-4Z", TARNISH, {
        span: [-6, 0, 6, 8],
        rim: 1,
      }),
    `translate(${x} ${y})`,
  );
const BRANCH = "M0 -20Q13 -14 18 -21Q20.6 -25 20.4 -29";
const branch = (d: string) =>
  line(d, INK, 7.4) +
  line(d, TARNISH.base, 4.4) +
  line(d, TARNISH.edge, 1.2, 0.8);
/** A flame on its wick at (0, 0). */
const flame = (k: Kit, name: string) =>
  dot(0, -5, 8.4, 9, STEEL.rune, 0.28) +
  flat(
    "M0 -18Q6.8 -7 4.8 -2Q3 1.6 0 1.6Q-3 1.6 -4.8 -2Q-5.6 -7 0 -18Z",
    k.radial(
      name,
      [0, -2, 13],
      [
        [0, "#ffffff"],
        [0.4, "#ffe98f"],
        [1, "#ff9d2e"],
      ],
    ),
  );
/** `out` is the side of the candle still lit; the other burns at Stage III. */
const head = (k: Kit, stage: number, out: 1 | -1, lean: number) => {
  const wicks = [
    [20.4 * out, -49],
    [-20.4 * out, -45],
  ].slice(0, stage < 3 ? 1 : 2);
  return (
    blade(k) +
    branch(BRANCH) +
    group(branch(BRANCH), "scale(-1 1)") +
    candle(k, "c1", -20.4 * out, -36, 6) +
    candle(k, "c2", 20.4 * out, -36, 10) +
    livingLight(
      wicks
        .map(([x, y], i) =>
          // A flame stands up whichever way its candle leans.
          group(flame(k, `flame${i}`), `translate(${x} ${y}) rotate(${-lean})`),
        )
        .join(""),
      STEEL.rune,
    ) +
    plate(k, "boss", "M-6 -27H6L5 -12H-5Z", TARNISH, {
      span: [-5, -26, 5, -12],
      rim: 1.1,
    }) +
    rivets(TARNISH, [[0, -20]], 2)
  );
};
const haft = (k: Kit) =>
  line("M0 14V-16", INK, 7.6) +
  line("M0 13V-16", "#5b4a2c", 4.4) +
  line("M-3 -8L3 -11M-3 -3L3 -6M-3 2L3 -1M-3 7L3 4", TARNISH.light, 1.5) +
  plate(k, "pommel", "M0 11L6 17L0 24L-6 17Z", TARNISH, {
    span: [-4, 12, 5, 22],
    rim: 1,
  });
const HELD = {
  down: { at: "translate(62 154)", lean: -42, size: [0.74, 0.86, 0.96] },
  up: { at: "translate(138 154)", lean: 42, size: [0.74, 0.86, 0.96] },
  left: { at: "translate(71 155)", lean: -62, size: [0.68, 0.76, 0.84] },
} as const;
export const lastLight = ({ dir, stage }: TailorView): Weapon => {
  const { at, lean, size } = HELD[dir],
    grip = `${at} rotate(${lean})`;
  return {
    grip,
    held: (k) =>
      heldUp(
        group(
          haft(k) +
            group(
              // The candle that burns is on the outer branch.
              head(k, stage, dir === "up" ? 1 : -1, lean),
              `translate(0 -12) scale(${size[stage - 1]}) translate(0 12)`,
            ),
          grip,
        ),
      ),
  };
};
