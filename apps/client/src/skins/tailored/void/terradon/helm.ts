import {
  alongSpine,
  flat,
  group,
  line,
  mirrored,
  ribbon,
} from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { nicks, opening, plate, rivets, rune } from "../../armor/steel";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { courses, merlons, shard, STEEL, type Shard } from "./stone";

/**
 * Its helm is a keep: a round tower with battlements on a great helm, an arrow
 * slit lit from inside, obsidian grown out of the top of it, and a ram's two
 * horns to open other people's gates.
 */
const HELM = {
  down: "M53.6 94Q52.6 77 63 66L70 56Q84 51 100 51Q116 51 130 56L137 66Q147.4 77 146.4 94L145.6 108L137 100Q134.8 95 134 90Q132.6 81.6 124 79.6Q100 74.6 76 79.6Q67.4 81.6 66 90Q65.2 95 63 100L54.4 108Z",
  left: "M57.6 84Q58.6 72 67 64L73 56Q86 51 101 51Q117 51.4 129 57L134 64.6Q145 76 143.4 94Q144 106 151.4 115Q138.6 122 125 121L112.6 118.6L107 119.6Q112 108 108 99Q101 92 98.6 82.6Q88 76.4 72 79.4Q63.6 80.6 57.6 84Z",
  up: "M54 95Q52.6 77 63 66L70 56Q84 51 100 51Q116 51 130 56L137 66Q147.4 77 146 95Q146 106 141.4 112Q120 122 100 122Q80 122 58.6 112Q54 106 54 95Z",
};
const BROW = {
  down: "M56.6 86Q58.6 72 70 70Q100 63 130 70Q141.4 72 143.4 86L135 91Q133 81.4 124 79.6Q100 74.6 76 79.6Q67 81.4 65 91Z",
  left: "M56 86Q57 75.6 66 72Q87 65.4 105 76L99 84Q87 76.6 72 79.4Q63 80.8 56 86Z",
};
/** The tower on it, a little narrower at the foot than at the battlements. */
const TOWER = `${merlons([71, 37], 58, 4, 10)}L126 57Q100 63 74 57Z`;
const tower = (k: Kit, side: boolean, back: boolean) =>
  plate(k, "tower", TOWER, STEEL, {
    span: [74, 34, 126, 58],
    rim: 1.5,
    inner: courses([70, 41, 60, 20], 6.6, 1.6),
  }) +
  (back
    ? ""
    : group(
        opening(
          k,
          "slit",
          STEEL,
          "M0 -9Q2.4 -7 2.2 -3L3.6 7H-3.6L-2.2 -3Q-2.4 -7 0 -9Z",
          [0, 0, 9],
        ),
        side ? "translate(90 49) scale(.76 1)" : "translate(100 49)",
      ));
/** What grows out of the tower, one stage's worth after another. */
const GROWTH: readonly Shard[] = [
  { x: 92, y: 38, tall: 22, half: 6, turn: -10 },
  { x: 109, y: 38, tall: 16.6, half: 5.4, turn: 13 },
  { x: 101, y: 39, tall: 30, half: 6.8, turn: 2 },
  { x: 82, y: 39, tall: 19, half: 5, turn: -23 },
  { x: 119, y: 39, tall: 21, half: 5, turn: 25 },
];
const growth = (k: Kit, stage: number) =>
  GROWTH.slice(0, [2, 3, 5][stage - 1])
    .map((one, i) => shard(k, `gr${i}`, one))
    .reverse()
    .join("");

/** A ram's horn, ringed, once round and out: it stands clear of the cheeks. */
const HORN: Record<"round" | "left", Spine> = {
  round: [
    [66, 66, 10],
    [50, 54, 10.4],
    [33, 60, 9.6],
    [25, 77, 8.6],
    [31, 94, 7.2],
    [43, 98, 5],
    [50, 90, 1.6],
  ],
  left: [
    [104, 66, 10],
    [121, 57, 10.6],
    [137, 67, 10],
    [140, 85, 9],
    [128, 97, 7.6],
    [114, 92, 5.4],
    [115, 82, 1.6],
  ],
};
const horn = (k: Kit, name: string, cut: keyof typeof HORN) => {
  const spine = HORN[cut],
    rings = alongSpine(spine, 13, [0.1, 0.86])
      .map(({ x, y, half, dx, dy }) => {
        const [a, b] = [-dy * half, dx * half];
        return `M${(x + a).toFixed(1)} ${(y + b).toFixed(1)}Q${(x + dx * 4.4).toFixed(1)} ${(y + dy * 4.4).toFixed(1)} ${(x - a).toFixed(1)} ${(y - b).toFixed(1)}`;
      })
      .join("");
  return (
    plate(k, name, ribbon(spine), STEEL, {
      span: cut === "left" ? [104, 50, 142, 98] : [28, 48, 56, 100],
      rim: 1.5,
      inner: line(rings, STEEL.deep, 3) + line(rings, STEEL.light, 1, 0.6),
    }) + rivets(STEEL, [cut === "left" ? [107, 66.6] : [64, 66]], 2.6)
  );
};
const horns = (k: Kit) =>
  horn(k, "hl", "round") + mirrored(horn(k, "hr", "round"));

/** Its mark, on the back: a small keep, the gate open. */
const KEEP_MARK =
  "M91 97V80H95.6V84.6H97.8V80H102.2V84.6H104.4V80H109V97H104V92Q100 87 96 92V97Z";
const helm =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    const back = dir === "up",
      side = dir === "left";
    const nape = back
      ? "M55.6 100Q100 120 144.4 100"
      : side
        ? "M106 100Q127 110 146 106"
        : "";
    return (
      // It leans the other way from behind: it is the same glass.
      (back ? mirrored(growth(k, stage)) : growth(k, stage)) +
      plate(k, "helm", HELM[dir], STEEL, {
        span: side ? [72, 54, 134, 116] : [66, 54, 136, 114],
        rim: 1.6,
        inner:
          (nape &&
            line(nape, STEEL.deep, 3) +
              group(line(nape, STEEL.light, 1.1, 0.7), "translate(0 1.6)")) +
          nicks(STEEL, back ? "M74 82l4 -3M122 90l5 -2" : "M126 66l4 3"),
      }) +
      (back
        ? rune(STEEL, KEEP_MARK, 1.7)
        : plate(k, "brow", BROW[side ? "left" : "down"], STEEL, {
            span: side ? [58, 70, 100, 86] : [60, 68, 134, 90],
            rim: 1.4,
          }) +
          rivets(
            STEEL,
            side
              ? [
                  [67, 76.4],
                  [84, 73],
                ]
              : [
                  [72, 75.4],
                  [86, 72.6],
                  [114, 72.6],
                  [128, 75.4],
                ],
            1.8,
          )) +
      tower(k, side, back) +
      flat("M74 57Q100 63 126 57L130 60Q100 68 70 60Z", STEEL.deep, 0.4) +
      (side ? horn(k, "hn", "left") : horns(k))
    );
  };
export const headgear = (view: TailorView): TailoredLayers => ({
  head: { ...(view.dir === "up" && { keep: "" }), over: helm(view) },
  // Its sprout sleeps under the tower.
  flame: { keep: "" },
});
