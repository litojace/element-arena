import type { Express, NextFunction, Request, Response } from "express";
import {
  wardrobeNewSchema,
  wardrobeSeenSchema,
} from "../../../../packages/shared/src/wardrobe.js";
import { authorize, type AccountProvider } from "../accounts.js";

/**
 * The Wardrobe's NEW marks (migration 20261224200000_wardrobe_new_marks.sql,
 * docs/wardrobe-new-marks.md):
 *
 * - GET  /api/wardrobe/new    your items you haven't looked at yet;
 * - POST /api/wardrobe/seen   you looked at these; answers what is still new.
 *
 * The database works out what is new with the player's own login; these
 * routes only check shapes.
 */
export function installWardrobeRoutes(app: Express, provider: AccountProvider) {
  const route =
    (ask: (req: Request, token: string) => Promise<unknown>) =>
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const header = req.get("authorization") ?? "";
        const token = header.startsWith("Bearer ") ? header.slice(7) : "";
        await authorize(provider, token, false);
        res.setHeader("Cache-Control", "no-store");
        res.json(wardrobeNewSchema.parse(await ask(req, token)));
      } catch (error) {
        next(error);
      }
    };

  app.get(
    "/api/wardrobe/new",
    route((_req, token) => provider.rpc(token, "arena_wardrobe_new", {})),
  );
  app.post(
    "/api/wardrobe/seen",
    route((req, token) => {
      const { items } = wardrobeSeenSchema.parse(req.body);
      return provider.rpc(token, "arena_wardrobe_seen", { p_items: items });
    }),
  );
}
