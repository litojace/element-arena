/**
 * Fighter art and records shared by the Lobby stage and the roster (the
 * game's one fighter picker since UI remodel step 5: the rooms use the
 * roster too). The old room picker that lived here is gone.
 */
import { fighterPack } from "./animation/pack-config";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  fighterArt,
  liftedViewBox,
  scopeIds,
  stageLift,
  withSoftGround,
} from "./fighter-art";
import { STAGE_FLOOR_Y } from "./ground";
import { stagePicture } from "./art/stage-picture";
import { withStillCosmetics } from "./art/still-cosmetics";
import { lowGraphics } from "./graphics-quality";
import { CREATURE_VIEWBOX } from "./creature-design";
import type { RaidLoadout } from "../../../packages/shared/src/raid";
/** Your equipped Shop skins, shown on the roster cards and detail art. */
let worn: Partial<Record<CharacterId, { skin: string; stage: number }>> = {};
export function setWornSkins(value: typeof worn | undefined) {
  worn = value ?? {};
}
/** The Shop skin a fighter wears (and its awakening stage), if any. */
export const wornSkin = (id: CharacterId) => worn[id];
/** Your equipped shared looks (Colors, aura...), worn by every fighter. */
let wornLook: RaidLoadout = {};
export function setWornLook(value: RaidLoadout | undefined) {
  wornLook = value ?? {};
}
/** Keep Terradon's eye line aligned while giving its earless head the same
 * visual presence as the other portraits. The sprout remains inside frame. */
const rosterPortraitFrame = (id?: string) =>
  id === "terradon" ? "30 3 140 140" : "22 -8 156 156";
type WornSkin = { skin: string; stage: number } | null | undefined;
function art(
  id: CharacterId,
  large = false,
  scopeName?: string,
  skin: WornSkin = worn[id],
  look: RaidLoadout = wornLook,
) {
  const pack = fighterPack(id);
  if (pack && pack.kind !== "layered")
    return `<img class="creature-portrait" loading="lazy" decoding="async" src="/assets/fighters/${id}/${large ? pack.selection : pack.portrait}" alt="${CHARACTERS[id].name}">`;
  // Card and detail portrait of the same fighter need their own ids.
  const svg = fighterArt(id, large ? undefined : rosterPortraitFrame(id), skin);
  const framed = large ? withSoftGround(svg, id) : svg;
  const scope = scopeName ?? (large ? "detail" : "card");
  // As the Wardrobe shows it, in the fighter skin. No element aura: the
  // Shop, Wardrobe and battle rigs don't wear one either.
  return scopeIds(framed, scope);
}
/**
 * The padded frame the large fighter art is shown in wherever the live rig
 * lies over it (the roster's detail, the Lobby stage): the rig's selection
 * framing (SELECTION_PREVIEW) draws in exactly this frame.
 */
export const RIG_FRAME = "-20 -40 240 250";
/** The large fighter art with its worn skin and Colors, for a stage (the
 * Lobby's, the roster's). Each stage needs its own `scope` for its ids.
 * `skin` and `look`: another player's (a party member's); null for none.
 * `floor`: the art y of the stage's floor (ground.ts): the fighter is
 * raised or lowered so its feet stand on it. */
export function fighterStageArt(
  id: CharacterId,
  scope = "lobby",
  skin: WornSkin = worn[id],
  look: RaidLoadout = wornLook,
  floor: number = STAGE_FLOOR_Y,
) {
  const svg = art(id, true, scope, skin, look)
    .split(`viewBox="${CREATURE_VIEWBOX}"`)
    .join(`viewBox="${liftedViewBox(RIG_FRAME, stageLift(id, floor))}"`);
  // At Low, where the still is all a stage shows (no live rig over it),
  // one picture in the same box once drawn (art/stage-picture.ts): inline,
  // its ~440 elements were styled again on every screen's open and close.
  // Above Low the live rig draws the fighter and the still's own parts
  // step aside by class (style.css, lobby.css), its shadow staying: inline.
  if (!lowGraphics()) return svg;
  // The Aura and the skin's effects, which the live rig draws, go with it.
  return withStillCosmetics(
    stagePicture(
      `${id} ${JSON.stringify(skin ?? null)} ${JSON.stringify(look ?? {})} ${floor}`,
      svg,
    ),
    { champion: id, skin, aura: look?.aura },
  );
}
/** The live rig's `data-preview-look`: the equipped shared looks. */
export const previewLook = (look: RaidLoadout = wornLook) =>
  encodeURIComponent(JSON.stringify(look ?? {}));
/** Long range when the basic attack reaches across the arena, else close range. */
export function attackRange(id: CharacterId): "long" | "close" {
  return CHARACTERS[id].basic.range >= 400 ? "long" : "close";
}
/** Your matches per fighter (from your records), for mastery badges. */
let mastery: Record<
  string,
  { matches: number; wins: number; mastery?: number }
> = {};
export function setMastery(
  value: Record<string, { matches: number; wins: number; mastery?: number }>,
) {
  mastery = value;
}
/** Matches with a fighter that count for mastery (MASTERY_RULE: Easy bots
 *  don't), 0 until your records load. */
export function masteryMatches(id: CharacterId) {
  return mastery[id]?.mastery ?? mastery[id]?.matches ?? 0;
}
