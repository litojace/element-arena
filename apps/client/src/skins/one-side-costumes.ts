import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import type { CreaturePart } from "../creature-design";
import { headSeat } from "./head-seat";
import { turnedRound, turnOver } from "./one-side";
import { UNDER } from "./rare-fashion";

/**
 * Which costumes wear something on one side (one-side.ts), for the pieces
 * drawn alike in front and from behind. A piece that shares its layer with
 * one drawn on its own side already (a bandana with a lamp at the hip) is
 * placed in its own drawing instead.
 */

/** What a collection puts on one side of every champion, by layer. */
const COLLECTIONS: Record<string, readonly CreaturePart[]> = {
  // The blossoms pinned at the side of the head.
  "moonlit-tea": ["flame"],
};
/**
 * Costumes that draw a one-sided piece the same way in front and from behind,
 * by the layer it is on: a pin, a feather, an aerial, a hat's tilt.
 */
const COSTUMES: Record<string, readonly CreaturePart[]> = {
  "voltkit-hero-squad": ["flame"],
  "voltkit-stars-stripes": ["flame"],
  "voltkit-arirang": ["flame"],
  "cindrake-arirang": ["flame"],
  "auralynx-hua-yun": ["flame"],
  "auralynx-rainy-day": ["flame"],
  "lumoth-abyssal-expedition": ["flame"],
  "lumoth-hon-viet": ["flame"],
  "lumoth-wa-no-kokoro": ["flame", "scarf"],
  "mystowl-abyssal-expedition": ["flame"],
  "mystowl-scholar": ["flame"],
  "mystowl-starlight-idol": ["flame"],
  "mystowl-wa-no-kokoro": ["flame"],
  "mystowl-witchs-familiar": ["flame"],
  "terradon-bonsai": ["flame"],
  "terradon-hua-yun": ["flame"],
  "terradon-tank-mk2": ["flame"],
  "duskveil-alma-mexicana": ["flame"],
  "duskveil-arirang": ["flame"],
  "duskveil-starlight-idol": ["flame"],
  "pyranda-chestnut-grove": ["flame"],
  "glacelle-hon-viet": ["flame"],
  "glacelle-wa-no-kokoro": ["flame"],
  "glacelle-rainy-day": ["flame"],
  "glacelle-water-lily": ["flame"],
  "halcyra-abyssal-expedition": ["flame"],
  "halcyra-fletcher": ["flame"],
  "halcyra-sniper-drone": ["flame"],
  "halcyra-wa-no-kokoro": ["scarf"],
  "sunbara-bathhouse": ["flame"],
  "sunbara-hua-yun": ["flame"],
  "sunbara-neon-campus": ["flame"],
  "sunbara-solar-mech": ["flame"],
  "sunbara-stars-stripes": ["flame"],
  "sunbara-wa-no-kokoro": ["flame"],
  "astrabun-alma-mexicana": ["flame"],
  "astrabun-arirang": ["flame"],
  "astrabun-hero-squad": ["flame"],
  "astrabun-hua-yun": ["flame"],
  "astrabun-space-cadet": ["flame"],
  "astrabun-hon-viet": ["wings"],
  "astrabun-wa-no-kokoro": ["flame", "wings"],
  "shadopus-anglerlight": ["flame"],
  "shadopus-hero-squad": ["flame"],
  "shadopus-hon-viet": ["flame"],
  "shadopus-rainy-day": ["flame"],
  "pangrove-wa-no-kokoro": ["flame"],
  "mossloth-acorn-nap": ["flame"],
  "mossloth-bonsai-keeper": ["flame"],
  "mossloth-neon-campus": ["flame"],
  "mossloth-rainy-day": ["flame"],
  "mossloth-starlight-idol": ["flame"],
  "mossloth-stars-stripes": ["flame"],
  "mossloth-treehugger": ["flame"],
};

/** A costume's pieces in this view, the one-sided ones turned round from behind. */
export function onTheirSide(
  id: CharacterId,
  dir: Facing,
  skin: string,
  pieces: [CreaturePart, string][],
): [CreaturePart, string][] {
  const parts = [
    ...(COSTUMES[skin] ?? []),
    ...(COLLECTIONS[skin.slice(id.length + 1)] ?? []),
  ];
  if (!parts.length || !turnedRound({ id, back: dir === "up" })) return pieces;
  return pieces.map(([part, svg]) => {
    if (!parts.includes(part)) return [part, svg];
    const under = svg.startsWith(UNDER),
      // Headwear about the head's middle: Duskveil's hood leans to one side.
      middle = part === "flame" ? headSeat(id, dir).cx : 100;
    return under
      ? [part, UNDER + turnOver(svg.slice(UNDER.length), middle)]
      : [part, turnOver(svg, middle)];
  });
}
