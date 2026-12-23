/**
 * Tidelotl's own raid room, for its story (tidelotl.ts, nobody-leaves.ts):
 * the bubbles and islands that only TidewyrmArena has.
 */
import { TidewyrmArena } from "../../raid-tidewyrm.js";
import type { RaidStoryContext } from "../../raid-story.js";

export function lagoonOf({ arena }: RaidStoryContext): TidewyrmArena {
  if (arena instanceof TidewyrmArena) return arena;
  throw new Error(
    `Tidelotl's story needs its own raid room, not ${arena.raid.boss}'s (room ${arena.code})`,
  );
}
