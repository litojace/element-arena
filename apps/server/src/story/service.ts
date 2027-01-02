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
import { friendPayoutsDue } from "../../../../packages/shared/src/story/friendship.js";
import {
  buildStoryState,
  progressWith,
  stageOpen,
  stageStars,
  storyProgressSchema,
  type StoryProgress,
  type StoryState,
} from "../../../../packages/shared/src/story/progress.js";
import {
  contentNeeded,
  knownChapter,
} from "../../../../packages/shared/src/story/releases.js";
import {
  storyStageReceipt,
  type StoryStageRecorded,
} from "../../../../packages/shared/src/story/rewards.js";
import {
  chapterStamps,
  stampRefs,
  type ChapterStamp,
} from "../../../../packages/shared/src/story/stamps.js";
import {
  ALL_STARS,
  isWinStars,
} from "../../../../packages/shared/src/story/star-goals.js";
import type {
  StoryChapter,
  StoryStage,
  StoryStageId,
} from "../../../../packages/shared/src/story/types.js";
import {
  notesWon,
  type KeeperNoteId,
} from "../../../../packages/shared/src/keeper-notes.js";
import { CLEAR_STAR } from "../../../../packages/shared/src/story/star-goals.js";
import { AccountError, type AccountProvider } from "../accounts.js";
import { storyDoor, type StoryAccess, type StoryPlayer } from "./access.js";
import type { StoryConfig } from "./config.js";
import { LostGoes } from "./lost-goes.js";
import type { StoryStore } from "./store.js";

/**
 * A stage the room won: who, which, the stars it earned, how long, with
 * whom, whether it was the stage's Encore (no rewards of its own), and
 * whether it was started before the story opened to players (access.ts).
 */
export interface StoryStageWon {
  accountId: string;
  stageId: StoryStageId;
  stars: number;
  seconds: number;
  champion: CharacterId;
  encore?: boolean;
  early?: boolean;
}

type Found = { chapter: StoryChapter; stage: StoryStage };
/** A stage a room lost: who, which, and how long it took. */
export type StoryStageLost = Pick<
  StoryStageWon,
  "accountId" | "stageId" | "seconds" | "encore"
>;

/**
 * A stage a player may start, whether before the story's opening, and their
 * lost goes of it in a row (lost-goes.ts).
 */
type ToStart = Found & { early: boolean; lostGoes: number };

export interface StoryService {
  /** Open to somebody, and to every player (access.ts). */
  readonly open: boolean;
  readonly openToAll: boolean;
  /** Whether the story is there for this player. */
  openTo(player: StoryPlayer | undefined): boolean;
  /** The signed-in player's state, cut to what their app can draw. */
  state(
    player: StoryPlayer,
    token: string,
    content: number,
  ): Promise<StoryState>;
  /** The chapter stamps on a player's card, for them or a friend looking. */
  stamps(viewer: StoryPlayer, playerId: string): Promise<ChapterStamp[]>;
  /**
   * The stage, if this player may start it now from an app with `content`:
   * the story open to them, its chapter released and shown to the app, the stage
   * known to the app and open in their progress (its Encore: its three
   * stars won). Throws why not.
   */
  stageToStart(
    player: StoryPlayer,
    stageId: StoryStageId,
    content: number,
    encore?: boolean,
  ): Promise<ToStart>;
  /** The Keepers' notes this player has won (keeper-notes.ts). Everyone at the
   *  Plaza hears them, so none before the story is open to every player. */
  notesOf(accountId: string): Promise<KeeperNoteId[]>;
  /** Save a won stage and pay what is due, once (the stage's room, at its end). */
  recordStage(won: StoryStageWon): Promise<StoryStageRecorded>;
  /** A lost stage saves nothing; its next go is a little gentler. */
  stageLost(lost: StoryStageLost): void;
}

const CHAMPIONS = new Set<string>(FIGHTER_IDS);

export function createStoryService(
  config: StoryConfig,
  provider: AccountProvider,
  store: StoryStore | undefined,
  log: (event: string, details: Record<string, unknown>) => void,
): StoryService {
  const door = storyDoor(config);
  const lostGoes = new LostGoes();
  /** The chapters without their order: none waits for the one before it. */
  const unordered = config.catalog.map((c) => ({ ...c, after: null }));
  const catalogOf = ({ atOnce }: StoryAccess) =>
    atOnce ? unordered : config.catalog;
  const rowOf = ({ releases }: StoryAccess, chapter: StoryChapter) =>
    releases.find((r) => r.chapter === chapter.id);
  const live = (access: StoryAccess) =>
    catalogOf(access).filter((c) => rowOf(access, c)?.released);
  // Refusals a player may read say what to do; the stage and its reason
  // go in `detail`, for the log.
  const closed = () =>
    new AccountError(404, "Story mode isn't open yet.", "story mode is off");
  /** This access, or the refusal of a story that isn't there. */
  const mustHave = (access: StoryAccess | undefined): StoryAccess => {
    if (!access) throw closed();
    return access;
  };
  /** A released stage and its chapter, or a refusal naming the stage. */
  const releasedStage = (access: StoryAccess, stageId: StoryStageId): Found => {
    const found = storyStage(stageId, catalogOf(access));
    if (!found || !rowOf(access, found.chapter)?.released)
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
  /** The player's progress, if the stage (or its Encore) is open in it; else a refusal. */
  const mustBeOpen = async (
    access: StoryAccess,
    accountId: string,
    found: Found,
    encore: boolean,
  ): Promise<StoryProgress> => {
    const progress = await storage().progressOf(accountId);
    const open = stageOpen(progress, found.chapter, found.stage, live(access));
    if (!open)
      throw new AccountError(
        409,
        "Clear the stages before this one first.",
        `story stage ${found.stage.id}: not open in the player's progress`,
      );
    if (encore && found.stage.encore === null)
      throw new AccountError(
        409,
        "This stage has no Encore.",
        `story stage ${found.stage.id}: an Encore it doesn't have`,
      );
    if (encore && stageStars(progress, found.stage.id) !== ALL_STARS)
      throw new AccountError(
        409,
        "Win all three stars first to play the Encore.",
        `story stage ${found.stage.id}: Encore before three stars`,
      );
    return progress;
  };

  return {
    open: door.open,
    openToAll: door.openToAll,
    openTo: (player) => !!door.forPlayer(player),
    async state(player, token, content) {
      const access = mustHave(door.forPlayer(player));
      const progress = storyProgressSchema.parse(
        await provider.rpc(token, "arena_story_state", { p_won_as: true }),
      );
      return {
        ...buildStoryState(
          progress,
          access.releases,
          content,
          catalogOf(access),
        ),
        ...(access.atOnce && { anyLevel: true }),
      };
    },
    async stamps(viewer, playerId) {
      const chapters = live(mustHave(door.forPlayer(viewer)));
      if (!chapters.length) return [];
      return chapterStamps(
        await storage().claimed(viewer.id, playerId, stampRefs(chapters)),
        chapters,
      );
    },
    async stageToStart(player, stageId, content, encore = false) {
      const access = mustHave(door.forPlayer(player));
      const found = releasedStage(access, stageId);
      const needs = contentNeeded(found.chapter, rowOf(access, found.chapter));
      const known =
        content >= needs ? knownChapter(found.chapter, content) : undefined;
      if (!known?.stages.some((s) => s.id === stageId))
        throw new AccountError(
          426,
          "Update the app to play this story stage.",
          `story stage ${stageId}: needs content ${Math.max(needs, found.stage.since)}, the app has ${content}`,
        );
      await mustBeOpen(access, player.id, found, encore);
      return {
        ...found,
        early: access.early,
        lostGoes: lostGoes.of(player.id, stageId),
      };
    },
    async notesOf(accountId) {
      const { everyones } = door;
      if (!everyones || !store) return [];
      const { stages } = await store.progressOf(accountId);
      const won = stages.filter((s) => (s.stars & CLEAR_STAR) !== 0);
      return notesWon(
        won.map((s) => s.id),
        live(everyones),
      );
    },
    stageLost({ accountId, stageId, seconds, encore = false }) {
      const goes = encore ? undefined : lostGoes.add(accountId, stageId);
      // Which stage is lost, and how often in a row (no account).
      log("arena-story-lost", { stage: stageId, encore, goes, seconds });
    },
    async recordStage(won) {
      // Won, whether or not it can be saved.
      if (!won.encore) lostGoes.clear(won.accountId, won.stageId);
      const access = mustHave(door.forStage(won.accountId, won.early === true));
      const found = releasedStage(access, won.stageId);
      const encore = won.encore === true;
      if (
        !isWinStars(won.stars) ||
        !(won.seconds > 0 && won.seconds <= 3600) ||
        !CHAMPIONS.has(won.champion)
      )
        // The stage's room sent a result that isn't a win: a server bug.
        throw new Error(
          `Story stage ${won.stageId}: not a win (stars ${won.stars}, ${won.seconds} s, ${won.champion}).`,
        );
      const progress = await mustBeOpen(access, won.accountId, found, encore);
      const recorded = await storage().recordStage(
        storyStageReceipt(
          found.chapter,
          { ...won, encore },
          friendPayoutsDue(progressWith(progress, won), live(access)),
        ),
      );
      // Which stage paid what (no account: its rows are the per-player record).
      log("arena-story-stage", {
        stage: won.stageId,
        encore,
        stars: recorded.stars,
        added: recorded.added,
        paid: recorded.paid.map((p) => p.ref),
        coins: recorded.paid.reduce((n, p) => n + p.coins, 0),
      });
      return recorded;
    },
  };
}
