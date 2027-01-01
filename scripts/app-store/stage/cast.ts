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

/** The champions, by key: who, and how. */
export const POSED: Record<string, [CharacterId, Act]> = {
  "wombolder-stomp": ["wombolder", { pose: ACTS.stomp, mood: "focus" }],
  "tidefin-point": ["tidefin", { pose: ACTS.point, mood: "focus" }],
  "lumoth-wave": ["lumoth", { pose: ACTS.wave }],
  "mystowl-salute": ["mystowl", { pose: ACTS.salute }],
  "cindrake-reach": ["cindrake", { pose: ACTS.reach, mood: "focus" }],
  "glacelle-guard": ["glacelle", { pose: ACTS.guard, mood: "focus" }],
  "terradon-chill": ["terradon", { pose: ACTS.chill }],
  "terradon-back": ["terradon", { dir: "up" }],
  "pyranda-listen": [
    "pyranda",
    { pose: mirrored(ACTS.wave), mood: "listening" },
  ],
  "pyranda-back": ["pyranda", { dir: "up" }],
  "cindrake-stomp": ["cindrake", { pose: ACTS.stomp, mood: "determined" }],
  "pyranda-charge": ["pyranda", { pose: ACTS.charge, mood: "determined" }],
  "voltkit-leap": ["voltkit", { pose: ACTS.leap, mood: "focus" }],
  "voltkit-back": ["voltkit", { dir: "up" }],
  "astrabun-hop": ["astrabun", { pose: ACTS.hop }],
  "sunbara-cheer": ["sunbara", { pose: ACTS.cheer }],
  "pangrove-dare": ["pangrove", { pose: ACTS.dare, mood: "focus" }],
  "pangrove-wave": ["pangrove", { pose: ACTS.wave }],
  "halcyra-guard": ["halcyra", { pose: ACTS.guard, mood: "focus" }],
  "mystowl-point": ["mystowl", { pose: ACTS.point, mood: "focus" }],
  "coilemur-sway": ["coilemur", { pose: ACTS.sway, mood: "determined" }],
  "shadopus-dare": ["shadopus", { pose: ACTS.dare, mood: "focus" }],
  "auralynx-wave": [
    "auralynx",
    { pose: mirrored(ACTS.wave), mood: "listening" },
  ],
  "duskveil-chill": ["duskveil", { pose: ACTS.chill }],
  "mossloth-wave": ["mossloth", { pose: ACTS.wave }],
  "pyranda-dance": ["pyranda", { pose: ACTS.dance, mood: "listening" }],
  "coilemur-dance": ["coilemur", { pose: mirrored(ACTS.dance) }],
  // The Mythicals drawn anew for 2.0 (docs/mythicals-2-0.md).
  hellforge: [
    "cindrake",
    { look: worn("cindrake-sunforged"), pose: ACTS.charge, mood: "focus" },
  ],
  frostglaze: [
    "glacelle",
    { look: worn("glacelle-goldmend"), pose: ACTS.chill, mood: "focus" },
  ],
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
  emberkiln: [
    "pyranda",
    { look: worn("pyranda-goldmend"), pose: ACTS.sway, mood: "listening" },
  ],
  thunderglaze: [
    "voltkit",
    { look: worn("voltkit-goldmend"), pose: ACTS.cheer },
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
