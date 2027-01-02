/**
 * The App Store pictures' champions, straight from the game's own rig at a
 * moment of a move (rig-cutouts.ts draws them, shots.json names them by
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

const TO_THE_BELLY = arm(36, -50);
/** The class photo: everybody in its own look, no neighbors alike. */
const PHOTO: Record<CharacterId, RigStill> = {
  // The front row, left to right.
  tidefin: still("tidefin", null, {
    mood: "happy",
    acting: body({ right: palm(70, 124) }),
  }),
  pangrove: still("pangrove", null, { mood: "proud" }),
  cindrake: still("cindrake", null, { mood: "keen" }, "skill2", 0.15),
  coilemur: still("coilemur", null, {
    mood: "excited",
    acting: body({ left: palm(84, 106), right: palm(84, 106) }),
  }),
  pyranda: still("pyranda", null, {
    mood: "gentle",
    acting: body({ right: TO_THE_BELLY }),
  }),
  voltkit: still("voltkit", null, {
    mood: "excited",
    acting: body({ lean: 5, nod: -4, right: palm(70, 124) }),
  }),
  astrabun: still("astrabun", null, { mood: "happy" }),
  wombolder: still("wombolder", null, { mood: "keen" }, "victory", 0.72),
  mystowl: still("mystowl", null, { mood: "determined" }),
  glacelle: still("glacelle", null, { mood: "happy" }),
  // On the deck behind them.
  halcyra: still("halcyra", null, { mood: "keen" }),
  mossloth: still("mossloth", null, {
    mood: "happy",
    acting: body({ lean: 4, right: palm(70, 110) }),
  }),
  terradon: still("terradon", null, {
    mood: "gentle",
    acting: body({ left: palm(66, 110), right: palm(66, 110) }),
  }),
  shadopus: still("shadopus", null, { mood: "keen" }),
  sunbara: still("sunbara", null, { mood: "happy" }),
  // On top of the device.
  auralynx: still("auralynx", null, { mood: "keen" }, "sit"),
  duskveil: still("duskveil", null, { mood: "happy" }, "sit"),
  lumoth: still(
    "lumoth",
    null,
    { mood: "excited", acting: body({ right: palm(70, 120) }) },
    "sit",
  ),
};

export const STILLS: Record<string, RigStill> = {
  // The raid, as players first meet them: one looks over the top at the boss,
  // one leaps at it, one flies up cheering, one stares it down.
  "cindrake-over": still("cindrake", null, {
    mood: "keen",
    gaze: "right",
    acting: body({ lean: 6, nod: -4, right: palm(70, 104) }),
  }),
  "tidefin-leap": still(
    "tidefin",
    null,
    { mood: "keen", gaze: "right", headLean: rad(-10) },
    "victory",
    0.72,
  ),
  "lumoth-cheer": still("lumoth", null, { mood: "excited" }, "victory", 0.3),
  "mystowl-stare": still("mystowl", null, { mood: "determined", gaze: "left" }),
  // The story, by its own four: the melody has gone wrong.
  "pyranda-start": still("pyranda", null, {
    mood: "surprised",
    gaze: "right",
    acting: body({ left: palm(84, 106), right: palm(84, 106) }),
  }),
  "terradon-think": still("terradon", null, {
    mood: "listening",
    gaze: "right",
    acting: body({ right: TO_THE_BELLY }),
  }),
  "pangrove-sit": still(
    "pangrove",
    null,
    {
      mood: "worried",
      gaze: "down-left",
      acting: body({ right: TO_THE_BELLY }),
    },
    "sit",
  ),
  "wombolder-shrug": still("wombolder", null, {
    mood: "worried",
    gaze: "left",
    acting: body({ left: palm(66, 110), right: palm(66, 110) }),
  }),
  // The 2v2: a duo over the top, a sensei with its tea between them, and one
  // who leaps in.
  "raiju-over": still("voltkit", "wa-no-kokoro", {
    mood: "excited",
    acting: body({ lean: -6, nod: 4, right: palm(70, 120) }),
  }),
  "kyudoka-over": still("halcyra", "wa-no-kokoro", {
    mood: "keen",
    gaze: "left",
  }),
  "matcha-sit": still("mossloth", "wa-no-kokoro", { mood: "happy" }, "sit"),
  "taekwondo-leap": still(
    "auralynx",
    "arirang",
    { mood: "keen", gaze: "right" },
    "victory",
    0.3,
  ),
  // The free-for-all: a wrestler dares them from the top, a ninja creeps over it, one
  // runs off with the cake and one laughs.
  "luchador-dare": still(
    "coilemur",
    "alma-mexicana",
    { mood: "keen" },
    "victory",
    0.72,
  ),
  "shinobi-over": still("shadopus", "wa-no-kokoro", {
    mood: "keen",
    gaze: "down-left",
    acting: body({ right: palm(70, 110) }),
  }),
  "bake-club-run": still(
    "pyranda",
    "neon-campus",
    { mood: "surprised", gaze: "left" },
    "dash",
    0.12,
  ),
  "panadero-laugh": still("sunbara", "alma-mexicana", { mood: "happy" }),
  // The Plaza on a day off.
  "malibu-sit": still(
    "tidefin",
    "stars-stripes",
    { mood: "happy", acting: body({ right: palm(70, 120) }) },
    "sit",
  ),
  "chochin-over": still("duskveil", "wa-no-kokoro", {
    mood: "excited",
    gaze: "left",
  }),
  "cuju-hop": still(
    "wombolder",
    "hua-yun",
    { mood: "excited" },
    "victory",
    0.72,
  ),
  "monarca-wave": still("lumoth", "alma-mexicana", {
    mood: "happy",
    acting: body({ lean: 5, right: palm(84, 106) }),
  }),
  // The Shop: the Mythicals drawn anew for 2.0 (docs/mythicals-2-0.md).
  "oracle-sit": still("mystowl", "goldmend", { mood: "proud" }, "sit"),
  "thorn-over": still("pangrove", "evergrove", {
    mood: "proud",
    gaze: "right",
  }),
  "starlit-hop": still(
    "astrabun",
    "goldmend",
    { mood: "excited" },
    "victory",
    0.72,
  ),
  "nightfeather-stand": still("halcyra", "starfletch", { mood: "keen" }),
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
  ...Object.fromEntries(
    Object.entries(PHOTO).map(([id, one]) => [`r-${id}`, one]),
  ),
};
/**
 * Who looks over the device's top from behind it: its arms are cut out once
 * more alone, to lie in front of the edge.
 */
export const OVER_THE_TOP: readonly string[] = [
  "frostglaze-dare",
  "wayfarer-climb",
  "hammock-lean",
  "cindrake-over",
  "raiju-over",
  "kyudoka-over",
  "shinobi-over",
  "chochin-over",
  "thorn-over",
];
