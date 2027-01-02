/**
 * What a finished match hands the results screen: one shape for every end
 * (docs/results-2-0.md). Each kind of match fills it in its own file
 * (pvp-end.ts, raid-end.ts, spire-end.ts, story-end.ts, watch-end.ts); the
 * screen draws what is there and never asks which mode it is.
 *
 * Plain text and numbers only, never markup: whoever draws a word escapes
 * it.
 */
import type { CharacterId, Fighter } from "@arena/shared";
import type { RaidBossId } from "../../../../../packages/shared/src/raid";
import type { StoryPayout } from "../../../../../packages/shared/src/story/rewards";
import type { StoryChapter } from "../../../../../packages/shared/src/story/types";
import type { IconName } from "../../menu-icons";
import type { NextPrize } from "../../spire/prize/next";
import type { FriendUp } from "../../story/friend-ups";

/** How it ended for you: a place in a free-for-all is neither. */
export type Mood = "win" | "loss" | "fine";

/** A bar that runs from where you were to where you are (0 to 1). */
export interface Meter {
  from: number;
  to: number;
  /** It filled and began again. */
  wraps?: boolean;
  /** What it says to a screen reader. */
  label: string;
}

/** Something a match moved: XP, your rank, the season, a mastery, coins. */
export interface Progress {
  /** Its picture goes by this too. */
  id: "coins" | "xp" | "rank" | "season" | "mastery" | "shards" | "best";
  /** What it is; empty where the gain says it all ("+100 XP"). */
  label: string;
  /** Where you stand now ("Lv 18", "Flare III"). */
  name?: string;
  /** The count beside it ("350 / 525 XP"). */
  count?: string;
  /** What this match added ("+250 XP"). */
  gain?: string;
  meter?: Meter;
  /** What comes next, or what it paid. */
  note?: string;
  /** Its own color where it has one: a rank's, a mastery tier's. */
  color?: string;
  falls?: boolean;
}

/** A big moment (a PvP rank's medal is its own badge): its medal, its word and what came with it. */
export interface Moment {
  id: string;
  /** The medal's stone (a CSS color). */
  color: string;
  mark: { text: string } | { icon: IconName } | { rank: string };
  title: string;
  note: string;
  /** The note is a coin amount: it wears the coins' gold. */
  inCoins?: boolean;
}

export interface EndButton {
  /** The element's id, which its action is found by (end-actions.ts). */
  id: string;
  icon?: IconName;
  label: string;
  /** Said by a screen reader in place of the label. */
  aria?: string;
  disabled?: boolean;
  /** What the action needs to know (a player's id, a bot's level). */
  value?: string;
}

/** Who stands on the court. */
export interface CastMember {
  id: string;
  name: string;
  champion: CharacterId;
  /** The fighter, for its skin and its victory. */
  fighter: Fighter;
  you: boolean;
  mood: Mood;
}
export type Cast =
  /** Your side, you first; a raid's team with its boss. */
  | {
      kind: "side";
      members: CastMember[];
      boss?: { id: RaidBossId; beaten: boolean };
    }
  /** Everyone for themselves, the first place first. */
  | { kind: "podium"; places: CastMember[] };

/** One of a story stage's three star goals. */
export interface StarGoal {
  text: string;
  lit: boolean;
  /** Won in this fight. */
  isNew: boolean;
}
/** What a story stage adds to its end. */
export interface StoryPart {
  goals: StarGoal[];
  /** Cosmetics the first clear gave (their ids). */
  items: readonly string[];
  /** The stage whose first clear this was: the Keeper's note it gave, if any. */
  firstClearOf?: string;
  /** The friendships this win raised. */
  friends: readonly FriendUp[];
  /** The stage's chapter: its chests' looks. */
  chapter?: StoryChapter;
  /** Star chests this fight opened, what was in each, and its titles' names. */
  chests: { stars: number; paid: StoryPayout; titles: string[] }[];
}

export type StatusTone = "busy" | "saved" | "error" | "plain";
/** One line on how the saving goes. */
export interface Status {
  tone: StatusTone;
  text: string;
}
/** What to reach next, a tip, or an offer with its buttons. */
export interface Note {
  text: string;
  offers?: EndButton[];
}

/** A cell of the Details table. */
export interface Cell {
  value: number;
  /** The best of its column, where a team is compared. */
  best?: boolean;
  /** Its share of the team's total, in percent. */
  share?: number;
}
export interface TableRow {
  id: string;
  name: string;
  you: boolean;
  /** The champion, and what else there is to say of them ("left"). */
  sub: string;
  color: string;
  tags: string[];
  /** The first row of the other side. */
  startsSide?: boolean;
  cells: Cell[];
}
export interface EndTable {
  head: { label: string; title: string }[];
  rows: TableRow[];
  /** What a column counts, under the table. */
  note?: string;
}
/** Everything else the match tells, one tap away. */
export interface Details {
  table?: EndTable;
  /** Single numbers: revives, downs, a checkpoint. */
  facts: { label: string; value: string }[];
  progress: Progress[];
  lines: string[];
  buttons: EndButton[];
}

/** The mode's color tokens (tokens.css): one color a mode, everywhere. */
export type ModeToken =
  "duel" | "teams" | "ffa" | "roulette" | "bots" | "raids" | "spire" | "story";

export interface EndView {
  mood: Mood;
  mode: { token: ModeToken; word: string; place: string };
  title: string;
  /** Under the title: the score, who won, how long it took. */
  line: string;
  cast: Cast;
  story?: StoryPart;
  /** The biggest first; the screen shows two, Details names them all. */
  moments: Moment[];
  /** The rewards row. */
  rewards: Progress[];
  status?: Status;
  /** What the Spire gives next, and how far it is. */
  prize?: NextPrize;
  note?: Note;
  /** Who is ready, over the main button. */
  ready?: string;
  /** None for somebody watching: they can only leave. */
  main?: EndButton;
  /** Another thing to do, as large as the way out: plain. */
  second?: EndButton;
  /** The way out, in red. None where the main button is the way on. */
  leave?: EndButton;
  details: Details;
}
