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
  "cindrake-starlight-idol": "a headset mic",
  "cindrake-sunforged": "the cheek guards of its closed helm",
  "coilemur-alma-mexicana": "the scarf that hangs from its crown",
  "glacelle-stars-stripes": "the shawl that hangs from its head",
  "halcyra-hero-squad": "a targeting eyepiece",
  "mossloth-hon-viet": "round glasses on a cord",
  "mossloth-starlight-idol": "headphones over the ears",
  "mystowl-goldmend": "the side of its hood, in profile",
  "mystowl-hon-viet": "the tassel of its hat",
  "mystowl-neon-campus": "round glasses",
  "shadopus-grand-prix": "a headset mic",
  "shadopus-masquerade": "a masquerade mask, its holes round the eyes",
  "sunbara-sky-pirates": "the parrot on its near shoulder leans on the cheek",
  "sunbara-stars-stripes": "star-shaped glasses",
  "sunbara-sun-dynasty": "the headdress's side flaps",
  "tidefin-hon-viet": "the chin strap of its poem hat",
  "voltkit-goldmend": "the fall of its veil, in profile",
  "voltkit-neon-campus": "headphones over the ears",
  "voltkit-stars-stripes": "a helmet's headset mic",
  "voltkit-stormcrown": "the cheek guards of its closed helm",
  "wombolder-moonlit-tea": "the hairpin's beads hang before its brow",
  "wombolder-stars-stripes": "the neck cloth of its cap",
};
