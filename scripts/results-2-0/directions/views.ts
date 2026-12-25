/**
 * The ends the owner looks at, as the one shape every kind of match
 * would hand the new results screen: a result, what it paid, the way on.
 * A direction draws these slots and never asks which mode it is. The numbers
 * are those the harness's match really ended with (ends.ts).
 */
import type { Ground } from "./ground";

export type Mood = "win" | "loss" | "fine";
export interface Actor {
  champion: string;
  name: string;
  mood: Mood;
  /** The victory scene it owns, played on a win. */
  victory?: string;
  /** Its place, where places are the result (free-for-all). */
  place?: number;
  you?: boolean;
}
export interface Reward {
  kind: "coins" | "xp" | "rank" | "best";
  gain: string;
  label: string;
  /** Where you stand now, 0 to 1. */
  bar?: { from: number; to: number };
}
/** A big moment: its medal, its word, what came with it. */
export interface Moment {
  /** A colour token, or a rank's own colour (accounts.ts RANKS). */
  color: string;
  mark: string;
  title: string;
  note: string;
}
/** Everything else a match tells, one tap away. */
export interface Details {
  title: string;
  /** The recap: a head, then a row for each fighter. */
  table: {
    head: string[];
    rows: { name: string; you?: boolean; cells: number[] }[];
  };
  tiles: {
    icon: string;
    color: string;
    label: string;
    value: string;
    gain: string;
    note: string;
    bar: { from: number; to: number };
  }[];
  lines: string[];
  buttons: { icon: string; label: string }[];
}
export interface View {
  /** The end it is drawn from (ends.ts). */
  end: string;
  /** Vietnamese, for the comparison's label. */
  what: string;
  /** The mode's colour token, on its word only. */
  mode: { token: string; word: string; place: string };
  mood: Mood;
  title: string;
  /** Said under the title: the score, who won, how long it took. */
  line: string;
  actors: Actor[];
  /** The boss of a raid (raidGuideBossFor's id). */
  boss?: string;
  rewards: Reward[];
  /** The next thing to reach; a loss always has one. */
  next?: string;
  main: { label: string; icon: string; note?: string };
  leave: string;
  ground: Ground;
  /** Seconds into the victory the picture is taken at, if not the best moment of
   *  the scene you own: a team is shown with its feet back on the floor. */
  at?: number;
  /** What only a few matches bring, the biggest first: two at most. */
  moments?: Moment[];
  details?: Details;
}

const YOU: Actor = {
  champion: "voltkit",
  name: "tester",
  mood: "win",
  you: true,
};
const KAI: Actor = { champion: "cindrake", name: "Kai", mood: "loss" };
const DOJO: Ground = { kind: "court", id: "classic", foot: 0.5, x: 640 };
const DUEL = {
  mode: { token: "--mode-duel", word: "1v1 Duel", place: "Bamboo Dojo" },
  main: { label: "Rematch", icon: "again", note: "0/2 ready" },
  leave: "Lobby",
  ground: DOJO,
};
const xp: Reward = {
  kind: "xp",
  gain: "+250 XP",
  label: "Lv 18",
  bar: { from: 0.19, to: 0.67 },
};
const coins = (n: number): Reward => ({
  kind: "coins",
  gain: `+${n}`,
  label: "Coins",
});
const rank = (
  gain: string,
  label: string,
  from: number,
  to: number,
): Reward => ({ kind: "rank", gain, label, bar: { from, to } });

export const VIEWS: View[] = [
  {
    ...DUEL,
    end: "duel-win",
    what: "1v1, thắng",
    mood: "win",
    title: "Victory!",
    line: "3 – 1 against Kai",
    actors: [{ ...YOU, victory: "twin-spark" }, KAI],
    rewards: [coins(45), xp, rank("+14", "Flare III", 0.2, 0.6)],
    next: "Flare II in 14 points",
  },
  {
    ...DUEL,
    end: "duel-loss",
    what: "1v1, thua",
    mood: "loss",
    title: "Good fight!",
    line: "1 – 3 against Kai",
    actors: [{ ...YOU, mood: "loss" }, KAI],
    rewards: [coins(10), xp, rank("−12", "Flare III", 0.6, 0.26)],
    next: "Flare II is 26 points away",
  },
  {
    ...DUEL,
    end: "duel-busy",
    what: "1v1, thắng, lên cấp và thăng hạng",
    mood: "win",
    title: "Victory!",
    line: "3 – 1 against Kai",
    actors: [{ ...YOU, victory: "season-ember-victory" }, KAI],
    moments: [
      {
        color: "#ff8a4c",
        mark: "II",
        title: "Flare II!",
        note: "Rank up",
      },
      {
        color: "var(--tx-time)",
        mark: "16",
        title: "Level 16!",
        note: "+30 coins",
      },
    ],
    rewards: [
      coins(95),
      { ...xp, label: "Lv 16", bar: { from: 0, to: 185 / 475 } },
      rank("+14", "Flare II", 0, 0.17),
    ],
    next: "Flare I in 29 points",
    details: {
      title: "Details",
      table: {
        head: ["Dealt", "Taken", "KOs", "Combos"],
        rows: [
          { name: "tester", you: true, cells: [1480, 975, 3, 4] },
          { name: "Kai", cells: [830, 1210, 1, 1] },
        ],
      },
      tiles: [
        {
          icon: "star",
          color: "var(--r-epic)",
          label: "Season",
          value: "Tier 2",
          gain: "+250",
          note: "300 / 800 to tier 3",
          bar: { from: 50 / 800, to: 300 / 800 },
        },
        {
          icon: "user",
          color: "#d69a6a",
          label: "Mastery",
          value: "Bronze",
          gain: "+1",
          note: "Voltkit 12 · Silver at 15: 100 coins",
          bar: { from: 6 / 10, to: 7 / 10 },
        },
      ],
      lines: [
        "XP: Match 75 · Missions 50 · Spark 125",
        "You vs Kai: 4–3 all time",
      ],
      buttons: [
        { icon: "friends", label: "Add friend" },
        { icon: "share", label: "Share result" },
      ],
    },
  },
  {
    end: "ffa-third",
    what: "Free-for-all, hạng ba",
    mode: { token: "--mode-ffa", word: "Free-for-all", place: "Bamboo Dojo" },
    mood: "fine",
    title: "3rd place",
    line: "Rae took it with 3 rounds",
    actors: [
      { ...YOU, mood: "fine", place: 3 },
      { champion: "tidefin", name: "Rae", mood: "win", place: 1 },
      { ...KAI, mood: "fine", place: 2 },
      { champion: "auralynx", name: "Mina", mood: "loss", place: 4 },
    ],
    rewards: [xp],
    next: "Just 1 round behind Kai",
    main: { label: "Rematch", icon: "again", note: "0/4 ready" },
    leave: "Lobby",
    ground: DOJO,
  },
  {
    end: "raid-four",
    what: "Raid, bốn người, hạ boss",
    mode: { token: "--mode-raids", word: "Boss raid", place: "4 raiders" },
    mood: "win",
    title: "Cragmuff defeated!",
    line: "1:44 together · 13,515 damage",
    actors: [
      { ...KAI, mood: "win" },
      YOU,
      { champion: "tidefin", name: "Rae", mood: "win" },
      { champion: "coilemur", name: "Mina", mood: "win" },
    ],
    boss: "grumblecrag",
    at: 2.8,
    rewards: [
      // Main's party reward (PARTY_WIN), not on claude/game-2-0 yet.
      {
        kind: "coins",
        gain: "+60",
        label: "Your first win with a friend today!",
      },
      xp,
    ],
    main: { label: "Run again", icon: "again", note: "0/4 ready" },
    leave: "Menu",
    ground: { kind: "raid", id: "raid-coliseum", foot: 0.5, x: 620 },
  },
  {
    end: "spire-fall",
    what: "Spire, gục ở tầng 4",
    mode: { token: "--mode-spire", word: "The Spire", place: "Floor 4" },
    mood: "loss",
    title: "Reached floor 4",
    line: "The Echoes held it this time",
    actors: [{ ...YOU, mood: "loss" }],
    rewards: [
      { kind: "coins", gain: "+25", label: "First clears" },
      { kind: "best", gain: "Floor 3", label: "Best floor" },
    ],
    next: "Clear floor 4 for a new best",
    main: { label: "Climb again", icon: "again", note: "From floor 1" },
    leave: "Menu",
    ground: { kind: "spire", id: "1", floor: 4, foot: 0.55, x: 640 },
  },
];
