/**
 * Stops the version 1.1 Reel when its words are not the game's (CLAUDE.md,
 * "What goes out uses the latest information"), read from the checkout it
 * runs in: the version on the App Store (README.md here).
 */
import { LOOK_ITEMS } from "../../../packages/shared/src/shop";
import { REWARD_ITEMS } from "../../../packages/shared/src/journey";
import { RAID_REWARDS } from "../../../packages/shared/src/raid";
import {
  SIGNATURE_ENTRANCES,
  SIGNATURE_VICTORIES,
} from "../../../apps/client/src/skins/signature";
import { SHOTS } from "./plan";
import { LINES } from "./words";

/** The Founder aura came on its own (1.0 has it): not one of the redrawn. */
const NOT_REDRAWN = ["founder-aura"];

export function assertWordsTrue() {
  const items = [...LOOK_ITEMS, ...RAID_REWARDS, ...REWARD_ITEMS] as {
    id: string;
    name: string;
  }[];
  const auras = items.filter(
    (i) => / aura$/.test(i.name) && !NOT_REDRAWN.includes(i.id),
  ).length;
  const scenes =
    Object.keys(SIGNATURE_ENTRANCES).length +
    Object.keys(SIGNATURE_VICTORIES).length;
  const wrong: string[] = [];
  if (LINES.doughnut.small !== `${auras} fresh auras`)
    wrong.push(`"${LINES.doughnut.small}", the game has ${auras}`);
  if (!(scenes > 50 && LINES.supernova.big[0] === "Over 50"))
    wrong.push(`"${LINES.supernova.big[0]}", the game has ${scenes}`);
  for (const { shot, seats } of SHOTS)
    for (const { look } of seats)
      for (const id of Object.values(look ?? {}))
        if (!items.some((i) => i.id === id))
          wrong.push(`${shot} wears "${id}", which no player can have`);
        else if (id.startsWith("season-"))
          wrong.push(
            `${shot} wears "${id}", earned only in its season's month`,
          );
  if (wrong.length)
    throw new Error(`update-reel: ${wrong.join("; ")} (words.ts, plan.ts)`);
}
