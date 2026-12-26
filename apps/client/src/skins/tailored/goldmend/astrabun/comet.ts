import { flat, group, line, ribbon } from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailorView } from "../../types";
import { goldLine, tile } from "../../vestment/porcelain";
import { spark, STARLIGHT } from "../../vestment/stars";
import { INK, MIST, SKY, WARE } from "./ware";

/**
 * Stage III: the comet it has been waiting for. It hangs over one shoulder,
 * and its tail sweeps round behind the back and up past the other in three
 * streams of glazed ware. The inner one shows beside the white head, and a white
 * one there read as a second pair of ears.
 */
const STREAMS: readonly {
  spine: Spine;
  look: "sky" | "glaze" | "mist";
}[] = [
  {
    look: "sky",
    spine: [
      [18, 30, 9],
      [19, 98, 14],
      [84, 146, 15],
      [164, 130, 14],
      [201, 58, 2],
    ],
  },
  {
    look: "glaze",
    spine: [
      [22, 26, 9],
      [38, 88, 14],
      [96, 124, 14],
      [160, 100, 13],
      [193, 24, 2],
    ],
  },
  {
    look: "mist",
    spine: [
      [27, 22, 8],
      [58, 74, 13],
      [106, 100, 13],
      [153, 70, 12],
      [181, -4, 2],
    ],
  },
];
const TILES = { sky: SKY, glaze: WARE, mist: MIST };
const along = (spine: Spine, off: number) =>
  // Off to one side of the spine, tapered to both ends as the stream is.
  ribbon(
    spine.map(([x, y, r], i): Spine[number] => {
      const before = spine[Math.max(0, i - 1)]!,
        after = spine[Math.min(spine.length - 1, i + 1)]!,
        dx = after[0] - before[0],
        dy = after[1] - before[1],
        far = Math.hypot(dx, dy);
      return [
        +(x - (dy / far) * r * off).toFixed(1),
        +(y + (dx / far) * r * off).toFixed(1),
        i % 4 ? 1.2 : 0.3,
      ];
    }),
  );
const stream = (
  k: Kit,
  name: string,
  { spine, look }: (typeof STREAMS)[number],
) =>
  tile(k, name, ribbon(spine), TILES[look], {
    span: [30, 20, 190, 110],
    rim: 1.5,
    colored: look !== "mist",
    inner:
      flat(along(spine, 0.3), look === "mist" ? WARE.glaze : WARE.light, 0.7) +
      flat(along(spine, -0.4), "#ffffff", 0.75),
  });
const HEAD =
  "M0 -24Q4 -9 11 -12.6Q9 -5 23 0Q9 5 13 12.6Q5 9 0 24Q-5 9 -13 12.6Q-9 5 -23 0Q-9 -5 -11 -12.6Q-4 -9 0 -24Z";
const nucleus = (k: Kit) =>
  group(
    line(HEAD, INK, 5) +
      flat(
        HEAD,
        k.radial(
          "core",
          [0, 0, 22],
          [
            [0, "#ffffff"],
            [0.4, STARLIGHT],
            [1, "#ffc64a"],
          ],
        ),
      ) +
      goldLine(HEAD, 1.2),
    "translate(24 20) rotate(14) scale(1.3)",
  );
const comet = (k: Kit) =>
  STREAMS.map((one, i) => stream(k, `st${i}`, one)).join("") +
  [
    [184, 92, 5],
    [174, 48, 4.4],
    [190, 132, 4],
    [36, 124, 4.6],
  ]
    .map(([x, y, r]) => spark(x!, y!, r! + 2.4, INK) + spark(x!, y!, r!))
    .join("") +
  nucleus(k);
export const back =
  ({ dir }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? // It streams away behind: its head is the far side of the shoulder.
        group(comet(k), "translate(140 6) scale(.62 .94) translate(-104 0)")
      : fromBehindToo(dir, comet(k));
