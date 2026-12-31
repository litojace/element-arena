import { flat, line, mirrored } from "../../../../champion-redesign/kit";
import { nicks, plate, rune } from "../../armor/steel";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { BASALT, blackFlame, embers } from "./basalt";

/**
 * The volcano it held to the last, worn as a helm: broken slopes of basalt up
 * to a jagged crater, the lava still running in the cracks, and in the crater
 * a flame long burnt black. Its ears come out of the slopes.
 */
const CONE = {
  down: "M53 85Q57 74 66 67L68 62Q77 54 80 43L84 46L89 38L94 43L100 37L106 43L112 38L117 45L121 41Q124 54 133 62L134 67Q143 74 147 85Q146 91 141 89Q122 76.6 100 76.6Q78 76.6 59 89Q54 91 53 85Z",
  left: "M54 85Q58 74 66 68L67 62Q77 54 79 43L84 47L89 39L95 44L101 38L107 45L113 39L119 45Q121 55 131 62L133 67Q144 78 145 94Q145 107 149 116Q137 122.4 124.4 120.6L113 118Q117 104 111.6 95Q101 83.6 84 80.6Q69 79 61 89Q55 91 54 85Z",
  up: "M54 96Q54 78 66 67L68 62Q77 54 79 41L84 46L89 38L94 43L100 37L106 43L112 38L117 45L121 43Q124 54 133 62L134 67Q146 78 146 96Q146 108 141 114Q121 122.6 100 122.6Q79 122.6 59 114Q54 108 54 96Z",
};
/** Ledges, where one flow of stone set over another. */
const LEDGES = {
  down: "M67 66Q80 61 88 64L96 60M133 66Q121 61 113 64L104 61M78 53L88 54M122 52L112 53",
  left: "M66 67Q80 61 90 64L98 60M133 68Q121 62 113 66M78 53L88 55M121 53L111 55M116 92L142 90M117 106L145 104",
  up: "M66 67Q80 62 90 66L98 62M134 67Q121 62 111 66M79 53L88 55M122 52L112 54M56 92L78 95L88 91M144 92L124 96L113 92M60 108L84 111M140 108L118 111",
};
/** The lava's way down from the crater. */
const LAVA = {
  down: "M100 45Q95 51 99 57Q103 62 99 70M99 57Q106 58 108 64",
  left: "M88 47Q83 53 87 59Q90 64 86 72M87 59Q93 60 95 66",
  up: "M100 45L96 54L104 62L99 72L105 82L100 92M99 72L88 79L86 88M104 62L115 70L116 80L124 87",
};
/** A plate down each cheek, off the slope. */
const CHEEK = "M52.4 82L59.6 80Q57 98 62.6 112L57 117Q48.4 100 52.4 82Z";
const smoke = {
  down: [
    [84, 27],
    [118, 22],
    [90, 14],
  ],
  left: [
    [84, 28],
    [117, 24],
    [90, 15],
  ],
} as const;
const helm =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    const x = dir === "left" ? 99 : 100,
      size = [0.76, 0.94, 1.02][stage - 1];
    return (
      blackFlame(k, "fire", `translate(${x} 47) scale(${size})`) +
      (stage < 2
        ? ""
        : embers(smoke[dir === "left" ? "left" : "down"].slice(0, stage))) +
      (dir === "down"
        ? plate(k, "cl", CHEEK, BASALT, { span: [50, 84, 62, 116], rim: 1.2 }) +
          mirrored(
            plate(k, "cr", CHEEK, BASALT, {
              span: [62, 84, 50, 116],
              rim: 1.2,
            }),
          )
        : "") +
      plate(k, "cone", CONE[dir], BASALT, {
        span: [64, 46, 138, dir === "down" ? 92 : 118],
        rim: 1.5,
        inner:
          line(LEDGES[dir], BASALT.deep, 2.8) +
          line(LEDGES[dir], BASALT.edge, 0.9, 0.6) +
          nicks(BASALT, "M72 74l5 -2M74 77l3 -1M124 72l4 2"),
      }) +
      rune(BASALT, LAVA[dir], 1.3 + stage * 0.35)
    );
  };
/** Its face, without the bead of worry on the temple: that is under the stone. */
const FACE = "M40 134V92Q100 62 160 92V134Z";
/** The shade its brow throws on the face. */
const shade = (side: boolean) =>
  flat(
    side
      ? "M58 84Q74 74 98 80Q110 86 114 98L108 100Q102 88 84 86Q68 85 60 94Z"
      : "M58 86Q78 72 100 72Q122 72 142 86L142 95Q122 82 100 82Q78 82 58 95Z",
    BASALT.deep,
    0.36,
  );
export const headgear = (view: TailorView): TailoredLayers => ({
  head: {
    ...(view.dir !== "left" && { keep: view.dir === "up" ? "" : FACE }),
    over: (k) =>
      (view.dir === "up" ? "" : shade(view.dir === "left")) + helm(view)(k),
  },
});
