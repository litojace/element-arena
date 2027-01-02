import type { LadderId } from "./ladders";

/** A made-up player and friends for the drafts. Nobody real. */
export const ME = { name: "tester", avatar: "ea-avatar-053" };
export const MINE: Record<LadderId, number> = {
  week: 12,
  collector: 39,
  raids: 13,
  spire: 24,
  fishing: 12,
  friends: 8,
  kindness: 4,
};
/** Stars of this week's seven days; null: still to come. */
export const WEEK_DAYS: readonly (number | null)[] = [
  4,
  0,
  3,
  1,
  4,
  null,
  null,
];
export const BEST_WEEK = 15;
export interface Person {
  name: string;
  avatar: string;
  n: number;
  me?: boolean;
}
const person = (name: string, a: number, n: number): Person => ({
  name,
  avatar: `ea-avatar-0${a}`,
  n,
});
export const FRIENDS_WEEK = [
  person("Aria", 56, 16),
  person("Dax", 66, 14),
  { ...ME, n: MINE.week, me: true },
  person("Cleo", 61, 12),
  person("Bram", 59, 6),
];
/** An open board: its top, then the players round you. */
export const EVERYONE_TOP = [
  person("Nori", 58, 25),
  person("Pip", 65, 25),
  person("Tam", 70, 23),
  person("Juno", 64, 21),
  person("Aria", 56, 16),
  person("Dax", 66, 14),
  { ...ME, n: MINE.week, me: true },
  person("Cleo", 61, 12),
  person("Milo", 69, 9),
  person("Bram", 59, 6),
  person("Otis", 68, 5),
  person("Wren", 60, 3),
];
/** The Spire's weekly challenge: seconds. */
export const RACE = [
  person("Dax", 66, 402),
  { ...ME, n: 447, me: true },
  person("Aria", 56, 471),
];
/** Each boss in the hall's order: stars and best times, solo and party. */
export const RAID_STARS: readonly {
  solo: number;
  party: number;
  soloTime?: number;
  partyTime?: number;
}[] = [
  { solo: 3, party: 3, soloTime: 171, partyTime: 148 },
  { solo: 2, party: 1, soloTime: 266, partyTime: 301 },
  { solo: 1, party: 2, soloTime: 312, partyTime: 244 },
  { solo: 0, party: 1, partyTime: 350 },
  { solo: 0, party: 0 },
  { solo: 0, party: 0 },
  { solo: 0, party: 0 },
];
/** Mastery matches and wins, by champion, most first; the rest untouched. */
export const PLAYED: Readonly<Record<string, [matches: number, wins: number]>> =
  {
    voltkit: [41, 23],
    cindrake: [22, 12],
    lumoth: [16, 7],
    mossloth: [9, 5],
    astrabun: [6, 2],
    tidefin: [3, 1],
  };
