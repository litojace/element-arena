/** Who stands in the App Store pictures (cutouts.ts draws them, shots.json
 * names them by these keys). */
import type { CharacterId } from "../../../packages/shared/src/index";
import { ACTS, mirrored, type actor } from "../figures";

type Act = Omit<Partial<Parameters<typeof actor>[2]>, "x" | "y" | "h">;
const worn = (skin: string) => ({ skin, stage: 3 });

/**
 * Who tips, in degrees: everybody else holds head and body upright, whatever
 * the act in ../figures.ts does with them (owner, 1 Jan 2027: "đừng cho dàn
 * tướng nghiêng đầu nhiều quá"). One in a picture at most, never over 6.
 */
const TIPPED: Record<string, { head?: number; rot?: number }> = {
  "wombolder-shrug": { head: 5 },
  "hellforge-leap": { rot: 4 },
  "bake-club": { rot: -4 },
  "deck-hand": { rot: -5 },
  "r-terradon": { head: 5 },
};
/** An act with its head and body upright but for what TIPPED gives it. */
function upright(key: string, act: Act): Act {
  const { head = 0, rot = 0 } = TIPPED[key] ?? {};
  const was = act.pose?.head;
  return {
    ...act,
    rot,
    pose: {
      ...act.pose,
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
  auralynx: { pose: ACTS.wave },
  duskveil: { pose: ACTS.chill },
  lumoth: { pose: ACTS.stretch, mood: "listening" },
};

/** What each does, by key, before it is held upright. */
const CAST: Record<string, [CharacterId, Act]> = {
  // The raid: the squad as players first meet them.
  "cindrake-stomp": ["cindrake", { pose: ACTS.stomp, mood: "determined" }],
  "tidefin-point": ["tidefin", { pose: ACTS.point, mood: "focus" }],
  "lumoth-flutter": ["lumoth", { pose: ACTS.leap, air: 6 }],
  "mystowl-salute": ["mystowl", { pose: ACTS.salute }],
  // The story: its own four, as chapter 1 draws them.
  "pyranda-listen": [
    "pyranda",
    { pose: mirrored(ACTS.wave), mood: "listening" },
  ],
  "pangrove-wave": ["pangrove", { pose: ACTS.wave }],
  "terradon-chill": ["terradon", { pose: ACTS.chill }],
  "wombolder-shrug": ["wombolder", { pose: ACTS.shrug, mood: "focus" }],
  // The duel: one leaps in with its hammer up, the other floats and giggles.
  "hellforge-leap": [
    "cindrake",
    {
      look: worn("cindrake-sunforged"),
      pose: {
        armL: { r: 40 },
        armR: { r: -95 },
        legL: -30,
        legR: 20,
      },
      air: 6,
      mood: "focus",
    },
  ],
  "frostglaze-giggle": [
    "glacelle",
    {
      look: worn("glacelle-goldmend"),
      pose: { armL: { r: -60 }, armR: { r: 60 } },
      air: 6,
    },
  ],
  // The 2v2 in the dojo.
  raiju: [
    "voltkit",
    {
      look: worn("voltkit-wa-no-kokoro"),
      pose: { armL: 95, armR: 20, legL: -35, legR: 30, tail: -20 },
      air: 6,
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
      pose: { armL: 65, armR: -30, legR: -60, legL: 6 },
      mood: "determined",
    },
  ],
  // The free-for-all in the kitchen.
  "bake-club": [
    "pyranda",
    {
      look: worn("pyranda-neon-campus"),
      dir: "left",
      pose: { legL: -38, legR: 34, armL: -20 },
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
  // The climb: one flies in, one holds the floor.
  "deck-hand": [
    "voltkit",
    {
      look: worn("voltkit-sky-pirates"),
      dir: "left",
      pose: { legL: -40, legR: 36, armL: -45, armR: 35, tail: 10 },
      air: 8,
      mood: "focus",
    },
  ],
  "yoroi-musha": [
    "terradon",
    {
      look: worn("terradon-wa-no-kokoro"),
      pose: { armL: 62, armR: -20, legL: 16, legR: -16 },
      mood: "determined",
    },
  ],
  // The Plaza on a day off.
  "malibu-surfer": [
    "tidefin",
    {
      look: worn("tidefin-stars-stripes"),
      dir: "left",
      pose: { legL: -25, legR: 28, armL: -35, armR: 40 },
    },
  ],
  monarca: [
    "lumoth",
    {
      look: worn("lumoth-alma-mexicana"),
      pose: ACTS.cheer,
      air: 7,
    },
  ],
  cuju: [
    "wombolder",
    {
      look: worn("wombolder-hua-yun"),
      pose: { armL: 50, armR: -62, legL: -48, legR: 4 },
    },
  ],
  "chochin-obake": [
    "duskveil",
    {
      look: worn("duskveil-wa-no-kokoro"),
      dir: "left",
      pose: {},
      air: 7,
    },
  ],
  // The Mythicals drawn anew for 2.0 (docs/mythicals-2-0.md).
  "oracle-porcelain": [
    "mystowl",
    {
      look: worn("mystowl-goldmend"),
      dir: "left",
      pose: { legL: 10 },
      air: 6,
    },
  ],
  "thorn-warden": [
    "pangrove",
    {
      look: worn("pangrove-evergrove"),
      pose: { armL: 62, armR: 0, legL: 12, legR: -12 },
      mood: "focus",
    },
  ],
  nightfeather: [
    "halcyra",
    {
      look: worn("halcyra-starfletch"),
      pose: { armL: 20, armR: -64, legL: 8 },
      mood: "focus",
    },
  ],
  "starlit-relic": [
    "astrabun",
    { look: worn("astrabun-goldmend"), pose: ACTS.hop, air: 5 },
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
 * The champions, by key: who, and how. Nobody is in more than two pictures
 * besides the class photo, nobody wears one look twice, and no act comes back
 * (owner, 1 Jan 2027; tests/unit/app-store-stage.test.ts).
 */
export const POSED: Record<string, [CharacterId, Act]> = Object.fromEntries(
  Object.entries(CAST).map(([key, [id, act]]) => [
    key,
    [id, upright(key, act)],
  ]),
);
/** A pet, by its skin's id. */
export const PETS: Record<string, string> = {
  quillpup: "pet-quillpup-cometking",
  shellkin: "pet-shellkin-nebula",
  sproutling: "pet-sproutling-honeybee",
  dragonling: "pet-quillpup-dragonling",
  captain: "pet-shellkin-captain",
};
