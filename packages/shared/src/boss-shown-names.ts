/**
 * What players of 2.0 read for a boss the game renamed. The owner renamed
 * the crab king with 2.0 (28 Dec 2026): Tidelotl became Crabalot (crab +
 * Camelot).
 *
 * Apps 1.x and 2.0 play on one server, in one room, over one database, and
 * 1.x looks some of the server's lines up by their English. So the server,
 * its messages, the rows in the database and every shared line the server
 * may send keep the old name, and only the 2.0 app (and the website) turns
 * it into the new one, here. Don't "fix" the old name in the shared data or
 * the server: when 1.x is retired, both go in one change, with a migration
 * (docs/champions-2-0-notes.md, "Cleanup once 2.0 is live").
 *
 * The server must never import this file
 * (tests/unit/boss-shown-names.test.ts).
 */
export const BOSS_RENAMES: readonly { was: string; now: string }[] = [
  { was: "Tidelotl", now: "Crabalot" },
];

/**
 * The rewards 2.0 draws with its own bosses' babies, as it describes them.
 * 1.x still draws the old ones, so raid.ts keeps their old words, whole lines.
 */
const REWARD_REWORDS: readonly { was: string; now: string }[] = [
  {
    was: "A baby snail with a crystal shell circles you, leaving a rainbow behind",
    now: "A baby snail with a disco-ball shell circles you, leaving a rainbow behind",
  },
  {
    was: "Two baby axolotls ride a ring-shaped stream that floats on bubbles",
    now: "Two baby crabs, sandcastles and all, ride a ring-shaped stream that floats on bubbles",
  },
  {
    was: "A little dream baku naps on a starry cloud behind you",
    now: "A sleepy little moon naps on a starry cloud behind you",
  },
];

/** An English line of the game's data or the server's, as 2.0 shows it. */
export const shownBossWords = (line: string) =>
  REWARD_REWORDS.find(({ was }) => was === line)?.now ??
  BOSS_RENAMES.reduce((said, { was, now }) => said.replaceAll(was, now), line);
