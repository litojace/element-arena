/**
 * The App Store pictures' champions that come straight from the game's own rig
 * at a moment of a move (rig-cutouts.ts draws them, shots.json names them by
 * these keys): their joints, sleeves, seat and tail are the game's. Only the
 * moment, the face and what the arms do are chosen here.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import type {
  ActedArm,
  Acting,
} from "../../../apps/client/src/animation/acting";
import type { RigStill } from "../../../tests/visual/harness/rig-stills";

type Pose = NonNullable<RigStill["pose"]>;
/** What a champion does with its body, in degrees. */
interface Body {
  /** The torso leans, and the head turns on it: over 0 is clockwise. */
  lean?: number;
  nod?: number;
  /** The paw on the viewer's right, and the one on the left. An arm left out
   *  hangs as the move has it; so does one that holds something. */
  right?: ActedArm;
  left?: ActedArm;
}
const rad = (degrees: number) => (degrees * Math.PI) / 180;
/** An arm's upper half and forearm, out from hanging straight down. */
const arm = (upper: number, fore: number): ActedArm => ({
  upper: rad(upper),
  fore: rad(fore),
  came: { upper: 1, fore: 1 },
});
/** The same, its open palm to us. */
const palm = (upper: number, fore: number): ActedArm => ({
  ...arm(upper, fore),
  palm: true,
});
const body = ({ lean = 0, nod = 0, right, left }: Body): Acting => ({
  lean: rad(lean),
  nod: rad(nod),
  shoulders: 0,
  sink: 0,
  tuck: 0,
  ears: 0,
  tail: 0,
  ...(right && { lead: right }),
  ...(left && { other: left }),
});
/** At rest: a breath into standing or sitting. */
const AT_REST = 0.8;
const still = (
  id: CharacterId,
  collection: string | null,
  pose: Pose,
  move: RigStill["move"] = "idle",
  at = AT_REST,
): RigStill => ({
  id,
  skin: collection ? { skin: `${id}-${collection}`, stage: 3 } : null,
  move,
  at,
  pose,
});

export const STILLS: Record<string, RigStill> = {
  // The duel: one leaps at the other with its hammer, who dares it from the
  // top of the device. Each looks at the other.
  "hellforge-leap": still(
    "cindrake",
    "sunforged",
    {
      mood: "keen",
      gaze: "up-right",
      // (Its jump tips it over: the head stays level.)
      headLean: rad(10),
      acting: body({ right: arm(50, 70) }),
    },
    "victory",
    0.72,
  ),
  "frostglaze-dare": still("glacelle", "goldmend", {
    mood: "keen",
    gaze: "down-left",
    acting: body({ lean: -10, nod: 6, right: palm(70, 104) }),
  }),
  // The climb: one comes over the top and waves, one sits up there already
  // and cheers, one hops for them down below.
  "wayfarer-climb": still("coilemur", "wayfarer", {
    mood: "excited",
    acting: body({ lean: -8, nod: 6, left: palm(70, 124) }),
  }),
  "deck-hand-sit": still(
    "voltkit",
    "sky-pirates",
    {
      mood: "excited",
      acting: body({ lean: 5, nod: -4, right: palm(75, 140) }),
    },
    "sit",
  ),
  "yoroi-hop": still(
    "terradon",
    "wa-no-kokoro",
    {
      mood: "keen",
      acting: body({ right: palm(84, 106), left: palm(84, 106) }),
    },
    "victory",
    0.6,
  ),
  // The beach: a sloth hangs over the top with its cocoa, a paletero waves.
  "hammock-lean": still("mossloth", "sky-pirates", { mood: "happy" }),
  "paletero-wave": still("glacelle", "alma-mexicana", {
    mood: "happy",
    acting: body({ lean: 5, nod: -3, right: palm(84, 106) }),
  }),
};
/**
 * Who looks over the device's top from behind it: its arms are cut out once
 * more alone, to lie in front of the edge.
 */
export const OVER_THE_TOP: readonly string[] = [
  "frostglaze-dare",
  "wayfarer-climb",
  "hammock-lean",
];
