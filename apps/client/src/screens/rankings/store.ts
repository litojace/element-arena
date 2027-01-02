import {
  friendsBoardSchema,
  leaderboardSchema,
} from "../../../../../packages/shared/src/accounts";
import { rankingsSchema } from "../../../../../packages/shared/src/rankings/api";
import { weekendCupSchema } from "../../../../../packages/shared/src/weekend-cup";
import type { MessageKey } from "../../i18n/lines";
import { t } from "../../i18n";
import { problemLine } from "../../net/api-problem";
import type { RanksData } from "../ranks-view";

/** What the Ranks screen shows from the server, and where each comes from. */
type Loaded = Omit<RanksData, "me">;
interface Source {
  path: string;
  /** Where its answer and its problem go in the screen's data. */
  into: keyof Loaded;
  problem: "problem" | "friendsProblem" | "cupProblem" | "rankingsProblem";
  read(raw: unknown): unknown;
  /** What was being done, for the problem's line, and its plain words. */
  doing: string;
  failed: MessageKey;
}
const SOURCES = {
  everyone: {
    path: "/api/leaderboard",
    into: "board",
    problem: "problem",
    read: (raw) => leaderboardSchema.parse(raw),
    doing: "loading the ranks",
    failed: "welcome.ranks.failed",
  },
  friends: {
    path: "/api/leaderboard/friends",
    into: "friends",
    problem: "friendsProblem",
    read: (raw) => friendsBoardSchema.parse(raw),
    doing: "loading friends' ranks",
    failed: "welcome.ranks.friendsFailed",
  },
  cup: {
    path: "/api/cup",
    into: "cup",
    problem: "cupProblem",
    read: (raw) => weekendCupSchema.parse(raw),
    doing: "loading the Cup",
    failed: "players.cup.failed",
  },
  rankings: {
    path: "/api/rankings",
    into: "rankings",
    problem: "rankingsProblem",
    read: (raw) => rankingsSchema.parse(raw),
    doing: "counting the ranks",
    failed: "rankings.failed",
  },
} satisfies Record<string, Source>;
export type RanksSource = keyof typeof SOURCES;

const nothing = (): Loaded => ({ board: null, friends: null });

/**
 * What Ranks was last shown, kept for its next open. `data` is the same
 * object until something in it changes, so a screen can tell.
 */
export class RanksStore {
  private loaded = nothing();
  /** The server's answer each part was read from. */
  private raws: Partial<Record<RanksSource, unknown>> = {};
  constructor(
    private fetchCopy: (path: string, maxAge?: number) => Promise<unknown>,
  ) {}
  get data(): Loaded {
    return this.loaded;
  }
  /** Another player: nothing of the last one. */
  forget() {
    this.loaded = nothing();
    this.raws = {};
  }
  /**
   * Ask for one part. `fresh` is read once the answer is here: false when
   * another player signed in meanwhile, and the answer is dropped.
   */
  async load(source: RanksSource, fresh: () => boolean, maxAge?: number) {
    const from: Source = SOURCES[source];
    if (this.loaded[from.problem]) this.set({ [from.problem]: "" });
    try {
      const raw = await this.fetchCopy(from.path, maxAge);
      // The copy it was drawn from: keep the same data.
      if (!fresh() || raw === this.raws[source]) return;
      const answer = from.read(raw);
      this.raws[source] = raw;
      this.set({ [from.into]: answer });
    } catch (error) {
      if (fresh())
        this.set({
          [from.problem]: problemLine(error, from.doing, t(from.failed)),
        });
    }
  }
  private set(part: Partial<Loaded>) {
    this.loaded = { ...this.loaded, ...part };
  }
}
