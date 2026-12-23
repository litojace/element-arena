import type { Express, NextFunction, Request, Response } from "express";
import type { Account } from "../../../../packages/shared/src/accounts.js";
import {
  giftIsEmpty,
  mailGivenSchema,
  mailClaimSchema,
  mailReadSchema,
  mailboxSchema,
  sendMailSchema,
} from "../../../../packages/shared/src/mail.js";
import { z } from "zod";
import { authorize, type AccountProvider } from "../accounts.js";

/**
 * System mail (migration 20261217120000_system_mail.sql,
 * docs/system-mail.md): notices and gifts from the team in the chat's
 * System tab.
 *
 * - GET  /api/mail             your mail and the server's time;
 * - POST /api/mail/read        you opened these;
 * - POST /api/mail/claim       take one mail's gift (once an account);
 * - GET  /api/admin/mail       the latest sent, with read and claim counts;
 * - POST /api/admin/mail       send one (to everyone or one account);
 * - POST /api/admin/mail/end   end one early;
 * - GET  /api/admin/mail/catalog  what a gift can hold (the form's pickers).
 *
 * The database decides everything a player may do (who a mail is for,
 * expiry, one claim) with the player's own login; these routes check
 * shapes, log, and tell open games that mail came.
 */
export interface MailHooks {
  /** Tell open games mail came: every game, or one account's. */
  notify(target: "all" | { accountId: string }): void;
  /** A claim paid something: the account's coins and things changed. */
  onPlayerChanged(accountId: string): void;
  log(event: string, details: Record<string, unknown>): void;
}

export function installMailRoutes(
  app: Express,
  provider: AccountProvider,
  hooks: MailHooks,
) {
  const route =
    (
      admin: boolean,
      action: (
        req: Request,
        res: Response,
        token: string,
        account: Account,
      ) => Promise<void>,
    ) =>
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const header = req.get("authorization") ?? "";
        const token = header.startsWith("Bearer ") ? header.slice(7) : "";
        const account = await authorize(provider, token, admin);
        res.setHeader("Cache-Control", "no-store");
        await action(req, res, token, account);
      } catch (error) {
        next(error);
      }
    };

  app.get(
    "/api/mail",
    route(false, async (_req, res, token) => {
      res.json(
        mailboxSchema.parse(await provider.rpc(token, "arena_my_mail", {})),
      );
    }),
  );
  app.post(
    "/api/mail/read",
    route(false, async (req, res, token) => {
      const { ids } = mailReadSchema.parse(req.body);
      await provider.rpc(token, "arena_mail_read", { p_ids: ids });
      res.json({ ok: true });
    }),
  );
  app.post(
    "/api/mail/claim",
    route(false, async (req, res, token, account) => {
      const { id } = mailClaimSchema.parse(req.body);
      const given = mailGivenSchema.parse(
        await provider.rpc(token, "arena_mail_claim", { p_id: id }),
      );
      // Which mail paid how much (no account: the database row is the
      // per-account record).
      hooks.log("arena-mail-claim", {
        mail: id,
        coins: given.coins,
        shards: given.shards?.amount ?? 0,
        items: given.items.length,
        titles: given.titles.length,
        alreadyOwned: given.alreadyOwned.length,
      });
      hooks.onPlayerChanged(account.id);
      res.json(given);
    }),
  );

  app.get(
    "/api/admin/mail",
    route(true, async (_req, res, token) => {
      res.json(await provider.rpc(token, "arena_admin_mail", {}));
    }),
  );
  app.post(
    "/api/admin/mail",
    route(true, async (req, res, token) => {
      const data = sendMailSchema.parse(req.body);
      const gift = giftIsEmpty(data.gift) ? null : data.gift;
      const sent = z
        .object({ id: z.number().int().positive(), reach: z.number().int() })
        .passthrough()
        .parse(
          await provider.rpc(token, "arena_admin_send_mail", {
            p_title: data.title,
            p_body: data.body,
            p_gift: gift,
            p_player: data.playerId,
            p_hours: data.hours,
            p_include_new: data.includeNew,
            p_translations: data.translations,
          }),
        );
      hooks.log("arena-mail-send", {
        mail: sent.id,
        audience: data.audience,
        includeNew: data.includeNew,
        languages: Object.keys(data.translations),
        reach: sent.reach,
        hours: data.hours,
        gift: gift ? Object.keys(gift) : [],
      });
      hooks.notify(data.playerId ? { accountId: data.playerId } : "all");
      res.json(sent);
    }),
  );
  // What a gift can hold: shop items, titles, champions (the form's pickers).
  app.get(
    "/api/admin/mail/catalog",
    route(true, async (_req, res, token) => {
      res.json(await provider.rpc(token, "arena_admin_mail_catalog", {}));
    }),
  );
  app.post(
    "/api/admin/mail/end",
    route(true, async (req, res, token) => {
      const { id } = mailClaimSchema.parse(req.body);
      await provider.rpc(token, "arena_admin_end_mail", { p_id: id });
      hooks.log("arena-mail-end", { mail: id });
      hooks.notify("all");
      res.json({ ok: true });
    }),
  );
}
