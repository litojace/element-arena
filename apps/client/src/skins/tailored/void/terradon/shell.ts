import { group, line, mirrored } from "../../../../champion-redesign/kit";
import { opening, plate, rivets } from "../../armor/steel";
import { fromBehindToo } from "../../pair";
import type { Kit, TailoredLayer, TailorView } from "../../types";
import { courses, INK, merlons, shard, STEEL, type Shard } from "./stone";

/**
 * Its shell is the wall itself: a round bastion with battlements and a gate
 * let down in it. Stage II builds a turret at each corner; at Stage III
 * obsidian bursts up through the wall, higher than the helm. Side on, the wall
 * goes on under the body: pulled in (Shell Up), it stands there alone.
 */
const WALL = {
  round: `M56 140L${merlons([60, 101], 80, 5, 9).slice(1)}L144 140Q144 158 128 163Q100 169 72 163Q56 158 56 140Z`,
  left: `M84 142L${merlons([87, 105], 72, 4, 9).slice(1)}Q167 122 168 142Q166 158 152 163Q126 169 100 163Q86 158 84 142Z`,
};
const GATE = {
  arch: "M-15 20V-4Q-15 -20 0 -22Q15 -20 15 -4V20Z",
  bars: "M-8 -20V20M0 -22V20M8 -20V20M-15 -8H15M-15 2H15M-15 12H15",
};
const gate = (k: Kit) =>
  plate(k, "arch", "M-20 21V-5Q-20 -26 0 -28Q20 -26 20 -5V21Z", STEEL, {
    span: [-18, -24, 18, 20],
    rim: 1.5,
  }) +
  opening(k, "gate", STEEL, GATE.arch, [0, 6, 26]) +
  k.cut(
    line(GATE.bars, INK, 4.6) + line(GATE.bars, STEEL.light, 1.4, 0.8),
    GATE.arch,
  );
const wall = (k: Kit, cut: keyof typeof WALL) =>
  plate(k, "wall", WALL[cut], STEEL, {
    span: cut === "left" ? [88, 98, 166, 160] : [62, 98, 140, 160],
    rim: 1.6,
    inner: courses(
      cut === "left" ? [82, 111, 88, 54] : [54, 111, 92, 54],
      9,
      2.4,
    ),
  }) +
  (cut === "left"
    ? group(gate(k), "translate(145 140) rotate(3) scale(.6 .86)")
    : group(gate(k), "translate(100 141)"));

/** A corner turret, its foot corbelled out of the wall; `x` its middle. */
const turret = (k: Kit, name: string, x: number, top: number) =>
  group(
    plate(k, `${name}f`, "M-11 58H11L4 73Q0 76 -4 73Z", STEEL, {
      span: [-9, 58, 9, 74],
      rim: 1.2,
    }) +
      plate(k, `${name}s`, "M-10.6 12H10.6L11.6 59H-11.6Z", STEEL, {
        span: [-10, 12, 11, 40],
        rim: 1.3,
        inner: courses([-13, 21, 26, 40], 8, 1),
      }) +
      plate(k, `${name}t`, `${merlons([-14, 5], 28, 3, 8)}L12 15H-12Z`, STEEL, {
        span: [-12, 0, 13, 14],
        rim: 1.3,
      }) +
      opening(
        k,
        `${name}o`,
        STEEL,
        "M-2.4 27Q0 23 2.4 27V41H-2.4Z",
        [0, 33, 9],
      ) +
      rivets(
        STEEL,
        [
          [-8, 62],
          [8, 62],
        ],
        1.3,
      ),
    `translate(${x} ${top})`,
  );
const SPIRES: Record<"round" | "left", readonly Shard[]> = {
  round: [
    { x: 150, y: 128, tall: 156, half: 15, turn: 15 },
    { x: 152, y: 130, tall: 88, half: 12, turn: 35 },
    { x: 136, y: 116, tall: 88, half: 10, turn: 5 },
  ],
  left: [
    { x: 152, y: 128, tall: 128, half: 14, turn: 19 },
    { x: 156, y: 134, tall: 76, half: 11, turn: 44 },
    { x: 142, y: 118, tall: 92, half: 8.4, turn: 8 },
  ],
};
const spires = (k: Kit, name: string, cut: "round" | "left") =>
  SPIRES[cut].map((one, i) => shard(k, `${name}${i}`, one)).join("");

export const shell = ({ dir, stage }: TailorView): TailoredLayer => ({
  keep: "",
  over: (k) => {
    if (dir === "left")
      return (
        (stage < 3 ? "" : spires(k, "sp", "left")) +
        wall(k, "left") +
        (stage < 2 ? "" : turret(k, "tn", 165, 84))
      );
    const corner = (name: string) =>
      (stage < 3 ? "" : spires(k, `${name}s`, "round")) +
      (stage < 2 ? "" : turret(k, name, 158, 82));
    return fromBehindToo(
      dir,
      corner("r") + mirrored(corner("l")) + wall(k, "round"),
    );
  },
});
