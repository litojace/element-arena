/**
 * Chapter 4's lines that have no Vietnamese yet: the pages agreed on
 * 22 Dec 2026 (docs/story/read-through/chapter-4-english.md on
 * claude/story-read-through). c4-vi.ts starts from these until the
 * owner has said yes to the Vietnamese (docs/story/read-through/
 * chapter-4-words.txt on claude/story-languages); then this file goes. It must be gone
 * before the chapter's pull request.
 */
import { storyC4 } from "./c4-en";

/** New lines: English in Vietnamese for now. */
const NEW = [
  "story.ch4.before.hum",
  "story.ch4.before.count",
  "story.ch4.before.mystowlSaw",
  "story.ch4.opening.skye",
  "story.ch4.opening.logbook",
  "story.ch4.opening.meditating",
  "story.ch4.opening.goUp",
  "story.ch4.opening.explain",
  "story.ch4.roof.strongest",
  "story.ch4.roof.onTheBridge",
  "story.ch4.field.popped",
  "story.ch4.field.taller",
  "story.ch4.field.beBig",
  "story.ch4.captain.title",
  "story.ch4.field.smallAgain",
  "story.ch4.edge.echoesToo",
  "story.ch4.edge.allFive",
  "story.ch4.dome.foresee",
  "story.ch4.dome.isThatWhat",
  "story.ch4.dome.theStars",
  "story.ch4.dome.otherMallet",
  "story.ch4.bridge.whosTheGardener",
  "story.ch4.bridge.whatDidYouSee",
  "story.ch4.bridge.zzz",
  "story.ch4.bridge.notAsleep",
  "story.ch4.bridge.doItWrong",
  "story.ch4.bridge.home",
  "story.ch4.bridge.sitStill",
  "story.ch4.bridge.toMakeMochi",
  "story.ch4.bridge.done",
  "story.ch4.nest.getOut",
  "story.ch4.nest.spoilTheEnding",
  "story.ch4.nest.keepGoing",
  "story.ch4.morning.gotOut",
  "story.ch4.morning.inShifts",
  "story.ch4.morning.finishedBoo",
  "story.ch4.evening.notMountain",
  "story.ch4.evening.notSea",
  "story.ch4.evening.hidesBetter",
  "story.ch4.evening.inMyMouth",
  "story.ch4.evening.gettingWorse",
  "story.ch4.evening.hearNothing",
  "story.ch4.evening.nothingAtAll",
  "story.ch4.evening.notAKeeper",
  "story.ch4.evening.youIn",
  "story.ch4.evening.somebodyShould",
  "story.ch4.evening.midnightSun",
  "story.why.c4-t1",
  "story.why.c4-t2",
  "story.why.c4-t4",
  "story.why.c4-s1",
  "story.why.c4-t5",
  "story.why.c4-t6",
  "story.why.c4-t7",
  "story.why.c4-t8",
] as const satisfies readonly (keyof typeof storyC4)[];

/**
 * Lines whose English changed: the Vietnamese still says the old ones.
 */
export const STORY_C4_REWORDED = [
  "story.ch4.dome.thatWasMe",
  "story.ch4.bridge.goAndAsk",
  "story.ch4.bridge.anythingNice",
  "story.ch4.bridge.guardMortar",
  "story.ch4.nest.theDreamer",
  "story.ch4.morning.firstInWeeks",
  "story.ch4.morning.nobodys",
  "story.ch4.morning.smelledMochi",
  "story.ch4.evening.missedABeat",
  "story.ch4.evening.weFindIt",
  "story.ch4.evening.outThere",
] as const satisfies readonly (keyof typeof storyC4)[];

type Untold = Pick<typeof storyC4, (typeof NEW)[number]>;
export const STORY_C4_UNTOLD = Object.fromEntries(
  NEW.map((key) => [key, storyC4[key]]),
) as unknown as Untold;
