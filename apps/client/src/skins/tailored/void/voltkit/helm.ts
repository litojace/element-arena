import {
  flat,
  group,
  line,
  mirrored,
  type Pt,
} from "../../../../champion-redesign/kit";
import { nicks, opening, plate, rivets, rune } from "../../armor/steel";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { crestFlame, plume } from "./plume";
import { STORM } from "./steel";

/**
 * An open sallet: a skull under a raised comb, a brow band riveted on, short
 * cheek guards that leave the blush bare, and a neck of two lames. Where the
 * storm struck it, lightning is burnt into the steel, branch by branch, and
 * still glows. The ears come out of it.
 */
const FRONT =
  "M53.6 94Q52 73 64.6 61.6Q78 48 100 48Q122 48 135.4 61.6Q148 73 146.4 94L145.6 106L137.4 98.4Q135.8 93 135 88Q134.4 80.4 127 77.6Q117 75 107.6 79.4L100 89L92.4 79.4Q83 75 73 77.6Q65.6 80.4 65 88Q64.2 93 62.6 98.4L54.4 106L53.6 94Z";
const SIDE =
  "M58.6 83Q61 65 73 56Q86 48 101 48Q125.6 48.4 137.4 66Q145 79 143.6 93Q144 105 152.4 113.4Q140 121.4 126 121L113.6 118.4L107.6 119.6Q112.4 108 108.4 99Q101 92.4 97.6 82.6Q86 74.6 71 78.4Q63 79.6 58.6 83Z";
const BACK =
  "M54 95Q52 73 64.6 61.6Q78 48 100 48Q122 48 135.4 61.6Q148 73 146 95Q146 106 141 111Q120 119 100 119Q80 119 59 111Q54 106 54 95Z";
/** The lames that guard the neck, from behind: lowest first. */
const NECK = [
  "M56 111Q100 131 144 111L148 118.6Q100 139 52 118.6Z",
  "M57 104.6Q100 124 143 104.6L145.6 113Q100 133 54.4 113Z",
];
/** The same two in profile. */
const NECK_SIDE = [
  "M107.4 103Q128 114 147 107.6L153 113.6Q140 122 126 121.4L113.6 118.8L107.4 120Q110.6 111 107.4 103Z",
  "M101.6 93.4Q124 104.6 144.6 98L147.6 107.8Q128 114.6 108.4 106Q107 98 101.6 93.4Z",
];
/** The raised comb over the crown, and in profile down to the nape. */
const COMB = {
  front: "M94.4 45Q100 40.6 105.6 45L106.4 73L100 85L93.6 73Z",
  side: "M69 62Q82 43.4 102 42Q131 42.6 143.4 66Q147.4 77 145.6 89L139 82Q138.4 73 133 66Q121 50.4 101 50Q86 50.4 74.6 61Z",
  up: "M93.4 46Q100 40.6 106.6 46L108 84L104.4 110H95.6L92 84Z",
};
/** Lightning burnt into the dome: one half from the front and from behind. */
const STRUCK = {
  front: "M109 51L118 56L115 61L130 68M118 56L126 56",
  side: "M125 69L115 78L124 83L115 95M124 83L137 88L133 96M115 78L107 79",
  up: "M111 64L124 71L118 80L133 89L127 100M124 71L137 73M118 80L113 90",
};
const BROW = {
  front:
    "M65.6 88Q66.4 80.6 73 78Q84 75 92.6 79.6L100 89.6L107.4 79.6Q116 75 127 78Q133.6 80.6 134.4 88L141.6 80Q138 70.6 127.6 68Q113 65 100 71Q87 65 72.4 68Q62 70.6 58.4 80Z",
  side: "M58 83.4Q63 79.8 71 78.6Q86 74.8 97.4 82.6L104 77Q88 64.6 70 68.6Q62.6 70.6 59.6 74.6Z",
};
/**
 * The crown of blades: where each stands, its height and lean. The outer pair
 * comes at Stage II, the tall inner one at Stage III.
 */
const CROWN: readonly (readonly [
  x: number,
  y: number,
  tall: number,
  lean: number,
])[] = [
  [74, 62, 20, -9],
  [126, 62, 20, 9],
  [85, 57, 27, -5],
  [115, 57, 27, 5],
];
/** The near half of that crown, in profile, before the ear. */
const CROWN_SIDE: typeof CROWN = [
  [80, 58, 19, -8],
  [92, 54, 27, -5],
];
const blade = (k: Kit, i: number, [x, y, tall, lean]: (typeof CROWN)[number]) =>
  plate(
    k,
    `crown${i}`,
    `M${x - 5.4} ${y + 5}L${x - 5 + lean * 0.5} ${y - tall * 0.5}L${x - 1 + lean * 0.4} ${y - tall * 0.42}L${x + lean} ${y - tall}L${x + 5 + lean * 0.4} ${y - tall * 0.5}L${x + 5.4} ${y + 5}Z`,
    STORM,
    { span: [x - 6, y - tall, x + 6, y], rim: 1.2 },
  );

const gem = (k: Kit, x: number, y: number, narrow = 1, size = 1) =>
  group(
    opening(k, "gem", STORM, "M0 -8L4.6 -1L0 8L-4.6 -1Z", [0, -1, 8]),
    `translate(${x} ${y}) scale(${narrow * size} ${size})`,
  );

/** What stands up behind the helm: the plume, and the crown before it. */
const crest = (view: TailorView) => (k: Kit) => {
  const { dir, stage } = view;
  const blades =
    dir === "left"
      ? CROWN_SIDE.slice(0, stage - 1)
      : CROWN.slice(0, (stage - 1) * 2);
  // From behind the flame runs down the comb, on the helm itself.
  const fire = dir === "up" ? "" : plume(view)(k);
  return fire + blades.map((at, i) => blade(k, i, at)).join("");
};
const helm = (view: TailorView) => (k: Kit) => {
  const { dir, stage } = view;
  if (dir === "left")
    return (
      plate(k, "skull", SIDE, STORM, {
        span: [74, 50, 132, 116],
        inner:
          line("M74 70Q92 52 122 58", STORM.edge, 3, 0.35) +
          nicks(STORM, "M106 66l5 -3M108 70l3 -2"),
      }) +
      rune(STORM, STRUCK.side, 1.5) +
      NECK_SIDE.map((d, i) =>
        plate(k, `neck${i}`, d, STORM, { span: [106, 96, 146, 118], rim: 1.3 }),
      ).join("") +
      rivets(STORM, [
        [113, 113],
        [107.4, 100],
        [141, 103],
      ]) +
      plate(k, "comb", COMB.side, STORM, {
        span: [74, 44, 144, 78],
        rim: 1.2,
      }) +
      plate(k, "brow", BROW.side, STORM, { span: [60, 66, 98, 84], rim: 1.3 }) +
      rivets(STORM, [
        [92, 74.4],
        [82, 72.4],
      ]) +
      gem(k, 67, 72, 0.7, 0.95)
    );
  if (dir === "up")
    return (
      NECK.map((d, i) =>
        plate(k, `neck${i}`, d, STORM, { span: [60, 106, 134, 128], rim: 1.3 }),
      ).join("") +
      plate(k, "skull", BACK, STORM, {
        span: [66, 54, 134, 118],
        inner:
          line("M66 72Q78 56 96 54", STORM.edge, 3, 0.35) +
          nicks(STORM, "M72 92l4 -4M76 95l3 -3M126 100l5 -2"),
      }) +
      rune(STORM, STRUCK.up, 1.6) +
      mirrored(rune(STORM, STRUCK.up, 1.6)) +
      rivets(STORM, [
        [64, 104],
        [80, 110],
        [120, 110],
        [136, 104],
      ]) +
      plate(k, "comb", COMB.up, STORM, { span: [92, 50, 108, 108], rim: 1.2 }) +
      crestFlame(view)(k) +
      rivets(STORM, [[100, 105.4]])
    );
  const temple: readonly Pt[] = [
    [60.6, 92],
    [139.4, 92],
  ];
  return (
    plate(k, "skull", FRONT, STORM, {
      span: [66, 52, 134, 112],
      inner:
        line("M68 68Q78 55 95 52.6", STORM.edge, 3, 0.4) +
        nicks(STORM, "M118 58l5 3M122 57l3 2"),
    }) +
    rune(STORM, STRUCK.front, 1.5) +
    mirrored(rune(STORM, STRUCK.front, 1.5)) +
    plate(k, "comb", COMB.front, STORM, { span: [93, 46, 107, 74], rim: 1.2 }) +
    plate(k, "brow", BROW.front, STORM, { span: [62, 66, 134, 90], rim: 1.3 }) +
    rivets(STORM, temple) +
    rivets(
      STORM,
      [
        [74, 73],
        [126, 73],
        [85, 72],
        [115, 72],
      ],
      1.3,
    ) +
    gem(k, 100, 72, 1, stage === 3 ? 1.24 : 1)
  );
};
/** The shade the brow throws on the face under it. */
const browShade =
  ({ dir }: TailorView) =>
  () =>
    dir === "up"
      ? ""
      : flat(
          dir === "left"
            ? "M60 80Q80 74 100 82L104 92Q90 80 62 86Z"
            : `M64 90Q66 80 74 78Q90 74 100 88Q110 74 126 78Q134 80 136 90Q128 81 118 82Q106 82 100 93Q94 82 82 82Q72 81 64 90Z`,
          STORM.deep,
          0.38,
        );
/** In profile: the steel rim of the port its near ear comes out of. */
const earPort =
  ({ dir }: TailorView) =>
  (k: Kit) =>
    dir === "left"
      ? plate(
          k,
          "port",
          "M98 50.6Q118 51 133.4 67.6L129.4 73Q115 57.6 98 57.4Z",
          STORM,
          {
            span: [98, 50, 130, 72],
            rim: 1.1,
          },
        ) +
        rivets(
          STORM,
          [
            [104, 54.6],
            [116, 58],
            [127, 66.6],
          ],
          1.3,
        )
      : "";

/**
 * The helm is drawn on the head itself, one texture for both, and its crest on
 * the layer behind the head. From behind it hides the whole head.
 */
export const headgear = (view: TailorView): TailoredLayers => ({
  earFar: { over: crest(view) },
  head:
    view.dir === "up"
      ? { keep: "", over: helm(view) }
      : { over: (k) => browShade(view)() + helm(view)(k) },
  ears: { over: earPort(view) },
});
