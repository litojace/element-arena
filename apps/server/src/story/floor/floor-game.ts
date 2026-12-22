/**
 * What a floor game writes for its stage (packages/shared/src/story/
 * types.ts, STORY_FLOOR_GAMES), beside the room every one of them shares
 * (floor-room.ts). Each is made for one fight, once the player is seated,
 * so it keeps that fight's state itself.
 */
import type {
  CharacterId,
  Fighter,
  Input,
} from "../../../../../packages/shared/src/index.js";
import type { StoryLine } from "../../../../../packages/shared/src/story/lines.js";
import type { StorySnapshot } from "../../../../../packages/shared/src/story/room-plan.js";
import type { Arena } from "../../simulation.js";
import type { StoryRun } from "../story-run.js";

/** What the room lets its game do. */
export interface FloorContext {
  arena: Arena;
  run: StoryRun;
  player: Fighter;
  /** Seat someone who is no champion, on the player's side or the other. */
  seat: (
    id: string,
    name: string,
    body: NonNullable<Fighter["body"]>,
    side: "yours" | "theirs",
  ) => Fighter;
  /** One of your party takes a place on the floor, and only watches. */
  stand: (champion: CharacterId) => Fighter;
  /** Someone the game seated is gone from the floor. */
  leave: (who: Fighter) => void;
  /** One of the story's lines in the callout row, or none. */
  say: (line: StoryLine | "") => void;
  /** The stage is won, with this line or with none. */
  finish: (line?: StoryLine) => void;
}

export interface FloorGame {
  /** One tick of the fight, after the room moved everyone. */
  step(dt: number): void;
  /**
   * The player's input before the room acts on it: what the game allows of
   * it. Skills and the ultimate rest in every floor game, so the room takes
   * them out after this.
   */
  allow?(input: Input): Input;
  /** The most a hit may take from this body now. */
  damageLimit?(body: Fighter): number;
  /** Its part of the story's snapshot. */
  snapshot(): Partial<StorySnapshot>;
}

export type FloorGameMaker = (context: FloorContext) => FloorGame;
