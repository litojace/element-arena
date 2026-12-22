/**
 * Raids: the Raid Hall, a boss's page, the briefing, the fight's callouts
 * and HUD, the rites and the results (ui-en.ts), and the raid data from
 * packages/shared translated by id (data-en.ts).
 * Keys start with "raid.". docs/localization.md: the voice of each language.
 * Each other language has the same two parts (ui-vi.ts and data-vi.ts…),
 * joined in its own file (vi.ts…).
 */
import { raidData } from "./data-en";
import { raidUi } from "./ui-en";

export const raid = { ...raidUi, ...raidData };
