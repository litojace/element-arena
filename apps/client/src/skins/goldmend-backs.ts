import type { CharacterId } from "@arena/shared";
import type { CreaturePart } from "../creature-design";
import type { GoldmendPiece } from "./goldmend-pieces";

/**
 * What a Goldmend does with a champion's own back and wings (owner, 14 Dec:
 * "Có thay bộ phận nào của tướng được thì thay"; "Chữ m ko thay đổi hẳn bộ
 * phận của tướng à?"): a part that can be replaced is replaced by a new
 * piece designed for the set, never its old outline repainted. The audit
 * behind each entry: docs/goldmend/PROPOSAL.md, "Each champion's own parts".
 *
 *  - Wings of their own (Lumoth, Mystowl, Cindrake, Voltkit's glider
 *    membranes) go, and real angel wings (goldmend-wings.ts) take their
 *    place: one pair at Stage II, two at Stage III, with one detail of the
 *    champion on the feathers (`WING_ACCENT`). Halcyra's arms are its
 *    wings: they become feathered wing-arms, and its folded back wings go
 *    for the angel pair. Glacelle's flaps become feathered flaps.
 *  - Auralynx's turning shard ring becomes a ring of feathers.
 *  - A shell, a plate, leaf scales or a moss garden becomes a new Goldmend
 *    piece (goldmend-pieces.ts); at Stage III soft light wings float clear
 *    behind it, since angel wings don't grow out of a shell.
 */
export type GoldmendBack = "angel" | "shell";

/** What takes a part's place: new pieces, or nothing ("remove": angel wings instead). */
export type PartSwap = readonly GoldmendPiece[] | "remove";

/** Each champion's own parts and what takes their place. */
export const GOLDMEND_PARTS: Partial<
  Record<CharacterId, Partial<Record<CreaturePart, PartSwap>>>
> = {
  terradon: { wings: ["feather-shell"] },
  wombolder: { wings: ["folded-plate"] },
  pangrove: { wings: ["plumage"], tail: ["fan-tail"] },
  mossloth: { wings: ["garden"] },
  lumoth: { wings: "remove" },
  mystowl: { wings: "remove" },
  cindrake: { wings: "remove" },
  halcyra: { armL: ["wing-arm"], armR: ["wing-arm"], wings: "remove" },
  // Pass 2: the wing-like parts of the other ten.
  voltkit: { wings: "remove" },
  auralynx: { wings: ["feather-ring"] },
  glacelle: { armL: ["feather-flap"], armR: ["feather-flap"] },
};
/**
 * From behind, where a part is drawn in another part's layer: Pangrove's
 * tail curls up its back inside the `wings` layer (its first shape), so the
 * fan tail goes there over the mantle.
 */
const FROM_BEHIND: Partial<
  Record<CharacterId, Partial<Record<CreaturePart, PartSwap>>>
> = {
  pangrove: { wings: ["plumage", "fan-tail"] },
};
/** What takes each part's place in a view. */
export const goldmendParts = (
  id: CharacterId,
  back: boolean,
): Partial<Record<CreaturePart, PartSwap>> => ({
  ...GOLDMEND_PARTS[id],
  ...(back ? FROM_BEHIND[id] : {}),
});

/** Champions whose back is a shell or plate: no angel wings out of it. */
const SHELLS = new Set<CharacterId>([
  "terradon",
  "wombolder",
  "pangrove",
  "mossloth",
]);
/** A champion's back kind. */
export const backKind = (id: CharacterId): GoldmendBack =>
  SHELLS.has(id) ? "shell" : "angel";

/**
 * One detail of the champion kept on its angel wings: Lumoth's eye-spots as
 * gold marks, Cindrake's ember glow and Voltkit's spark at the feather
 * tips, Mystowl's star lining, Halcyra's blue and Glacelle's ice as a faint
 * inner tint, Glacelle's frost as snowflakes.
 */
export interface WingAccent {
  mark?: "eyespot" | "star" | "snowflake";
  tip?: string;
  tint?: string;
}
export const WING_ACCENT: Partial<Record<CharacterId, WingAccent>> = {
  lumoth: { mark: "eyespot" },
  cindrake: { tip: "#ff9a3c" },
  mystowl: { mark: "star" },
  halcyra: { tint: "#dce8ff" },
  glacelle: { tint: "#e3f4ff", mark: "snowflake" },
  voltkit: { tip: "#ffd84a" },
};

/**
 * The layer behind the body for the far wing in profile, where the `wings`
 * layer isn't behind it: Mystowl's folded wing is its near wing, drawn over
 * the body in profile (creature-profile.ts `profilePartOrder`).
 */
export const FAR_WING_LAYER: Partial<Record<CharacterId, CreaturePart>> = {
  mystowl: "backpiece",
};

/**
 * Wings a size smaller where the champion's own head pieces spread wide
 * (lead's review of pass 2, 14 Dec: at battle size the wings crowded
 * Tidefin's fronds, Auralynx's ring, Glacelle's horns and flaps, Shadopus's
 * big head): a share of the set's wing span.
 */
export const WING_SIZE: Partial<Record<CharacterId, number>> = {
  tidefin: 0.85,
  auralynx: 0.85,
  glacelle: 0.85,
  shadopus: 0.85,
};
