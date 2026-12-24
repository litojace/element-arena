import type { Express, NextFunction, Request, Response } from "express";
import {
  newItemsSchema,
  itemsSeenSchema,
} from "../../../../packages/shared/src/new-marks.js";
import { authorize, type AccountProvider } from "../accounts.js";

/**
 * The Wardrobe's NEW marks (migration 20261224220000_new_marks.sql,
 * docs/new-marks.md):
 *
 * - GET  /api/new-items    your items you haven't looked at yet;
 * - POST /api/new-items/seen   you looked at these; answers what is still new.
 *
 * The database works out what is new with the player's own login; these
 * routes only check shapes.
 */
export function installNewMarksRoutes(app: Express, provider: AccountProvider) {
  const route =
    (ask: (req: Request, token: string) => Promise<unknown>) =>
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const header = req.get("authorization") ?? "";
        const token = header.startsWith("Bearer ") ? header.slice(7) : "";
        await authorize(provider, token, false);
        res.setHeader("Cache-Control", "no-store");
        res.json(newItemsSchema.parse(await ask(req, token)));
      } catch (error) {
        next(error);
      }
    };

  app.get(
    "/api/new-items",
    route((_req, token) => provider.rpc(token, "arena_new_items", {})),
  );
  app.post(
    "/api/new-items/seen",
    route((req, token) => {
      const { items } = itemsSeenSchema.parse(req.body);
      return provider.rpc(token, "arena_new_items_seen", { p_items: items });
    }),
  );
}
