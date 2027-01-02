import { mirroredPath, type Pt } from "./kit";
import { sleeved, type SleeveCut } from "./plush/sleeve";
import type { Kit } from "./plush/soft";
import { openShoulder, outOfRobe } from "./duskveil-raised";
import type { ArmPose, Layers, RedesignView, Sleeve } from "./registry";

/**
 * Duskveil's near sleeve in profile is the front's right one turned round, so
 * that the elbow hangs behind and the hand lies forward.
 */
const TURNED = 222;
export const nearSleeve = (d: string) =>
  mirroredPath(d).replace(
    /(-?[\d.]+) (-?[\d.]+)/g,
    (_, x, y) => `${+(Number(x) + TURNED - 200).toFixed(1)} ${y}`,
  );
/** From the side the shoulder shows: its own robe's line goes on over its back. */
export const nearShoulder = (y: number) =>
  `Q110.6 126 113.4 ${y + 2.6}Q115.4 ${y - 0.6} 118 ${y}`;

/** Its inner line, from the armpit's fold up to nothing. */
const ARMPIT: readonly Pt[] = [
  [124.4, 144.6],
  [122.8, 142],
  [120, 138.8],
  [117, 136.4],
  [113.8, 134.4],
];
/**
 * A costume's sleeve on Duskveil: its own robe's wide one, dyed in the
 * costume's cloth and a stitch larger, whatever the collection's cut.
 */
const FRONT: SleeveCut = {
  cloth:
    "M118 118Q139 122.6 147.2 137.4Q151.6 146 151.6 153Q142 159.6 127.8 155.4Q126.6 147.6 122.8 142Q119 130 118 118Z",
  edge: "M118 118Q139 122.6 147.2 137.4Q151.6 146 151.6 153Q142 159.6 127.8 155.4Q126.6 147.6 122.8 142",
  armhole: "M122.8 142Q119 130 118 118",
  ends: [ARMPIT],
  paw: "M100 153.6L180 153.6L180 200L100 200Z",
  cuff: "M127.2 148.8Q140 153.6 150.6 146.4Q153 150.4 153 153.8Q142 161 127.2 157Q126 152.6 127.2 148.8Z",
  folds: "M144 137Q139.4 138.4 137.6 142.4M140 133Q136.6 134 135.2 136.6",
  light: [0, 118, 0, 158],
};
const NEAR: SleeveCut = {
  ...FRONT,
  cloth: nearSleeve(FRONT.cloth.replace("Z", `${nearShoulder(118)}Z`)),
  edge: nearSleeve(FRONT.edge),
  ends: [ARMPIT.map(([x, y]): Pt => [TURNED - x, y])],
  armhole: undefined,
  paw: "M40 153.6L122 153.6L122 200L40 200Z",
  cuff: nearSleeve(FRONT.cuff),
  folds: nearSleeve(FRONT.folds),
};
/** The same raised (duskveil-raised.ts). */
const RAISED: SleeveCut = {
  ...FRONT,
  ...openShoulder({
    from: [129.7, 121.7],
    edge: "Q140.8 126.4 147.2 137.4Q151.6 146 151.6 153Q142 159.6 127.8 155.4Q126.6 147.6 122.8 142Q119 137.4",
    armpit: [113.8, 134.4],
  }),
  armhole: undefined,
};
/** Those cuts, for a costume that draws its own sleeves on them. */
export const dressCuts = (arms: ArmPose) => ({
  front: arms === "raised" ? RAISED : FRONT,
  side: NEAR,
});

/** Duskveil's arms in a costume's sleeves, by layer. */
export const duskveilSleeves = (
  k: Kit,
  dir: RedesignView,
  sleeve: Sleeve,
  arms: ArmPose,
  { armL = "", armR = "" }: Pick<Layers, "armL" | "armR">,
): Layers => {
  if (dir === "left")
    return { armL, armR: sleeved(k, armR, sleeve, NEAR, "dressN") };
  const { front } = dressCuts(arms);
  return {
    armL: outOfRobe(
      k,
      "dressL",
      arms,
      sleeved(k, armL, sleeve, front, "dressL", true),
      true,
    ),
    armR: outOfRobe(
      k,
      "dressR",
      arms,
      sleeved(k, armR, sleeve, front, "dressR"),
    ),
  };
};
