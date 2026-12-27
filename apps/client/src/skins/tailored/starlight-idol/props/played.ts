import { group, type Pt } from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { heldUp, playing as playingArm } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import { closedOn, type ClosedPaw } from "../../closed-paw";
import { pairOfSleeves, type SleevedArm } from "../../pair-of-sleeves";
import { otherArm, sleeved, type SleeveCut } from "../../sleeve";
import type {
  Kit,
  Piece,
  TailoredLayer,
  TailoredLayers,
  TailorView,
} from "../../types";

/**
 * A stringed instrument or a strapped keyboard, played: one paw lies on it
 * before the belly, the other holds its neck. The playing arm is drawn with the
 * torso, so it stays on the strings in every move; the one at the neck is the
 * champion's casting arm, which leaves it for a strike.
 */
export interface Played {
  name: string;
  cut: SleeveCut;
  paw: Pick<ClosedPaw, "fur" | "claws">;
  /** The instrument where each view has it; from behind, what shows past the arm. */
  art: (k: Kit, dir: TailorView["dir"]) => string;
  /** The strap and what else lies under the instrument. */
  strap?: (dir: TailorView["dir"]) => string;
  /** How much thicker than the shared build its arms are. */
  build?: number;
}
const LONG = 0.8,
  NEAR_LONG = 0.66;
const arm = (spine: Spine, build: number): SleevedArm => ({
  spine: spine.map(([x, y, half]) => [x, y, half * build] as const),
  wrist: LONG,
});
/** The arm at the neck, on the viewer's right from the front. */
const AT_NECK: Record<"front" | "near", Spine> = {
  front: [
    [112, 119.6, 6.4],
    [125, 125, 7.4],
    [136, 136, 7],
    [142, 134, 6.4],
    [145, 127, 6],
  ],
  near: [
    [104.6, 115, 7],
    [103.4, 122.4, 7.4],
    [97.6, 129, 7],
    [89.6, 133.4, 6.4],
    [81, 135.6, 6],
  ],
};
/** The playing arm, over the torso and the instrument. */
const PLAYING: Record<"front" | "far", Spine> = {
  front: [
    [88, 119.6, 6],
    [75, 126, 7.2],
    [69, 137, 7.2],
    [76, 145, 6.6],
    [87, 147, 6],
  ],
  far: [
    [88, 122, 6.6],
    [78, 129, 7],
    [69, 137, 6.8],
    [65, 145, 6.4],
    [66, 151, 6],
  ],
};
interface Fist {
  at: Pt;
  wrist: Pt;
  lean: number;
}
const FISTS: Record<"strum" | "neck" | "nearNeck" | "rearNeck", Fist> = {
  strum: { at: [90, 148], wrist: [79, 146], lean: 24 },
  neck: { at: [144.4, 128.4], wrist: [140.6, 135.8], lean: 68 },
  nearNeck: { at: [82, 135.6], wrist: [90.8, 132.8], lean: -72 },
  // As if its arm came from above (fromBelow).
  rearNeck: { at: [55.6, 128.4], wrist: [59, 121], lean: 68 },
};

/** A fist is drawn with its arm above it; this one's arm comes from below. */
const fromBelow = (fist: string, y: number) =>
  group(fist, `matrix(1 0 0 -1 0 ${2 * y})`);

/** Both arms, and the body's layer: the clothes with all that lies on them. */
export const played = ({
  name,
  cut,
  paw,
  art,
  strap,
  build = 1,
}: Played): ((view: TailorView) => {
  arms: TailoredLayers;
  body: (clothes: Piece) => TailoredLayer;
}) => {
  const front = arm(AT_NECK.front, build),
    near = { ...arm(AT_NECK.near, build), wrist: NEAR_LONG },
    playing = arm(PLAYING.front, build);
  const sleeves = pairOfSleeves(cut, { front, near });
  const thing = (k: Kit, dir: TailorView["dir"]) =>
    slungProp(name, art(k, dir));
  const fist = (which: keyof typeof FISTS): ClosedPaw => ({
    ...paw,
    ...FISTS[which],
  });
  return (view) => {
    const { dir, arms } = view,
      worn = sleeves(view),
      raised = arms === "raised";
    if (dir === "left") {
      const far = sleeved("far", arm(PLAYING.far, build), cut, "under");
      const held = closedOn({ dir, arm: "armR" }, fist("nearNeck"), () => "");
      return {
        arms: {
          armR: raised ? worn.armR : { ...held, over: worn.armR?.over },
          armL: far,
        },
        body: (clothes) => ({
          over: (k) => clothes(k) + (strap?.(dir) ?? "") + thing(k, dir),
        }),
      };
    }
    if (dir === "up") {
      const onNeck = (): TailoredLayer => {
        const paw = closedOn({ dir, arm: "armL" }, fist("rearNeck"), () => "");
        return {
          keep: paw.keep,
          under: (k) =>
            thing(k, dir) + fromBelow(paw.under!(k), FISTS.rearNeck.at[1]),
          over: worn.armL?.over,
        };
      };
      return {
        arms: {
          armL: raised ? worn.armL : onNeck(),
          armR: sleeved("r", otherArm(playing), cut, "under"),
        },
        body: (clothes) => ({
          over: (k) => clothes(k) + (strap?.(dir) ?? ""),
        }),
      };
    }
    const held = closedOn({ dir, arm: "armR" }, fist("neck"), () => ""),
      // It stays on the strings when the arms go up.
      strum = closedOn({ dir, arm: "armL" }, fist("strum"), () => heldUp("")),
      sleeve = sleeved("strum", playing, cut, "across"),
      shoulder = sleeved("shoulder", playing, cut, "under");
    return {
      arms: {
        armR: raised
          ? worn.armR
          : { ...held, over: (k) => worn.armR!.over!(k) + held.over!(k) },
        // Drawn with the torso.
        armL: { keep: "" },
      },
      body: (clothes) => ({
        // Its shoulder comes from under the torso, as every arm's does.
        under: (k) => playingArm(shoulder.over!(k)),
        over: (k) =>
          clothes(k) +
          (strap?.(dir) ?? "") +
          thing(k, dir) +
          playingArm(strum.under!(k) + sleeve.over!(k) + strum.over!(k)),
      }),
    };
  };
};
