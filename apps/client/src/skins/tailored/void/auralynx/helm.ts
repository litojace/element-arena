import {
  flat,
  group,
  line,
  mirrored,
  type Pt,
} from "../../../../champion-redesign/kit";
import { nicks, opening, plate, rivets } from "../../armor/steel";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { ghostGlass, littleGhost } from "./ghost";
import { INK, IRON } from "./iron";

/**
 * A helm built like the lantern of a jail: a roof with wide eaves and a ring
 * to carry it by, four posts, and ghost light behind barred glass where the
 * walls are. Its face looks out where the door stands open.
 */
const ROOF = {
  round:
    "M100 38Q107 45 121 50Q138 58 150 74L144.6 81Q124 71 100 71Q76 71 55.4 81L50 74Q62 58 79 50Q93 45 100 38Z",
  left: "M100 36Q107 44 122 50Q140 58 153 77L147.4 83.6Q126 74 100 71.6Q76 70 59 80L55 74Q63 58 78 50Q93 44 100 36Z",
};
/** The band under the eaves, riveted. */
const EAVES = {
  round:
    "M50 74Q74 63.4 100 63.4Q126 63.4 150 74L144.6 81Q124 71 100 71Q76 71 55.4 81Z",
  left: "M55 74Q75 62.6 100 64Q131 66 153 77L147.4 83.6Q126 74 100 71.6Q76 70 59 80Z",
};
const POST = "M52 80L58.6 77Q57 98 62.6 114L56.4 122Q49 102 52 80Z";
/** The walls behind the face, from the side and from behind. */
const WALL = {
  left: "M112 73Q132 74 149.6 84Q149 102 153 117Q138 126 120 123Q125 106 119 90Q116 80 112 73Z",
  up: "M54 80Q100 68 146 80Q146 102 151 116Q127 129 100 129Q73 129 49 116Q54 102 54 80Z",
};
const louvers = (at: readonly Pt[]) =>
  at
    .map(([x, y]) => {
      const d = `M${x - 5} ${y + 2}Q${x} ${y - 1} ${x + 5} ${y - 1}`;
      return line(d, INK, 4) + line(d, IRON.rune, 1.8);
    })
    .join("");
const KEYHOLE = "M-3.4 -3A3.6 3.6 0 1 1 3.4 -3L2 0.4L4 8H-4L-2 0.4Z";
export const keyhole = (k: Kit, name: string, transform: string) =>
  group(opening(k, name, IRON, KEYHOLE, [0, 0, 9]), transform);

/** The ring it is carried by; a ghost flame stands in it at Stage III. */
const HANDLE = "M-6.6 0A6.6 7 0 1 1 6.6 0A6.6 7 0 1 1 -6.6 0Z";
const FLAME =
  "M0 -7Q5 -2 4.4 2Q3 5.4 0 5.4Q-3.6 5.4 -4.4 2Q-4.8 -1 -2.4 -3.4Q-1.4 -2 -.6 -2.6Q.8 -4 0 -7Z";
const finial = (k: Kit, stage: number, x: number) =>
  group(
    (stage < 3 ? "" : ghostGlass(k, "ff", FLAME, [0, 1, 7])) +
      line(HANDLE, INK, 6.4) +
      line(HANDLE, IRON.base, 3.6) +
      line("M-6.4 -2A6.6 7 0 0 1 2 -6.8", IRON.edge, 1.3, 0.9) +
      plate(k, "knob", "M-7 12Q-6 6 0 6Q6 6 7 12Q0 15 -7 12Z", IRON, {
        span: [-6, 6, 6, 13],
        rim: 1,
      }),
    `translate(${x} 30)`,
  );
/** Spikes along the eaves: a pair at Stage II, two at III. */
const SPIKE = "M-4.4 3L0 -17L4.4 3Z";
const SPIKES: Record<"round" | "left", readonly (readonly [...Pt, number])[]> =
  {
    round: [
      [138, 65, 38],
      [121, 52, 20],
    ],
    left: [
      [144, 69, 42],
      [66, 58, -30],
    ],
  };
const spikes = (k: Kit, name: string, side: boolean, stage: number) =>
  SPIKES[side ? "left" : "round"]
    .slice(0, stage - 1)
    .map(([x, y, turn], i) =>
      group(
        plate(k, `${name}${i}`, SPIKE, IRON, { span: [-4, -12, 4, 2], rim: 1 }),
        `translate(${x} ${y}) rotate(${turn}) scale(${1.1 - i * 0.1})`,
      ),
    )
    .join("");
const bars = (d: string) =>
  line(d, INK, 5.4) + line(d, IRON.base, 3) + line(d, IRON.light, 0.9, 0.8);

const wall = (k: Kit, dir: "left" | "up") =>
  plate(k, "wall", WALL[dir], IRON, {
    span: dir === "up" ? [62, 80, 140, 124] : [118, 80, 152, 120],
  }) +
  (dir === "up"
    ? ghostGlass(
        k,
        "pane",
        "M64 86Q100 77 136 86Q136 100 138.6 111Q120 119.6 100 119.6Q80 119.6 61.4 111Q64 100 64 86Z",
        [100, 100, 42],
      ) +
      littleGhost("translate(100 97) scale(1.24)") +
      bars("M75 82V119M88 79V123M112 79V123M125 82V119")
    : ghostGlass(
        k,
        "pane",
        "M124 84Q134 85 142 89.6Q141.6 102 144 112.6Q136 116.6 128.6 116Q131 100 124 84Z",
        [134, 101, 20],
      ) + bars("M134 83V120"));
const shade = (side: boolean) =>
  flat(
    side
      ? "M58 80Q76 70.6 100 72Q114 73 118 90L114 96Q110 82 96 79Q76 77 59 87Z"
      : "M58 78Q100 65 142 78L143 90Q124 78 100 78Q76 78 57 90Z",
    IRON.deep,
    0.34,
  );
const helm = (view: TailorView) => (k: Kit) => {
  const { dir, stage } = view,
    side = dir === "left",
    cut = side ? "left" : "round";
  return (
    (dir === "down"
      ? plate(k, "postl", POST, IRON, { span: [51, 84, 62, 118], rim: 1.2 }) +
        mirrored(
          plate(k, "postr", POST, IRON, { span: [62, 84, 51, 118], rim: 1.2 }),
        )
      : wall(k, dir)) +
    finial(k, stage, 100) +
    spikes(k, "sk", side, stage) +
    (side ? "" : mirrored(spikes(k, "sm", side, stage))) +
    plate(k, "roof", ROOF[cut], IRON, {
      span: [62, 46, 140, 80],
      inner:
        line(
          side
            ? "M100 36Q120 48 132 76M100 36Q88 50 80 72"
            : "M100 36Q116 50 126 74M100 36Q84 50 74 74",
          IRON.deep,
          2.6,
        ) +
        line(
          side
            ? "M101.4 37Q121 48 133.4 76M101.4 37Q89 50 81.4 72"
            : "M101.4 37Q117 50 127.4 74M101.4 37Q85 50 75.4 74",
          IRON.light,
          1,
          0.7,
        ) +
        nicks(IRON, "M112 58l5 2M116 56l3 1"),
    }) +
    louvers(
      side
        ? [
            [112, 58],
            [66, 62],
          ]
        : [
            [72, 60],
            [128, 60],
          ],
    ) +
    plate(k, "eaves", EAVES[cut], IRON, {
      span: [52, 64, 148, 80],
      rim: 1.3,
    }) +
    rivets(
      IRON,
      side
        ? [
            [72, 69.6],
            [112, 69.4],
            [138, 75.4],
          ]
        : [
            [60, 73.4],
            [80, 67.8],
            [120, 67.8],
            [140, 73.4],
          ],
      1.6,
    ) +
    (dir === "up"
      ? ""
      : keyhole(
          k,
          "browkey",
          side
            ? "translate(88 61) scale(.8 1.1)"
            : "translate(100 60) scale(1.24)",
        ))
  );
};
export const headgear = (view: TailorView): TailoredLayers => ({
  head: {
    ...(view.dir === "up" && { keep: "" }),
    over: (k) =>
      (view.dir === "up" ? "" : shade(view.dir === "left")) + helm(view)(k),
  },
  // Its brow crystal is off: the keyhole is there.
  flame: { keep: "" },
});
