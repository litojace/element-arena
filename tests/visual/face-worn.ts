import { CHARACTERS } from "../../packages/shared/src/characters";

/**
 * Costumes with a piece made to be worn on the face, or held or hung before
 * it, and which piece (face-clear.spec.ts). Everything else a costume adds
 * stays clear of the muzzle, the mouth and the eyes. Add a name only for a
 * piece that belongs there; a pad, a collar or a strap that got there because
 * of the champion's build is moved instead.
 */
const HELMET = "the diving helmet's glass, rim and valves go round the head";

export const WORN_ON_THE_FACE: Readonly<Record<string, string>> = {
  ...Object.fromEntries(
    Object.keys(CHARACTERS).map((id) => [`${id}-abyssal-expedition`, HELMET]),
  ),
  "auralynx-celestial-sage":
    "the pauldrons' spikes pass before the tips of the cheek fur",
  "auralynx-hua-yun": "the ends of its headband hang on the cheek fur",
  "cindrake-arirang": "the ribbons of its flower crown beside the cheek",
  "cindrake-starlight-idol": "a headset mic",
  "cindrake-sun-dynasty":
    "the side lock hangs beside the cheek, behind the eye",
  "coilemur-alma-mexicana": "a wrestler's mask, open round the whole face",
  "duskveil-hua-yun": "the bound rim of its hood, round the face",
  "duskveil-nova-vanguard": "a headset mic",
  "duskveil-wa-no-kokoro":
    "its hood is a paper lantern, the lacquered ring round its dark",
  "glacelle-arirang": "a winter cap whose fur-edged flaps cover the ears",
  "glacelle-stars-stripes": "a parka's hood, its fur round the whole face",
  "halcyra-arirang": "the string of beads that holds its gat",
  "halcyra-starfletch": "the Star Scope, where its own lens is",
  "mossloth-hon-viet": "round glasses on a cord",
  "mossloth-starlight-idol": "headphones over the ears",
  "mystowl-arirang": "the string of beads that holds its gat",
  "mystowl-hon-viet": "the tassel of its hat",
  "mystowl-neon-campus": "round glasses",
  "pangrove-hua-yun": "the cords of its bamboo hat, down the cheeks",
  "pyranda-arirang": "a fleece hat whose flaps cover the ears",
  "shadopus-grand-prix": "a headset mic",
  "shadopus-hero-squad": "a hood, open round the face",
  "shadopus-hon-viet":
    "an opera general's face paint, and the helmet's guard round the cheek",
  "shadopus-masquerade": "a masquerade mask, its holes round the eyes",
  "sunbara-daybreak": "the cheek guards of its round helm",
  "shadopus-wa-no-kokoro": "a shinobi's hood, wound round the face",
  "sunbara-arirang": "a headscarf whose edge lies on the brow",
  "sunbara-sky-pirates": "the parrot on its near shoulder leans on the cheek",
  "sunbara-sun-dynasty": "the headdress's side flaps",
  "terradon-wa-no-kokoro":
    "the helmet's neck guard, turned back beside the cheek",
  "tidefin-hon-viet": "the chin strap of its poem hat",
  "voltkit-neon-campus": "headphones over the ears",
  "voltkit-stars-stripes": "a headset's microphone",
  "wombolder-moonlit-tea": "the hairpin's beads hang before its brow",
  "wombolder-wa-no-kokoro": "a padded hood, its edge round the face",
};
