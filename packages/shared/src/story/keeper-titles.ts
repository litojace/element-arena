import type { RaidBossId } from "../raid-roster.js";
import { C1_KEEPER_TITLE } from "./chapters/c1.js";

/**
 * The title each chapter's Keeper gives when it is beaten: the chapter ends
 * with it as a friend. Rare, source "story" (title-tier.ts); a row of
 * arena_titles in the Keeper's color (migrations 20261221120000 and
 * 20261224220000), its words `shop.title.<slug>` in every language. A
 * chapter pays its own by name (chapters/c1.ts, KEEPER). `keeper`: the raid boss's id.
 */
export const KEEPER_TITLES = {
  c1: { title: C1_KEEPER_TITLE, keeper: "grumblecrag" },
  c2: { title: "Tidelotl's Bestie", keeper: "tidewyrm" },
  c3: { title: "Inkpurr's Bestie", keeper: "gloomshade" },
  c4: { title: "Snoozaku's Bestie", keeper: "somnara" },
  c5: { title: "Prismell's Bestie", keeper: "prismatail" },
  c6: { title: "Lumiwick's Bestie", keeper: "emberwing" },
  c7: { title: "The Twins' Bestie", keeper: "storm-twins" },
} as const satisfies Record<string, { title: string; keeper: RaidBossId }>;
