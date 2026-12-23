/**
 * Chapter 3's newest lines, still in English in the other five languages:
 * each language's c3 file spreads them until its own words come. The file
 * goes when they have.
 */
import { storyC3 } from "./c3-en";

const TO_TRANSLATE = ["story.win.c3-t8"] as const;

export const c3ToTranslate = Object.fromEntries(
  TO_TRANSLATE.map((key) => [key, storyC3[key]]),
) as Pick<typeof storyC3, (typeof TO_TRANSLATE)[number]>;
