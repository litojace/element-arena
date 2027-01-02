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
  "r-terradon": 5,
};
/**
 * An act of who does not play with the device (PLAYING): the body straight, both feet flat on the
 * floor (owner, 1 Jan 2027, of two drawn mid-leap: "m đang cho 2 tướng này
 * bay lơ lửng hả"), and the head upright but for TIPPED.
 */
function grounded(key: string, act: Act): Act {
  const { legL: _l, legR: _r, head: was, ...pose } = act.pose ?? {};
  const head = TIPPED[key] ?? 0;
  return {
    ...act,
    rot: 0,
    pose: {
      ...pose,
      head: typeof was === "object" ? { ...was, r: head } : head,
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
  auralynx: { pose: ACTS.wave, tweak: seated("auralynx", null) },
  duskveil: { pose: ACTS.chill },
  lumoth: {
    pose: ACTS.stretch,
    mood: "listening",
    tweak: seated("lumoth", null),
  },
};

/** What each does, by key, before grounded(). */
const CAST: Record<string, [CharacterId, Act]> = {
  // The raid: the squad as players first meet them.
  "lumoth-cheer": ["lumoth", { pose: ACTS.leap }],
  "mystowl-salute": ["mystowl", { pose: ACTS.salute }],
  // The story: its own four, as chapter 1 draws them.
  "terradon-chill": ["terradon", { pose: ACTS.chill }],
  "wombolder-shrug": ["wombolder", { pose: ACTS.shrug, mood: "focus" }],
  // The free-for-all in the kitchen.
  panadero: [
    "sunbara",
    { look: worn("sunbara-alma-mexicana"), pose: ACTS.sway },
  ],
  // The Plaza on a day off.
  monarca: [
    "lumoth",
    {
      look: worn("lumoth-alma-mexicana"),
      pose: ACTS.cheer,
    },
  ],
  // The Mythicals drawn anew for 2.0 (docs/mythicals-2-0.md).
  nightfeather: [
    "halcyra",
    {
      look: worn("halcyra-starfletch"),
      pose: { armL: 20, armR: -64 },
      mood: "focus",
    },
  ],
  // Everybody, for the class photo.
  ...Object.fromEntries(
    Object.entries(PHOTO).map(([id, act]) => [
      `r-${id}`,
      [id, act] as [CharacterId, Act],
    ]),
  ),
};
/** Legs of somebody in the air, apart and bent, in two measures. */
const LEAP = {
  legL: { r: 38, dx: -12, dy: -3 },
  legR: { r: -26, dx: 11, dy: 4 },
};
const DIVE = {
  legL: { r: 22, dx: -9, dy: 5 },
  legR: { r: -44, dx: 13, dy: -4 },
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
  // The raid: one takes cover behind the device, one is already in the air.
  "cindrake-shield": [
    "cindrake",
    {
      mood: "determined",
      tweak: both(
        reaching({ right: { turn: 38, out: 14, up: 5 } }),
        leaning(9, 5),
      ),
    },
  ],
  "tidefin-leap": [
    "tidefin",
    {
      pose: LEAP,
      mood: "determined",
      tweak: both(
        reaching({
          left: { turn: 120, out: 16, up: 4 },
          right: { turn: 60, out: 12 },
        }),
        leaning(12, 4),
      ),
    },
  ],
  // The story: one puts its ear to the device, one sits on it and waves.
  "pyranda-ear": [
    "pyranda",
    {
      mood: "listening",
      tweak: both(reaching({ right: { turn: 62, out: 10 } }), leaning(10, 4)),
    },
  ],
  "pangrove-sit": [
    "pangrove",
    { pose: { armL: 125, armR: -15 }, tweak: seated("pangrove", null) },
  ],
  // The 2v2: a duo looks round both sides, a sensei sits on top with
  // its tea and one comes in with a flying kick.
  "kyudoka-peek": [
    "halcyra",
    {
      look: worn("halcyra-wa-no-kokoro"),
      mood: "focus",
      tweak: both(
        reaching({ left: { turn: 40, out: 14, up: 3 } }),
        leaning(-8, -5),
      ),
    },
  ],
  "raiju-peek": [
    "voltkit",
    {
      look: worn("voltkit-wa-no-kokoro"),
      tweak: both(
        reaching({ right: { turn: 40, out: 14, up: 3 } }),
        leaning(10, 5),
      ),
    },
  ],
  "matcha-sit": [
    "mossloth",
    {
      look: worn("mossloth-wa-no-kokoro"),
      tweak: seated("mossloth", worn("mossloth-wa-no-kokoro")),
    },
  ],
  "taekwondo-kick": [
    "auralynx",
    {
      look: worn("auralynx-arirang"),
      pose: {
        legL: { r: 84, dx: -30, dy: -16 },
        legR: { r: -16, dx: 6, dy: 2 },
      },
      mood: "determined",
      tweak: both(
        reaching({
          left: { turn: 30, out: 6 },
          right: { turn: 105, out: 14, up: 4 },
        }),
        leaning(14, -5),
      ),
    },
  ],
  // The free-for-all: one dives off the top, one climbs the side, one runs.
  "luchador-dive": [
    "coilemur",
    {
      look: worn("coilemur-alma-mexicana"),
      pose: DIVE,
      mood: "determined",
      tweak: both(
        reaching({
          left: { turn: 125, out: 20, up: 6 },
          right: { turn: 125, out: 20, up: 6 },
        }),
        leaning(-9, -4),
      ),
    },
  ],
  "shinobi-climb": [
    "shadopus",
    {
      look: worn("shadopus-wa-no-kokoro"),
      mood: "focus",
      tweak: both(
        reaching({
          left: { turn: 45, out: 14, up: 5 },
          right: { turn: 20 },
        }),
        leaning(-8, -5),
      ),
    },
  ],
  "bake-club-run": [
    "pyranda",
    {
      look: worn("pyranda-neon-campus"),
      pose: {
        legL: { r: 20, dx: -14, dy: -2 },
        legR: { r: -24, dx: 14, dy: -6 },
      },
      mood: "determined",
      tweak: leaning(12, 5),
    },
  ],
  // The Plaza: one sits in the sun, one looks round the side, one has the ball.
  "malibu-sit": [
    "tidefin",
    {
      look: worn("tidefin-stars-stripes"),
      pose: { armL: 20, armR: -110 },
      tweak: seated("tidefin", worn("tidefin-stars-stripes")),
    },
  ],
  "chochin-peek": [
    "duskveil",
    {
      look: worn("duskveil-wa-no-kokoro"),
      tweak: both(
        reaching({ left: { turn: 42, out: 15, up: 4 } }),
        leaning(-9, -5),
      ),
    },
  ],
  "cuju-kick": [
    "wombolder",
    {
      look: worn("wombolder-hua-yun"),
      pose: {
        legL: { r: 62, dx: -24, dy: -12 },
        legR: { dx: 2 },
      },
      tweak: both(reaching({ right: { turn: 70, out: 12 } }), leaning(10, -5)),
    },
  ],
  // The Shop: one perches on top, one holds on to the side, one hops for joy.
  "oracle-perch": [
    "mystowl",
    {
      look: worn("mystowl-goldmend"),
      tweak: seated("mystowl", worn("mystowl-goldmend")),
    },
  ],
  "thorn-hold": [
    "pangrove",
    {
      look: worn("pangrove-evergrove"),
      mood: "focus",
      tweak: both(
        reaching({ right: { turn: 44, out: 15, up: 5 } }),
        leaning(7, 5),
      ),
    },
  ],
  "starlit-hop": [
    "astrabun",
    {
      look: worn("astrabun-goldmend"),
      pose: LEAP,
      tweak: both(
        reaching({
          left: { turn: 20, out: 4 },
          right: { turn: 20, out: 4 },
        }),
        leaning(-8, 3),
      ),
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
  "cindrake-shield": ["armR"],
  "kyudoka-peek": ["armL"],
  "raiju-peek": ["armR"],
  "shinobi-climb": ["armL"],
  "chochin-peek": ["armL"],
  "thorn-hold": ["armR"],
};
/** A pet, by its skin's id. */
export const PETS: Record<string, string> = {
  quillpup: "pet-quillpup-cometking",
  sproutling: "pet-sproutling-honeybee",
  dragonling: "pet-quillpup-dragonling",
  captain: "pet-shellkin-captain",
};
