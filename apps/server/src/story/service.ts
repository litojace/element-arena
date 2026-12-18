/**
 * Story mode on the game server: a player's state for their app, whether a
 * stage may start for them, and a won stage saved and paid.
 *
 * Only the server decides a stage was won: `recordStage` is called by the
 * stage's room when it ends (04-systems.md, section 3), never by a route,
 * so no client can claim a stage or its reward. Every reward is paid once
 * per account by the database (rewards.ts in packages/shared/src/story/).
 */
import {
  FIGHTER_IDS,
  type CharacterId,
} from "../../../../packages/shared/src/index.js";
import { storyStage } from "../../../../packages/shared/src/story/catalog.js";
import {
  buildStoryState,
  stageOpen,
  storyProgressSchema,
  type StoryState,
} from "../../../../packages/shared/src/story/progress.js";
import { knownChapter } from "../../../../packages/shared/src/story/releases.js";
import {
  storyStageReceipt,
  type StoryStageRecorded,
} from "../../../../packages/shared/src/story/rewards.js";
import { isWinStars } from "../../../../packages/shared/src/story/star-goals.js";
import type {
  StoryChapter,
  StoryStage,
  StoryStageId,
} from "../../../../packages/shared/src/story/types.js";
import { AccountError, type AccountProvider } from "../accounts.js";
import type { StoryConfig } from "./config.js";
import type { StoryStore } from "./store.js";

/** A stage the room won: who, which, the stars it earned, how long, with whom. */
export interface StoryStageWon {
  accountId: string;
  stageId: StoryStageId;
  stars: number;
  seconds: number;
  champion: CharacterId;
}

export interface StoryService {
  readonly enabled: boolean;
  /** The signed-in player's state, cut to what their app can draw. */
  state(token: string, content: number): Promise<StoryState>;
  /**
   * The stage, if this player may start it now from an app with `content`:
   * story mode on, its chapter released and known to the app, the stage
   * known to the app and open in their progress. Throws why not.
   */
  stageToStart(
    accountId: string,
    stageId: StoryStageId,
    content: number,
  ): Promise<{ chapter: StoryChapter; stage: StoryStage }>;
  /** Save a won stage and pay what is due, once (the stage's room, at its end). */
  recordStage(won: StoryStageWon): Promise<StoryStageRecorded>;
}

const CHAMPIONS = new Set<string>(FIGHTER_IDS);

export function createStoryService(
  config: StoryConfig,
  provider: AccountProvider,
  store: StoryStore | undefined,
  log: (event: string, details: Record<string, unknown>) => void,
): StoryService {
  const { catalog, released } = config;
  // Refusals a player may read say what to do; the stage and its reason
  // go in `detail`, for the log.
  const closed = () =>
    new AccountError(404, "Story mode isn't open yet.", "story mode is off");
  /** A released stage and its chapter, or a refusal naming the stage. */
  const releasedStage = (stageId: StoryStageId) => {
    if (!config.enabled) throw closed();
    const found = storyStage(stageId, catalog);
    if (!found || !released.includes(found.chapter.id))
      throw new AccountError(
        404,
        "That story stage isn't out yet.",
        `story stage ${stageId}: not in a released chapter`,
      );
    return found;
  };
  const storage = () => {
    if (!store)
      throw new AccountError(503, "Story progress needs server storage.");
    return store;
  };
  const live = () => catalog.filter((c) => released.includes(c.id));
  /** Throws unless the stage is open in the player's saved progress. */
  const mustBeOpen = async (
    accountId: string,
    found: { chapter: StoryChapter; stage: StoryStage },
  ) => {
    const progress = await storage().progressOf(accountId);
    if (!stageOpen(progress, found.chapter, found.stage, live()))
      throw new AccountError(
        409,
        "Clear the stages before this one first.",
        `story stage ${found.stage.id}: not open in the player's progress`,
      );
  };

  return {
    enabled: config.enabled,
    async state(token, content) {
      if (!config.enabled) throw closed();
      const progress = storyProgressSchema.parse(
        await provider.rpc(token, "arena_story_state", {}),
      );
      return buildStoryState(progress, released, content, catalog);
    },
    async stageToStart(accountId, stageId, content) {
      const found = releasedStage(stageId);
      const known = knownChapter(found.chapter, content);
      if (!known?.stages.some((s) => s.id === stageId))
        throw new AccountError(
          426,
          "Update the app to play this story stage.",
          `story stage ${stageId}: needs content ${found.stage.since}, the app has ${content}`,
        );
      await mustBeOpen(accountId, found);
      return found;
    },
    async recordStage(won) {
      const found = releasedStage(won.stageId);
      if (
        !isWinStars(won.stars) ||
        !(won.seconds > 0 && won.seconds <= 3600) ||
        !CHAMPIONS.has(won.champion)
      )
        // The stage's room sent a result that isn't a win: a server bug.
        throw new Error(
          `Story stage ${won.stageId}: not a win (stars ${won.stars}, ${won.seconds} s, ${won.champion}).`,
        );
      await mustBeOpen(won.accountId, found);
      const recorded = await storage().recordStage(
        storyStageReceipt(found.chapter, won),
      );
      // Which stage paid what (no account: its rows are the per-player record).
      log("arena-story-stage", {
        stage: won.stageId,
        stars: recorded.stars,
        added: recorded.added,
        paid: recorded.paid.map((p) => p.ref),
        coins: recorded.paid.reduce((n, p) => n + p.coins, 0),
      });
      return recorded;
    },
  };
}
