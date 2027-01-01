/** Who stands in the App Store pictures (cutouts.ts draws them, shots.json
 * names them by these keys). */
import {
  CHARACTERS,
  type CharacterId,
} from "../../../packages/shared/src/index";
import { ACTS, mirrored, type actor } from "../figures";

type Act = Omit<Partial<Parameters<typeof actor>[2]>, "x" | "y" | "h">;
const worn = (skin: string) => ({ skin, stage: 3 });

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
  "pyranda-charge": ["pyranda", { pose: ACTS.charge, mood: "determined" }],
  "voltkit-leap": ["voltkit", { pose: ACTS.leap, mood: "focus" }],
  "voltkit-back": ["voltkit", { dir: "up" }],
  "astrabun-hop": ["astrabun", { pose: ACTS.hop }],
  "sunbara-cheer": ["sunbara", { pose: ACTS.cheer }],
  "pangrove-dare": ["pangrove", { pose: ACTS.dare, mood: "focus" }],
  "halcyra-guard": ["halcyra", { pose: ACTS.guard, mood: "focus" }],
  "mystowl-point": ["mystowl", { pose: ACTS.point, mood: "focus" }],
  "coilemur-sway": ["coilemur", { pose: ACTS.sway, mood: "determined" }],
  "shadopus-dare": ["shadopus", { pose: ACTS.dare, mood: "focus" }],
  "auralynx-wave": ["auralynx", { pose: ACTS.wave }],
  "duskveil-chill": ["duskveil", { pose: ACTS.chill }],
  "mossloth-wave": ["mossloth", { pose: ACTS.wave }],
  "pyranda-dance": ["pyranda", { pose: ACTS.dance }],
  "coilemur-dance": ["coilemur", { pose: mirrored(ACTS.dance) }],
  // The Mythicals drawn anew for 2.0 (docs/mythicals-2-0.md).
  hellforge: ["cindrake", { look: worn("cindrake-sunforged") }],
  frostglaze: ["glacelle", { look: worn("glacelle-goldmend") }],
  "hellforge-dare": [
    "cindrake",
    { look: worn("cindrake-sunforged"), pose: ACTS.dare, mood: "focus" },
  ],
  "frostglaze-dare": [
    "glacelle",
    {
      look: worn("glacelle-goldmend"),
      pose: mirrored(ACTS.dare),
      mood: "focus",
    },
  ],
  emberkiln: ["pyranda", { look: worn("pyranda-goldmend") }],
  thunderglaze: ["voltkit", { look: worn("voltkit-goldmend") }],
  // Everybody, for the class photo: every other one laughs with closed eyes.
  ...Object.fromEntries(
    Object.values(CHARACTERS).map(({ id }, i) => [
      `r-${id}`,
      [id, i % 2 ? { mood: "listening" } : {}] as [CharacterId, Act],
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
