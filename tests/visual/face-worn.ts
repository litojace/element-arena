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
  "cindrake-arirang": "the ribbons of its flower crown beside the cheek",
  "cindrake-starlight-idol": "a headset mic",
  "coilemur-alma-mexicana": "the scarf that hangs from its crown",
  "duskveil-wa-no-kokoro":
    "its hood is a paper lantern, the lacquered ring round its dark",
  "glacelle-arirang": "a winter cap whose fur-edged flaps cover the ears",
  "glacelle-stars-stripes": "the shawl that hangs from its head",
  "halcyra-arirang": "the string of beads that holds its gat",
  "halcyra-hero-squad": "a targeting eyepiece",
  "mossloth-hon-viet": "round glasses on a cord",
  "mossloth-starlight-idol": "headphones over the ears",
  "mystowl-arirang": "the string of beads that holds its gat",
  "mystowl-hon-viet": "the tassel of its hat",
  "mystowl-neon-campus": "round glasses",
  "pyranda-arirang": "a fleece hat whose flaps cover the ears",
  "shadopus-grand-prix": "a headset mic",
  "shadopus-hon-viet":
    "an opera general's face paint, and the helmet's guard round the cheek",
  "shadopus-masquerade": "a masquerade mask, its holes round the eyes",
  "shadopus-wa-no-kokoro": "a shinobi's hood, wound round the face",
  "sunbara-arirang": "a headscarf whose edge lies on the brow",
  "sunbara-sky-pirates": "the parrot on its near shoulder leans on the cheek",
  "sunbara-stars-stripes": "star-shaped glasses",
  "sunbara-sun-dynasty": "the headdress's side flaps",
  "terradon-wa-no-kokoro":
    "the helmet's neck guard, turned back beside the cheek",
  "tidefin-hon-viet": "the chin strap of its poem hat",
  "voltkit-neon-campus": "headphones over the ears",
  "voltkit-stars-stripes": "a helmet's headset mic",
  "wombolder-moonlit-tea": "the hairpin's beads hang before its brow",
  "wombolder-stars-stripes": "the neck cloth of its cap",
  "wombolder-wa-no-kokoro": "a padded hood, its edge round the face",
};
