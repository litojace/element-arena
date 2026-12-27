import { fileURLToPath } from "node:url";
import type { Page } from "playwright";
import type { RaidBossId } from "../../packages/shared/src/raid-roster";

/** The game's own copy of the switch, as the harness serves it. */
const SWITCH = `/@fs${fileURLToPath(
  new URL("../../apps/client/src/boss-skills/switch.ts", import.meta.url),
)}`;

/**
 * Has the page draw a boss's attacks anew, as the game does, or as in version
 * 1 (boss-skills/switch.ts): a test of version 1's own effects, which the
 * switch can bring back, asks for them before the battle loads.
 */
export const drawAttacksAnew = (page: Page, boss: RaidBossId, on: boolean) =>
  page.evaluate(
    async ([file, boss, on]) => {
      const { useBossSkills } = await import(file as string);
      useBossSkills(boss, on);
    },
    [SWITCH, boss, on] as const,
  );
