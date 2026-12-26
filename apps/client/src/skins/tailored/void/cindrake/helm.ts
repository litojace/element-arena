import {
  dot,
  flat,
  group,
  line,
  mirrored,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { lames, type Lame } from "../../armor/limbs";
import { nicks, plate, rivets, rune } from "../../armor/steel";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { flame, IRON, MOLTEN } from "./iron";

/**
 * Its helm is the crucible itself: an iron pot on its head, with a thick lip,
 * full of a melt that boils over the brow, and its own fire standing in it.
 * Vents glow in the cheek guards; the horns come out at the sides.
 */
const POT = {
  front:
    "M54 94Q53 78 63 67.6L68.6 55Q84 50 100 50Q116 50 131.4 55L137 67.6Q147 78 146 94L145.4 107L137 99.4Q134.8 95 134 90Q132.6 81.6 124 79.6Q100 74.6 76 79.6Q67.4 81.6 66 90Q65.2 95 63 99.4L54.6 107L54 94Z",
  side: "M57.6 84Q58.6 72 67 64L71.6 55Q86 50 101 50Q117 50.4 129 56.4L133 64Q144 76 142.6 94Q143 106 150.6 115Q138.6 122 125 121L112.6 118.6L107 119.6Q112 108 108 99Q101 92 98.6 82.6Q88 76.4 72 79.4Q63.6 80.6 57.6 84Z",
  back: "M54.6 95Q53 78 63 67.6L68.6 55Q84 50 100 50Q116 50 131.4 55L137 67.6Q147 78 145.4 95Q145.4 106 141 111Q120 119 100 119Q80 119 59 111Q54.6 106 54.6 95Z",
};
/** Its lip: a heavy ring round the mouth of the pot. */
const LIP = {
  front:
    "M65.6 49.6Q100 41 134.4 49.6Q137 54 134.8 59.6Q100 68 65.2 59.6Q63 54 65.6 49.6Z",
  side: "M68 49.6Q99 41.4 131.6 49.8Q134 54.6 132 60Q100 67.6 67.6 59.6Q65.6 54.6 68 49.6Z",
};
const BROW = {
  front:
    "M57.4 84Q59.6 73 70 71Q100 65 130 71Q140.4 73 142.6 84L135 90Q133 81.4 124 79.6Q100 74.6 76 79.6Q67 81.4 65 90Z",
  side: "M57 85Q58 76 66 72.6Q86 66.4 104 76.6L98.8 84Q87 76.6 72 79.4Q63 80.8 57 85Z",
};
/** What boils over: runs of melt from the lip, one more at each stage. */
const RUNS = {
  front: [
    "M77.4 47Q76.6 62 79 71Q82.6 77 85.4 70.6Q86 63 88 62.6Q91.4 63.4 92.4 57.6Q93 51 92 45Q84 44.4 77.4 47Z",
    "M111 45Q111 60 113 67.4Q116.6 71 119 65Q120.6 54 121 46.6Q116 44.4 111 45Z",
    "M98.6 44.4Q98 68 100.6 79Q104 85 107 78Q109.4 62 108 44.8Q103 43.6 98.6 44.4Z",
  ],
  side: [
    "M77.4 47Q76.6 62 79 71Q82.6 77 85.4 70.6Q86 63 88 62.6Q91.4 63.4 92.4 57.6Q93 51 92 45Q84 44.4 77.4 47Z",
    "M69 49Q67 60 69.4 67Q72.6 70.6 75 65Q76 56 76 47.6Q72 47.4 69 49Z",
    "M100 44.6Q99 60 101.6 69Q105 74 108 67Q109.6 56 108.6 45Q104 43.8 100 44.6Z",
  ],
} as const;
/** The light that slides down each run. */
const GLEAMS = {
  front: [
    "M80.6 49Q80 58 81.2 64",
    "M113.6 48Q113.6 56 114.4 61",
    "M101 47.6Q101 62 102 70",
  ],
  side: [
    "M80.6 49Q80 58 81.2 64",
    "M70.6 51Q70 57 70.8 61",
    "M102.4 47.6Q102 56 102.8 62",
  ],
} as const;
const melt = (k: Kit, side: boolean, stage: number) => {
  const runs = RUNS[side ? "side" : "front"].slice(0, stage).join("");
  return (
    path(
      runs,
      k.linear(
        "melt",
        [0, 44, 0, 80],
        [
          [0, "#fff3c0"],
          [0.28, "#ffc95a"],
          [0.62, "#ff8a34"],
          [1, IRON.rune],
        ],
      ),
      ' stroke-width="1.8"',
    ) +
    flat(runs, MOLTEN, 0.35) +
    line(
      GLEAMS[side ? "side" : "front"].slice(0, stage).join(""),
      "#fffbe6",
      1.5,
      0.9,
    )
  );
};
/** Two slots in the cheek guard with the fire showing. */
const VENTS = "M57.4 91.4L62.4 90.6M57 97.2L61.4 96.4";
const lip = (k: Kit, side: boolean) =>
  plate(k, "lip", LIP[side ? "side" : "front"], IRON, {
    span: [66, 44, 130, 64],
    rim: 1.6,
    inner: nicks(IRON, "M112 50l5 1M88 62l4 1"),
  });

const helm =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    if (dir === "left")
      return (
        plate(k, "pot", POT.side, IRON, {
          span: [72, 52, 132, 116],
          inner:
            line("M76 74Q92 62 118 66", IRON.edge, 2.6, 0.3) +
            line("M105 98Q127 108 146 104", IRON.deep, 3) +
            line("M105 99.4Q127 109.4 146 105.4", IRON.light, 1.1, 0.7) +
            nicks(IRON, "M128 80l4 3M132 78l2 2"),
        }) +
        rune(IRON, "M118 84L127 87M117.4 90.6L126 93.6", 1.6) +
        rivets(IRON, [
          [113, 112.6],
          [138, 113],
        ]) +
        plate(k, "brow", BROW.side, IRON, {
          span: [58, 70, 100, 86],
          rim: 1.3,
        }) +
        rivets(
          IRON,
          [
            [66, 77],
            [94, 77],
          ],
          1.8,
        ) +
        lip(k, true) +
        melt(k, true, stage)
      );
    if (dir === "up")
      return (
        [
          "M56 111Q100 131 144 111L148 118.6Q100 139 52 118.6Z",
          "M57 104.6Q100 124 143 104.6L145.6 113Q100 133 54.4 113Z",
        ]
          .map((d, i) =>
            plate(k, `neck${i}`, d, IRON, {
              span: [60, 106, 134, 128],
              rim: 1.3,
            }),
          )
          .join("") +
        plate(k, "pot", POT.back, IRON, {
          span: [66, 54, 134, 118],
          inner:
            line("M55 84Q100 96 145 84", IRON.deep, 3) +
            line("M55 85.4Q100 97.4 145 85.4", IRON.light, 1.1, 0.7) +
            nicks(IRON, "M72 76l4 -3M76 79l3 -2M126 104l5 -2"),
        }) +
        rune(IRON, "M86 101L82 109M100 103V111M114 101L118 109", 1.8) +
        rivets(
          IRON,
          [
            [66, 94],
            [134, 94],
            [83, 80],
            [117, 80],
          ],
          1.8,
        ) +
        lip(k, false) +
        melt(k, false, stage)
      );
    const temple: readonly Pt[] = [
      [64, 80.4],
      [136, 80.4],
      [78, 74.4],
      [122, 74.4],
    ];
    return (
      plate(k, "pot", POT.front, IRON, {
        span: [66, 52, 134, 112],
        inner: nicks(IRON, "M126 64l4 3M130 63l2 2"),
      }) +
      rune(IRON, VENTS, 1.5) +
      mirrored(rune(IRON, VENTS, 1.5)) +
      plate(k, "brow", BROW.front, IRON, {
        span: [60, 68, 134, 90],
        rim: 1.3,
      }) +
      rivets(IRON, temple, 1.8) +
      lip(k, false) +
      melt(k, false, stage)
    );
  };

/** The fire standing in the pot; it grows with the stage. */
const FIRE = {
  front: [
    "M72 62Q60 47 69 32Q74 39 80 41Q79 23 97 8.6Q96 21 105 28.6Q111 22 110 14Q127 28 122.6 43Q128 41 130.4 34Q139 50 128 62Z",
    "M80 62Q72 52 78 43Q83 48 88 48Q88 35 98.6 25Q99 35 106 41Q111 39 112.6 32Q120 43 115.6 52Q120 51 122.4 47Q125 55 120 62Z",
  ],
  side: [
    "M70 62Q60 48 71 34Q74 41 81 42.6Q82 22 105 8.6Q103 20 112 29Q121 27 133 16Q136 30 129 41Q138 41 147 34Q145 53 130 62Z",
    "M80 62Q74 52 82 45Q86 50 91 50Q93 35 105.6 25Q105 36 113 41.6Q120 39 125.6 33Q126.6 44 121 50.6Q128 51 133 47Q131 57 124 62Z",
  ],
} as const;
const GROWN = [0.74, 0.88, 1] as const;
const blaze =
  ({ dir, stage }: TailorView) =>
  (k: Kit) =>
    group(
      flame(k, "blaze", FIRE[dir === "left" ? "side" : "front"], [62, 12]),
      `translate(100 62) scale(${(1 + GROWN[stage - 1]) / 2} ${GROWN[stage - 1]}) translate(-100 -62)`,
    );

/** Its own horn, from the root to the tip (champion-redesign/plush/cindrake.ts). */
const HORN: Spine = [
  [124, 78, 6],
  [136, 71, 9.6],
  [145, 59, 8.6],
  [149.6, 48, 5.6],
  [151, 41, 1.6],
];
/** Iron rings shrunk on the horns: one, two, then a whole sheath. */
const RINGS: readonly Lame[] = [
  { from: 0.24, to: 0.42, ease: [1.6, 1.8], rivet: true },
  { from: 0.5, to: 0.64, ease: [1.2, 1.4] },
  { from: 0.7, to: 0.99, ease: [1.2, 0.9] },
];
const rings = (k: Kit, name: string, stage: number) =>
  lames(k, name, HORN, RINGS.slice(0, stage), IRON);
const ROOT: Spine = [
  [115, 81, 9],
  [122, 78, 12],
  [131.6, 73, 12.4],
];
/** In profile the near horn's root shows: an iron socket on the pot holds it. */
const socket = (k: Kit) =>
  lames(k, "socket", ROOT, [{ from: 0, to: 1, ease: [0, 0] }], IRON);

/**
 * The pot is drawn on the head itself; its fire stands behind it on the
 * crest's own layer, and the horns keep theirs.
 */
export const headgear = (view: TailorView): TailoredLayers => {
  const side = view.dir === "left";
  const near = (k: Kit) =>
    group(socket(k) + rings(k, "near", view.stage), "translate(-17 -8)");
  // From the front the crest's layer lies over the head: there the fire goes
  // behind it, with the horns.
  const front = view.dir === "down";
  return {
    ...(!front && { flame: { over: blaze(view) } }),
    head: {
      ...(view.dir === "up"
        ? { keep: "" }
        : { faceLight: (k: Kit) => firelight(k, side) }),
      over: (k) => (view.dir === "up" ? "" : shade(side)) + helm(view)(k),
    },
    ...(side
      ? { ears: { over: near } }
      : {
          earFar: {
            ...(front && { under: blaze(view) }),
            over: (k) =>
              rings(k, "r", view.stage) + mirrored(rings(k, "l", view.stage)),
          },
        }),
  };
};
/**
 * The crucible's own light on the face under it: round both eyes, so their
 * sockets don't sink into the dark, and on the muzzle.
 */
const firelight = (k: Kit, side: boolean) => {
  const glow = (name: string, x: number, y: number, r: number, power: number) =>
    dot(
      x,
      y,
      r,
      r,
      k.radial(
        name,
        [x, y, r],
        [
          [0, "#ff9a58", power],
          [0.6, "#e8683a", power * 0.62],
          [1, "#c04a2a", 0],
        ],
      ),
    );
  return side
    ? glow("fe", 78, 93, 22, 0.8) + glow("fm", 68, 107, 14, 0.62)
    : glow("fl", 80, 93, 21, 0.8) +
        glow("fr", 120, 93, 21, 0.8) +
        glow("fm", 100, 110, 20, 0.62);
};
/** The shade the brow throws on the face under it. */
const shade = (side: boolean) =>
  flat(
    side
      ? "M58 84Q80 76 98 82L103 92Q90 82 60 90Z"
      : "M65 92Q65 82 76 79Q100 74 124 79Q135 82 135 92Q128 84 118 84Q100 80 82 84Q72 84 65 92Z",
    IRON.deep,
    0.4,
  );
