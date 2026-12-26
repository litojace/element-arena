import { StormTwinsArena } from "./raid-storm-twins.js";
import { EmberwingArena } from "./raid-emberwing.js";
import { PrismatailArena } from "./raid-prismatail.js";
import type {
  RaidBossId,
  RaidVariant,
} from "../../../packages/shared/src/raid.js";
import { RaidArena } from "./raid.js";
import { TidewyrmArena } from "./raid-tidewyrm.js";
import { SomnaraArena } from "./raid-somnara.js";
import { GloomshadeArena } from "./raid-gloomshade.js";
import { AscendantCragmuffArena } from "./raid-ascendant-cragmuff.js";
import { AscendantTidelotlArena } from "./raid-ascendant-tidelotl.js";
import { AscendantInkpurrArena } from "./raid-ascendant-inkpurr.js";
import { AscendantSnoozakuArena } from "./raid-ascendant-snoozaku.js";
import { AscendantPrismellArena } from "./raid-ascendant-prismell.js";
import { AscendantLumiwickArena } from "./raid-ascendant-lumiwick.js";
import { AscendantStormTwinsArena } from "./raid-ascendant-storm-twins.js";

/**
 * A raid room for a boss: each built boss has its own arena class. An
 * Ascendant variant (the Spire's boss floors) is its own class too; a boss
 * without one plays its ordinary raid.
 */
export function createRaidArena(
  code: string,
  boss: RaidBossId = "grumblecrag",
  opts: { variant?: RaidVariant } = {},
): RaidArena {
  if (opts.variant === "ascendant" && boss === "grumblecrag")
    return new AscendantCragmuffArena(code);
  if (opts.variant === "ascendant" && boss === "tidewyrm")
    return new AscendantTidelotlArena(code);
  if (opts.variant === "ascendant" && boss === "gloomshade")
    return new AscendantInkpurrArena(code);
  if (opts.variant === "ascendant" && boss === "somnara")
    return new AscendantSnoozakuArena(code);
  if (opts.variant === "ascendant" && boss === "prismatail")
    return new AscendantPrismellArena(code);
  if (opts.variant === "ascendant" && boss === "emberwing")
    return new AscendantLumiwickArena(code);
  if (opts.variant === "ascendant" && boss === "storm-twins")
    return new AscendantStormTwinsArena(code);
  return new RAID_ROOMS[boss](code, boss);
}

/** Each boss's own raid room (a story Keeper stage plays it too). */
export const RAID_ROOMS: Record<
  RaidBossId,
  new (code: string, boss: RaidBossId) => RaidArena
> = {
  grumblecrag: RaidArena,
  tidewyrm: TidewyrmArena,
  gloomshade: GloomshadeArena,
  somnara: SomnaraArena,
  prismatail: PrismatailArena,
  emberwing: EmberwingArena,
  "storm-twins": StormTwinsArena,
};
