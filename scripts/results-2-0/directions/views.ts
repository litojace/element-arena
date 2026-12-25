/**
 * The five ends the owner compares, as the one shape every kind of match
 * would hand the new results screen: a result, what it paid, the way on.
 * A direction draws these slots and never asks which mode it is. The numbers
 * are those the harness's match really ended with (ends.ts).
 */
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
  /** The court's picture: how far in, and which point of it is centred. */
  court: {
    zoom: number;
    x: number;
    y: number;
    /** A box (CSS px) where the match's fighters stand, and how far to its
     *  left the bare floor that covers them lies. */
    cover?: { x: number; y: number; w: number; h: number; from: number };
  };
}

const YOU: Actor = {
  champion: "voltkit",
  name: "tester",
  mood: "win",
  you: true,
};
const DOJO: View["court"] = {
  zoom: 1.76,
  x: 0,
  y: 0,
  cover: { x: 392, y: 146, w: 72, h: 88, from: 74 },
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

export const VIEWS: View[] = [
  {
    end: "duel-win",
    what: "1v1, thắng",
    mode: { token: "--mode-duel", word: "1v1 Duel", place: "Bamboo Dojo" },
    mood: "win",
    title: "Victory!",
    line: "3 – 1 against Kai",
    actors: [
      { ...YOU, victory: "twin-spark" },
      { champion: "cindrake", name: "Kai", mood: "loss" },
    ],
    rewards: [
      coins(45),
      xp,
      {
        kind: "rank",
        gain: "+14",
        label: "Flare III",
        bar: { from: 0.53, to: 0.77 },
      },
    ],
    next: "Flare II in 14 points",
    main: { label: "Rematch", icon: "again", note: "0/2 ready" },
    leave: "Lobby",
    court: DOJO,
  },
  {
    end: "duel-loss",
    what: "1v1, thua",
    mode: { token: "--mode-duel", word: "1v1 Duel", place: "Bamboo Dojo" },
    mood: "loss",
    title: "Good fight!",
    line: "1 – 3 against Kai",
    actors: [
      { ...YOU, mood: "loss" },
      { champion: "cindrake", name: "Kai", mood: "win" },
    ],
    rewards: [
      coins(10),
      xp,
      {
        kind: "rank",
        gain: "−12",
        label: "Flare III",
        bar: { from: 0.77, to: 0.57 },
      },
    ],
    next: "Flare II is 26 points away",
    main: { label: "Rematch", icon: "again", note: "0/2 ready" },
    leave: "Lobby",
    court: DOJO,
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
      { champion: "cindrake", name: "Kai", mood: "fine", place: 2 },
      { champion: "auralynx", name: "Mina", mood: "loss", place: 4 },
    ],
    rewards: [xp],
    next: "Just 1 round behind Kai",
    main: { label: "Rematch", icon: "again", note: "0/4 ready" },
    leave: "Lobby",
    court: DOJO,
  },
  {
    end: "raid-clear",
    what: "Raid, hạ boss",
    mode: { token: "--mode-raids", word: "Boss raid", place: "2 raiders" },
    mood: "win",
    title: "Cragmuff defeated!",
    line: "1:44 together · 8,015 damage",
    actors: [YOU, { champion: "cindrake", name: "Kai", mood: "win" }],
    boss: "grumblecrag",
    rewards: [
      // Main's party reward (PARTY_WIN), not on claude/game-2-0 yet.
      { kind: "coins", gain: "+60", label: "First win with a friend today!" },
      xp,
    ],
    main: { label: "Run again", icon: "again", note: "0/2 ready" },
    leave: "Menu",
    court: { zoom: 1.45, x: 0.35, y: 0 },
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
    court: { zoom: 1.2, x: 0.3, y: 0.3 },
  },
];
