/**
 * Keepers in your den (docs/den-keepers.md, migration 20261222200000): the
 * bosses a player befriended in the story, and who of them is in. The
 * party's stage and the player's own Lobby both read it here.
 *
 * - GET  /api/account/den-keepers                  { friends, home, waiting }
 * - POST /api/account/den-keepers { keeper, home } the same, after the choice
 *
 * While story mode is off (STORY_ENABLED) nobody has any, the database is
 * never asked, and the choice answers 404.
 */
import type { Express, NextFunction, Request, Response } from "express";
import { z } from "zod";
import {
  isDenKeeperId,
  keepersBefriended,
  moveKeeper,
  NO_KEEPERS,
  settleKeepers,
  type DenKeepers,
} from "../../../packages/shared/src/den-keepers.js";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster.js";
import { storyProgressSchema } from "../../../packages/shared/src/story/progress.js";
import { CLEAR_STAR } from "../../../packages/shared/src/story/star-goals.js";
import { AccountError, authorize, type AccountProvider } from "./accounts.js";
import type { StoryConfig } from "./story/config.js";

export interface DenKeepersService {
  readonly enabled: boolean;
  /** The player's Keepers, read with their own token. */
  of(token: string): Promise<DenKeepers>;
  /** Call one in or send it out. */
  setHome(
    token: string,
    keeper: RaidBossId,
    home: boolean,
  ): Promise<DenKeepers>;
}

const rowSchema = z.object({
  progress: storyProgressSchema,
  home: z.array(z.string()),
  met: z.array(z.string()),
});
const choiceSchema = z
  .object({
    keeper: z.string().refine(isDenKeeperId, "There is no such Keeper"),
    home: z.boolean(),
  })
  .strict();

export function createDenKeepers(
  { enabled, catalog }: Pick<StoryConfig, "enabled" | "catalog">,
  provider: AccountProvider,
): DenKeepersService {
  const read = (answer: unknown): DenKeepers => {
    const { progress, ...choice } = rowSchema.parse(answer);
    const won = progress.stages
      .filter((s) => (s.stars & CLEAR_STAR) !== 0)
      .map((s) => s.id);
    return settleKeepers(keepersBefriended(won, catalog), choice);
  };
  return {
    enabled,
    async of(token) {
      if (!enabled) return NO_KEEPERS;
      return read(await provider.rpc(token, "arena_den_keepers", {}));
    },
    async setHome(token, keeper, home) {
      const now = await this.of(token);
      if (!now.friends.includes(keeper))
        throw new AccountError(
          409,
          "Befriend this Keeper in Story mode first.",
        );
      return read(
        await provider.rpc(token, "arena_den_keepers_choose", {
          p_home: moveKeeper(now, keeper, home).home,
          p_met: now.friends,
        }),
      );
    },
  };
}

export function installDenKeeperRoutes(
  app: Express,
  provider: AccountProvider,
  keepers: DenKeepersService,
) {
  const route =
    (answer: (req: Request, token: string) => Promise<DenKeepers>) =>
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const header = req.get("authorization") ?? "";
        const token = header.startsWith("Bearer ") ? header.slice(7) : "";
        await authorize(provider, token);
        res.setHeader("Cache-Control", "no-store");
        res.json(await answer(req, token));
      } catch (error) {
        next(error);
      }
    };
  app.get(
    "/api/account/den-keepers",
    route((_req, token) => keepers.of(token)),
  );
  if (keepers.enabled)
    app.post(
      "/api/account/den-keepers",
      route((req, token) => {
        const { keeper, home } = choiceSchema.parse(req.body);
        return keepers.setHome(token, keeper as RaidBossId, home);
      }),
    );
}
