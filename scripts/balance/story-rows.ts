/** One stage played by story-stages.ts, as STORY_ROWS keeps it. */
export interface StoryStageRow {
  stage: string;
  kind: string;
  level: string;
  encore: boolean;
  games: number;
  seed: number;
  /** The share of their damage its foes dealt (foe-damage.ts). */
  foeDamage: number;
  wins: number;
  /** Of each win: its seconds, the health left and the lowest it went, in percent. */
  seconds: number[];
  left: number[];
  low: number[];
  /** Wins that earned each star, and all three in the one go. */
  stars: number[];
  allStars: number;
}
