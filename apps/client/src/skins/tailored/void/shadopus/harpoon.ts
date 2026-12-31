import { flat, group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import { plate, rivets } from "../../armor/steel";
import { livingLight } from "../../glow";
import type { Kit, Piece, TailorView } from "../../types";
import { CHITIN, INK } from "./chitin";

/**
 * Long Patience, its harpoon: a whaler's iron with barbs that swing out, more
 * of them at each stage, its line wound under the head.
 */
const BARB = "M3 0Q12 -1 17 10Q9 6 3 9Z";
const barbs = (k: Kit, i: number, y: number) =>
  group(
    plate(
      k,
      `bl${i}`,
      BARB.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${-x} ${y}`),
      CHITIN,
      {
        span: [-16, 0, -2, 8],
        rim: 1,
      },
    ) + plate(k, `br${i}`, BARB, CHITIN, { span: [2, 0, 16, 8], rim: 1 }),
    `translate(0 ${y})`,
  );
const head = (k: Kit, stage: number) =>
  Array.from({ length: stage }, (_, i) => barbs(k, i, -14 + i * 11)).join("") +
  plate(
    k,
    "iron",
    `M0 -46Q10 -32 8 -14L4 ${stage * 11 - 6}H-4L-8 -14Q-10 -32 0 -46Z`,
    CHITIN,
    { span: [-8, -20, 8, -18], rim: 1.5 },
  ) +
  livingLight(
    line("M0 -35Q4.4 -28 3.6 -16L0 -8L-3.6 -16Q-4.4 -28 0 -35Z", INK, 2.6) +
      flat(
        "M0 -35Q4.4 -28 3.6 -16L0 -8L-3.6 -16Q-4.4 -28 0 -35Z",
        CHITIN.rune,
      ) +
      flat("M0 -29Q2 -24 1.6 -17L0 -13L-1.6 -17Q-2 -24 0 -29Z", CHITIN.hot),
    CHITIN.rune,
  ) +
  rivets(CHITIN, [[0, 0]], 1.5);
/**
 * The line: wound round the haft, one loop of it hanging, `way` of the haft (1
 * or -1): the side that is down as it is held.
 */
const wound = (y: number, way: number) => {
  const turns = [0, 4, 8, 12]
      .map((v) => `M-4.4 ${y + v + 1.6}L4.4 ${y + v - 1.6}`)
      .join(""),
    loop = `M${way * 3} ${y + 12}Q${way * 15} ${y + 18} ${way * 10} ${y + 30}Q${way * 5} ${y + 38} ${way} ${y + 28}`;
  return (
    line(loop, INK, 4.6) +
    line(loop, "#d9b9cf", 2.2) +
    line(turns, INK, 5.6) +
    line(turns, "#d9b9cf", 2.8)
  );
};
const HELD: Record<
  TailorView["dir"],
  {
    at: readonly [number, number];
    lean: number;
    up: number;
    down: number;
    size?: number;
  }
> = {
  down: { at: [50, 127], lean: -23, up: 56, down: 40 },
  up: { at: [150, 127], lean: 23, up: 56, down: 40 },
  left: { at: [64, 131], lean: -80, up: 36, down: 40, size: 0.8 },
};
export const harpoon =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const { at, lean, up, down, size = 1 } = HELD[dir],
      haft = `M0 ${down}V${-up}`;
    return heldUp(
      group(
        line(haft, INK, 7.4) +
          line(haft, "#5a4560", 4.4) +
          line(`M-1 ${down}V${-up}`, "#b79ac0", 1.2, 0.8) +
          plate(k, "butt", `M-4.4 ${down - 4}H4.4L0 ${down + 10}Z`, CHITIN, {
            span: [-4, down, 4, down + 1],
            rim: 0.9,
          }) +
          wound(-up + 14, dir === "left" ? -1 : 1) +
          group(head(k, stage), `translate(0 ${-up}) scale(${size})`),
        `translate(${at.join(" ")}) rotate(${lean})`,
      ),
    );
  };
