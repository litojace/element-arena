/**
 * The server's story release list (docs/story/04-systems.md, section 0.5):
 * a row per chapter announced, in story order, saying whether it is out,
 * the day it is planned for (US Pacific), and, if a build drew it wrong,
 * the content version apps need for it above its own `since`
 * (`StoryRelease`, packages/shared/src/story/releases.ts).
 *
 * Players see a chapter only when its row says `released` and their app
 * carries its content; an announced row shows its number and day, "out
 * next Friday", on the world map. A chapter is released here, in a pull
 * request, once Apple has approved the app build that carries it, and
 * only while the STORY_ENABLED switch is on (config.ts).
 */
import type { StoryRelease } from "../../../../packages/shared/src/story/releases.js";

/** All seven chapters and the finale, out together (owner, 1 Jan 2027:
 *  "Mở hết một lượt"). */
export const STORY_RELEASES: readonly StoryRelease[] = [
  { chapter: "c1", released: true },
  { chapter: "c2", released: true },
  { chapter: "c3", released: true },
  { chapter: "c4", released: true },
  { chapter: "c5", released: true },
  { chapter: "c6", released: true },
  { chapter: "c7", released: true },
  { chapter: "finale", released: true },
];
