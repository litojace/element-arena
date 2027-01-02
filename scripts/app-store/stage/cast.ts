/** Who stands in the App Store pictures (cutouts.ts draws them, shots.json
 * names them by these keys). */
import type { CharacterId } from "../../../packages/shared/src/index";
import { ACTS, mirrored, type actor } from "../figures";
import { both } from "../../store-art/v8/perform";
import { leaning, reaching, seated, type Arm } from "./holds";

type Act = Omit<Partial<Parameters<typeof actor>[2]>, "x" | "y" | "h">;
const worn = (skin: string) => ({ skin, stage: 3 });

/**
 * Whose head tips, in degrees: everybody else holds it upright, whatever the
 * act in ../figures.ts does with it (owner, 1 Jan 2027: "đừng cho dàn tướng
 * nghiêng đầu nhiều quá"). One in a picture at most, never over 6.
 */
const TIPPED: Record<string, number> = {
  "wombolder-shrug": 5,
  "hellforge-hammer": 4,
  "r-terradon": 5,
};
/** Who walks, in profile: how far each flat foot is from where it stands. */
const STRIDES: Record<string, number> = {
  "bake-club": 6,
  "deck-hand": 6,
  "malibu-surfer": 4,
};
/**
 * An act as these pictures show it: the body straight, both feet flat on the
 * floor (owner, 1 Jan 2027, of two drawn mid-leap: "m đang cho 2 tướng này
 * bay lơ lửng hả"), and the head upright but for TIPPED.
 */
function grounded(key: string, act: Act): Act {
  const { legL: _l, legR: _r, head: was, ...pose } = act.pose ?? {};
  const head = TIPPED[key] ?? 0;
  const stride = STRIDES[key];
  return {
    ...act,
    rot: 0,
    pose: {
      ...pose,
      head: typeof was === "object" ? { ...was, r: head } : head,
      ...(stride && { legL: { dx: -stride }, legR: { dx: stride } }),
    },
  };
}

/** The class photo: each champion its own act, and no neighbors alike. */
const PHOTO: Record<CharacterId, Act> = {
  // The front row, left to right.
  tidefin: { pose: ACTS.wave, mood: "listening" },
  pangrove: { pose: ACTS.stomp },
  cindrake: { pose: ACTS.guard, mood: "focus" },
  coilemur: { pose: mirrored(ACTS.dance) },
  pyranda: { pose: ACTS.sway, mood: "listening" },
  voltkit: { pose: ACTS.cheer },
  astrabun: { pose: ACTS.hop, mood: "listening" },
  wombolder: { pose: ACTS.dare, mood: "focus" },
  mystowl: { pose: ACTS.salute },
  glacelle: { pose: ACTS.leap, mood: "listening" },
  // On the deck behind them.
  halcyra: { pose: ACTS.point, mood: "focus" },
  mossloth: { pose: ACTS.stretch },
  terradon: { pose: ACTS.shrug, mood: "listening" },
  shadopus: { pose: ACTS.chill, mood: "focus" },
  sunbara: { pose: mirrored(ACTS.wave) },
  // On top of the device.
  auralynx: { pose: ACTS.wave },
  duskveil: { pose: ACTS.chill },
  lumoth: { pose: ACTS.stretch, mood: "listening" },
};

/** What each does, by key, before grounded(). */
const CAST: Record<string, [CharacterId, Act]> = {
  // The raid: the squad as players first meet them.
  "cindrake-ready": ["cindrake", { pose: ACTS.stomp, mood: "determined" }],
  "tidefin-point": ["tidefin", { pose: ACTS.point, mood: "focus" }],
  "lumoth-cheer": ["lumoth", { pose: ACTS.leap }],
  "mystowl-salute": ["mystowl", { pose: ACTS.salute }],
  // The story: its own four, as chapter 1 draws them.
  "pyranda-listen": [
    "pyranda",
    { pose: mirrored(ACTS.wave), mood: "listening" },
  ],
  "pangrove-wave": ["pangrove", { pose: ACTS.wave }],
  "terradon-chill": ["terradon", { pose: ACTS.chill }],
  "wombolder-shrug": ["wombolder", { pose: ACTS.shrug, mood: "focus" }],
  // The duel: one stands ready with its hammer, the other floats and giggles.
  "hellforge-hammer": [
    "cindrake",
    {
      look: worn("cindrake-sunforged"),
      pose: {
        armL: { r: 40 },
        armR: { r: -95 },
      },
      mood: "focus",
    },
  ],
  "frostglaze-giggle": [
    "glacelle",
    {
      look: worn("glacelle-goldmend"),
      pose: { armL: { r: -60 }, armR: { r: 60 } },
    },
  ],
  // The 2v2 in the dojo.
  raiju: [
    "voltkit",
    {
      look: worn("voltkit-wa-no-kokoro"),
      pose: { armL: 95, armR: 20, tail: -20 },
      mood: "focus",
    },
  ],
  "matcha-sensei": [
    "mossloth",
    { look: worn("mossloth-wa-no-kokoro"), pose: ACTS.bow },
  ],
  kyudoka: [
    "halcyra",
    { look: worn("halcyra-wa-no-kokoro"), pose: ACTS.guard, mood: "focus" },
  ],
  taekwondo: [
    "auralynx",
    {
      look: worn("auralynx-arirang"),
      pose: { armL: 65, armR: -30 },
      mood: "determined",
    },
  ],
  // The free-for-all in the kitchen.
  "bake-club": [
    "pyranda",
    {
      look: worn("pyranda-neon-campus"),
      dir: "left",
      pose: { armL: -20 },
      mood: "determined",
    },
  ],
  luchador: [
    "coilemur",
    {
      look: worn("coilemur-alma-mexicana"),
      pose: mirrored(ACTS.dare),
      mood: "determined",
    },
  ],
  shinobi: [
    "shadopus",
    { look: worn("shadopus-wa-no-kokoro"), pose: ACTS.sneak, mood: "focus" },
  ],
  panadero: [
    "sunbara",
    { look: worn("sunbara-alma-mexicana"), pose: ACTS.sway },
  ],
  // The climb: one strides in with its compass, one holds the floor.
  "deck-hand": [
    "voltkit",
    {
      look: worn("voltkit-sky-pirates"),
      dir: "left",
      pose: { armL: -45, armR: 35 },
      mood: "focus",
    },
  ],
  "yoroi-musha": [
    "terradon",
    {
      look: worn("terradon-wa-no-kokoro"),
      pose: { armL: 62, armR: -20 },
      mood: "determined",
    },
  ],
  // The Plaza on a day off.
  "malibu-surfer": [
    "tidefin",
    {
      look: worn("tidefin-stars-stripes"),
      dir: "left",
      pose: { armL: -35, armR: 40 },
    },
  ],
  monarca: [
    "lumoth",
    {
      look: worn("lumoth-alma-mexicana"),
      pose: ACTS.cheer,
    },
  ],
  cuju: [
    "wombolder",
    {
      look: worn("wombolder-hua-yun"),
      pose: { armL: 50, armR: -62 },
    },
  ],
  "chochin-obake": [
    "duskveil",
    {
      look: worn("duskveil-wa-no-kokoro"),
      dir: "left",
    },
  ],
  // The Mythicals drawn anew for 2.0 (docs/mythicals-2-0.md).
  "oracle-porcelain": [
    "mystowl",
    {
      look: worn("mystowl-goldmend"),
      dir: "left",
      pose: { armL: 12 },
    },
  ],
  "thorn-warden": [
    "pangrove",
    {
      look: worn("pangrove-evergrove"),
      pose: { armL: 62, armR: 0 },
      mood: "focus",
    },
  ],
  nightfeather: [
    "halcyra",
    {
      look: worn("halcyra-starfletch"),
      pose: { armL: 20, armR: -64 },
      mood: "focus",
    },
  ],
  "starlit-relic": [
    "astrabun",
    { look: worn("astrabun-goldmend"), pose: ACTS.hop },
  ],
  // On the beach with the pets.
  "hammock-pirate": [
    "mossloth",
    { look: worn("mossloth-sky-pirates"), pose: ACTS.highFive },
  ],
  paletero: [
    "glacelle",
    { look: worn("glacelle-alma-mexicana"), dir: "left", pose: { armR: 20 } },
  ],
  // Everybody, for the class photo.
  ...Object.fromEntries(
    Object.entries(PHOTO).map(([id, act]) => [
      `r-${id}`,
      [id, act] as [CharacterId, Act],
    ]),
  ),
};
/**
 * Who plays with the device's frame (owner, 1 Jan 2027: "m cho bọn nó tương
 * tác với khung điện thoại/ipad luôn càng tốt"): from the front, heads level.
 */
const PLAYING: Record<string, [CharacterId, Act]> = {
  // The duel: one shoves the device, its hammer up; the other pops out from
  // behind it.
  "hellforge-shove": [
    "cindrake",
    {
      look: worn("cindrake-sunforged"),
      pose: {
        armL: { r: 2 },
        // The back foot pushes off, the front one is nearer to us.
        legL: { dx: -11, dy: -3 },
        legR: { dx: 7, dy: 2 },
      },
      mood: "determined",
      tweak: both(
        reaching({ right: { turn: 80, out: 14, up: -3 } }),
        leaning(14, 5),
      ),
    },
  ],
  "frostglaze-peek": [
    "glacelle",
    {
      look: worn("glacelle-goldmend"),
      mood: "determined",
      tweak: both(
        reaching({
          left: { turn: 34, out: 15, up: 6 },
          right: { turn: 42, out: 12, up: -6 },
        }),
        leaning(-12, -5),
      ),
    },
  ],
  // The climb: one comes over the top, one is up there already, one holds the
  // device steady.
  "wayfarer-climb": [
    "coilemur",
    {
      look: worn("coilemur-wayfarer"),
      tweak: reaching({
        left: { turn: 0, out: 3, up: 14 },
        right: { turn: 0, out: 3, up: 14 },
      }),
    },
  ],
  "deck-hand-sit": [
    "voltkit",
    {
      look: worn("voltkit-sky-pirates"),
      mood: "focus",
      tweak: seated("voltkit", worn("voltkit-sky-pirates")),
    },
  ],
  "yoroi-brace": [
    "terradon",
    {
      look: worn("terradon-wa-no-kokoro"),
      mood: "determined",
      tweak: reaching({
        left: { turn: 20 },
        right: { turn: 55, out: 12, up: -5 },
      }),
    },
  ],
  // The beach: a sloth hangs over the top with its cocoa.
  "hammock-lean": [
    "mossloth",
    {
      look: worn("mossloth-sky-pirates"),
      tweak: reaching({
        left: { turn: 0, out: 4, up: 22 },
        right: { turn: 0, out: 6, up: 22 },
      }),
    },
  ],
  "paletero-front": [
    "glacelle",
    {
      look: worn("glacelle-alma-mexicana"),
      tweak: reaching({ right: { turn: 50 } }),
    },
  ],
};
/**
 * The champions, by key: who, and how. Nobody is in more than two pictures
 * besides the class photo, nobody wears one look twice, and no act comes back
 * (owner, 1 Jan 2027; tests/unit/app-store-stage.test.ts).
 */
export const POSED: Record<string, [CharacterId, Act]> = Object.fromEntries([
  ...Object.entries(CAST).map(([key, [id, act]]) => [
    key,
    [id, grounded(key, act)],
  ]),
  ...Object.entries(PLAYING),
] as [string, [CharacterId, Act]][]);
/**
 * Who holds on to the device from behind it, and with which paws: cutouts.ts
 * draws those once more alone, to lie in front of its edge.
 */
export const GRIPS: Record<string, readonly Arm[]> = {
  "frostglaze-peek": ["armL"],
  "wayfarer-climb": ["armL", "armR"],
  "hammock-lean": ["armR"],
};
/** A pet, by its skin's id. */
export const PETS: Record<string, string> = {
  quillpup: "pet-quillpup-cometking",
  shellkin: "pet-shellkin-nebula",
  sproutling: "pet-sproutling-honeybee",
  dragonling: "pet-quillpup-dragonling",
  captain: "pet-shellkin-captain",
};
