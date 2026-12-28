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

/** An English line of the game's data or the server's, as 2.0 shows it. */
export const shownBossWords = (line: string) =>
  BOSS_RENAMES.reduce((said, { was, now }) => said.replaceAll(was, now), line);
