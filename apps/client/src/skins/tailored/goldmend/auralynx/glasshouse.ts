import { mixHex } from "../../../../champion-markings";
import { flat, group, line, type Pt } from "../../../../champion-redesign/kit";
import type { Kit, TailorView } from "../../types";
import { gloss, goldLine, goldRod, goldwork } from "../../vestment/porcelain";
import { hue, lozenge } from "./glass";
import { INK, WARE } from "./ware";

/**
 * The roof of a glasshouse for a hat: colored panes between gold ribs, coming
 * up to a small lantern room with a carrying ring. The ears stand behind it.
 */
const EAVES: readonly Pt[] = [
  [61, 75],
  [73, 70],
  [90, 67],
  [110, 67],
  [127, 70],
  [139, 75],
];
/** Where the ribs end, round the foot of the lantern room. */
const TOP: readonly Pt[] = [
  [-12, 49],
  [-9, 47.6],
  [-3.4, 47],
  [3.4, 47],
  [9, 47.6],
  [12, 49],
];
/** The panes from the viewer's left: no yellow, which the gold would eat. */
const COLORS = [0, 5, 4, 3, 1].map(hue);
const p = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
/** A rib from the eaves up, hollow as a tent's. */
const rib = ([x, y]: Pt, [tx, ty]: Pt) =>
  `Q${p([tx + (x - tx) * 0.36, ty + (y - ty) * 0.72])} ${p([tx, ty])}`;
const roof = (k: Kit, middle: number, back: boolean) => {
  const top = TOP.map(([x, y]): Pt => [x + middle, y]),
    ribs = EAVES.map((foot, i) => `M${p(foot)}${rib(foot, top[i]!)}`);
  const pane = (i: number) => {
    const [a, b] = [EAVES[i]!, EAVES[i + 1]!],
      [ta, tb] = [top[i]!, top[i + 1]!];
    const down = p([
      tb[0] + (b[0] - tb[0]) * 0.36,
      tb[1] + (b[1] - tb[1]) * 0.72,
    ]);
    return `M${p(a)}${rib(a, ta)}L${p(tb)}Q${down} ${p(b)}Z`;
  };
  const edge = `M${p(EAVES[0]!)}${rib(EAVES[0]!, top[0]!)}L${p(top[5]!)}Q${p([top[5]![0] + (EAVES[5]![0] - top[5]![0]) * 0.36, top[5]![1] + (EAVES[5]![1] - top[5]![1]) * 0.72])} ${p(EAVES[5]!)}Q100 60 ${p(EAVES[0]!)}Z`;
  return k.form(
    edge,
    WARE.white,
    [0, 1, 2, 3, 4]
      .map((i) => {
        // From behind, the same panes the other way round.
        const color = COLORS[back ? 4 - i : i]!;
        return flat(
          pane(i),
          k.linear(
            `pane${i}`,
            [0, 48, 0, 76],
            [
              [0, mixHex(color, "#ffffff", 0.72)],
              [0.55, mixHex(color, "#ffffff", 0.2)],
              [1, mixHex(color, INK, i > 2 ? 0.24 : 0.1)],
            ],
          ),
        );
      })
      .join("") +
      gloss(`M${middle - 17} 57Q${middle - 22} 62 ${middle - 28} 65`, 1.8) +
      goldLine(ribs.join(""), 1.7),
  );
};
/** The lantern room: three lit panes, a cap, and the ring it is carried by. */
const room = (k: Kit, stage: number) => {
  const tall = 7 + stage;
  return (
    goldRod(`M-3.6 ${-tall - 8}A3.6 3.6 0 1 1 3.6 ${-tall - 8}`, INK, 3) +
    k.form(
      `M-9.6 0V${-tall}H9.6V0Z`,
      k.linear(
        "room",
        [0, -tall, 0, 0],
        [
          [0, "#ffffff"],
          [1, "#ffe9a6"],
        ],
      ),
      lozenge([0, -tall / 2], 3.4, tall * 0.4, hue(4)) +
        goldLine(`M-4.6 0V${-tall}M4.6 0V${-tall}`, 1.3),
    ) +
    goldwork(
      k,
      "cap",
      `M-13 ${-tall + 1}Q-5 ${-tall - 2} -3 ${-tall - 8}H3Q5 ${-tall - 2} 13 ${-tall + 1}Z`,
      [-10, -tall - 8, 11, -tall],
    ) +
    goldwork(k, "sill", "M-13 -1.6H13V2.6H-13Z", [-12, -1, 12, 3])
  );
};
/** From Stage II a drop of glass stands on each end of the band. */
const ENDS = {
  down: [
    [65, 72.6, -32, 0],
    [135, 72.6, 32, 5],
  ],
  // The same two drops, so they change sides.
  up: [
    [65, 72.6, -32, 5],
    [135, 72.6, 32, 0],
  ],
  left: [
    [65, 73.6, -32, 0],
    [134, 76, 36, 5],
  ],
} as const;
const drops = (dir: TailorView["dir"], stage: number) =>
  stage < 2
    ? ""
    : ENDS[dir]
        .map(([x, y, turn, color]) =>
          group(
            line("M0 -18L4.6 -8L0 1L-4.6 -8Z", INK, 3.4) +
              goldLine("M0 -18L4.6 -8L0 1L-4.6 -8Z", 1.4) +
              lozenge([0, -8.4], 3.8, 8, hue(color)),
            `translate(${x} ${y}) rotate(${turn}) scale(${stage < 3 ? 1 : 1.24})`,
          ),
        )
        .join("");
/** `x`: in profile the lantern room sits before the near ear. */
const MIDDLE = { down: 100, up: 100, left: 90 };
export const glasshouse = (k: Kit, { dir, stage }: TailorView) => {
  const x = MIDDLE[dir];
  return (
    drops(dir, stage) +
    roof(k, x, dir === "up") +
    group(room(k, stage), `translate(${x} 47.4)`)
  );
};
