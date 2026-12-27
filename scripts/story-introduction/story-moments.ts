/**
 * Where a player can be in the story, and what the Lobby says then: one
 * list for both designs, so a card and the PLAY block never disagree.
 */
import { say } from "./words";

export type Moment = "before" | "underway" | "between" | "done";
export interface MomentView {
  moment: Moment;
  /** The chapter whose picture shows. */
  chapter: 1 | 2;
  /** The first thing to read, and a shorter one for a small block. */
  title: string;
  small: string;
  line: string;
  /** Stars won of those there are; none before the start. */
  stars?: { won: number; of: number };
  /** The card grows small: nothing waits for the player. */
  quiet: boolean;
  /** Not opened yet: the game's NEW mark. */
  isNew: boolean;
  /** Percent of the chapter's stages cleared. */
  cleared?: number;
}

export function momentView(moment: Moment): MomentView {
  const base = { moment, quiet: false, isNew: false };
  switch (moment) {
    case "before":
      return {
        ...base,
        chapter: 1,
        title: say("storymap.title"),
        small: say("storymap.title"),
        line: say("demo.invite"),
        isNew: true,
      };
    case "underway":
      return {
        ...base,
        chapter: 1,
        title: say("demo.at", { n: 1, stage: 4 }),
        small: say("demo.at.short", { n: 1, stage: 4 }),
        line: say("story.name.c1-t4"),
        stars: { won: 9, of: 24 },
        cleared: 3 / 8,
      };
    case "between":
      return {
        ...base,
        chapter: 2,
        title: say("demo.next", { n: 2 }),
        small: say("demo.next.short", { n: 2 }),
        line: say("storymap.region.2"),
        stars: { won: 21, of: 24 },
        isNew: true,
      };
    case "done":
      return {
        ...base,
        chapter: 2,
        title: say("demo.done"),
        small: say("demo.done"),
        line: say("demo.done.line"),
        stars: { won: 45, of: 48 },
        quiet: true,
      };
  }
}
