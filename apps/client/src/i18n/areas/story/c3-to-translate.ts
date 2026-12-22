/**
 * Chapter 3's newest lines, still in English in the other five languages:
 * each language's c3 file spreads them until its own words come. The file
 * goes when they have.
 */
import { storyC3 } from "./c3-en";

const TO_TRANSLATE = [
  "story.ch3.row.winThemBack",
  "story.ch3.gardener.meAgain",
  "story.ch3.gardener.oneInTheMaze",
  "story.ch3.maze.echoesOnRoof",
  "story.ch3.wick.imWick",
  "story.ch3.wick.guard",
  "story.ch3.wick.thanks",
  "story.ch3.teahouse.oldFights",
  "story.ch3.roof.lamplighter",
  "story.ch3.roof.lostOnce",
  "story.ch3.gate.darkFirst",
  "story.ch3.gate.bringMyLight",
  "story.ch3.yard.shineTheLight",
  "story.ch3.shadow.noNeedToHide",
  "story.ch3.shadow.meNow",
  "story.ch3.noteBack",
  "story.ch3.boat.keepLooking",
  "story.name.c3-t1",
  "story.name.c3-t2",
  "story.name.c3-t4",
  "story.name.c3-t5",
  "story.name.c3-t7",
] as const;

export const c3ToTranslate = Object.fromEntries(
  TO_TRANSLATE.map((key) => [key, storyC3[key]]),
) as Pick<typeof storyC3, (typeof TO_TRANSLATE)[number]>;
