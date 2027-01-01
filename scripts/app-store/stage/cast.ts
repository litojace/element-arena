/** Who stands in the App Store pictures (cutouts.ts draws them, shots.json
 * names them by these keys). */
import type { CharacterId } from "../../../packages/shared/src/index";
import { ACTS, mirrored, type actor } from "../figures";

type Act = Omit<Partial<Parameters<typeof actor>[2]>, "x" | "y" | "h">;
const worn = (skin: string) => ({ skin, stage: 3 });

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

/**
 * The champions, by key: who, and how. Nobody is in more than two pictures
 * besides the class photo, nobody wears one look twice, and no act comes back
 * (owner, 1 Jan 2027; tests/unit/app-store-stage.test.ts).
 */
export const POSED: Record<string, [CharacterId, Act]> = {
  // The raid: the squad as players first meet them.
  "cindrake-stomp": ["cindrake", { pose: ACTS.stomp, mood: "determined" }],
  "tidefin-point": ["tidefin", { pose: ACTS.point, mood: "focus" }],
  "lumoth-flutter": ["lumoth", { pose: ACTS.leap, rot: 6, air: 6 }],
  "mystowl-salute": ["mystowl", { pose: ACTS.salute }],
  // The story: its own four, as chapter 1 draws them.
  "pyranda-listen": [
    "pyranda",
    { pose: mirrored(ACTS.wave), mood: "listening" },
  ],
  "pangrove-wave": ["pangrove", { pose: ACTS.wave }],
  "terradon-chill": ["terradon", { pose: ACTS.chill }],
  "wombolder-shrug": ["wombolder", { pose: ACTS.shrug, mood: "focus" }],
  // The duel: one leaps in with its hammer up, the other floats and giggles,
  // each leaning to its rival.
  "hellforge-leap": [
    "cindrake",
    {
      look: worn("cindrake-sunforged"),
      pose: {
        armL: { r: 40 },
        armR: { r: -95 },
        legL: -30,
        legR: 20,
        head: 10,
      },
      rot: 10,
      air: 6,
      mood: "focus",
    },
  ],
  "frostglaze-giggle": [
    "glacelle",
    {
      look: worn("glacelle-goldmend"),
      pose: { armL: { r: -60 }, armR: { r: 60 }, head: -8 },
      rot: -4,
      air: 6,
    },
  ],
  // The 2v2 in the dojo.
  raiju: [
    "voltkit",
    {
      look: worn("voltkit-wa-no-kokoro"),
      pose: { armL: 95, armR: 20, legL: -35, legR: 30, head: 9, tail: -20 },
      rot: 9,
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
      pose: { armL: 65, armR: -30, legR: -60, legL: 6, head: -9 },
      rot: -7,
      mood: "determined",
    },
  ],
  // The free-for-all in the kitchen.
  "bake-club": [
    "pyranda",
    {
      look: worn("pyranda-neon-campus"),
      dir: "left",
      pose: { legL: -38, legR: 34, armL: -20, head: -5 },
      rot: -9,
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
      rot: -16,
      air: 8,
      mood: "focus",
    },
  ],
  "yoroi-musha": [
    "terradon",
    {
      look: worn("terradon-wa-no-kokoro"),
      pose: { armL: 62, armR: -20, legL: 16, legR: -16, head: -4 },
      mood: "determined",
    },
  ],
  // The Plaza on a day off.
  "malibu-surfer": [
    "tidefin",
    {
      look: worn("tidefin-stars-stripes"),
      dir: "left",
      pose: { legL: -25, legR: 28, armL: -35, armR: 40, head: -4 },
      rot: 6,
    },
  ],
  monarca: [
    "lumoth",
    {
      look: worn("lumoth-alma-mexicana"),
      pose: ACTS.cheer,
      rot: -5,
      air: 7,
    },
  ],
  cuju: [
    "wombolder",
    {
      look: worn("wombolder-hua-yun"),
      pose: { armL: 50, armR: -62, legL: -48, legR: 4, head: -7 },
      rot: -4,
    },
  ],
  "chochin-obake": [
    "duskveil",
    {
      look: worn("duskveil-wa-no-kokoro"),
      dir: "left",
      pose: { head: -4 },
      rot: -8,
      air: 7,
    },
  ],
  // The Mythicals drawn anew for 2.0 (docs/mythicals-2-0.md).
  "oracle-porcelain": [
    "mystowl",
    {
      look: worn("mystowl-goldmend"),
      dir: "left",
      pose: { legL: 10, head: -8 },
      rot: -5,
      air: 6,
    },
  ],
  "thorn-warden": [
    "pangrove",
    {
      look: worn("pangrove-evergrove"),
      pose: { armL: 62, armR: 0, legL: 12, legR: -12, head: 6 },
      mood: "focus",
    },
  ],
  nightfeather: [
    "halcyra",
    {
      look: worn("halcyra-starfletch"),
      pose: { armL: 20, armR: -64, legL: 8, head: -8 },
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
    { look: worn("glacelle-alma-mexicana"), pose: ACTS.dance },
  ],
  // Everybody, for the class photo.
  ...Object.fromEntries(
    Object.entries(PHOTO).map(([id, act]) => [
      `r-${id}`,
      [id, act] as [CharacterId, Act],
    ]),
  ),
};
/** A pet, by its skin's id. */
export const PETS: Record<string, string> = {
  quillpup: "pet-quillpup-cometking",
  shellkin: "pet-shellkin-nebula",
  sproutling: "pet-sproutling-honeybee",
  dragonling: "pet-quillpup-dragonling",
  captain: "pet-shellkin-captain",
};
