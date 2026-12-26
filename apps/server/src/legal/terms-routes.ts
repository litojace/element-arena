/**
 * Agreeing to the Terms (packages/shared/src/terms.ts):
 *
 * - GET  /api/account/terms  the version in force, and yours.
 * - POST /api/account/terms  your yes to the version in force.
 *
 * The answer is only kept and told. Nothing else on the server looks at it:
 * apps 1.0 and 1.1 have no screen that asks, and must go on playing.
 */
import type { Express, NextFunction, Request, Response } from "express";
import {
  TERMS_API,
  TERMS_VERSION,
  agreeTermsSchema,
  type TermsStanding,
} from "../../../../packages/shared/src/terms.js";
import { AccountError, authorize, type AccountProvider } from "../accounts.js";

export function installTermsRoutes(
  app: Express,
  provider: AccountProvider,
  /** The Terms in force; null asks nobody. */
  version: string | null = TERMS_VERSION,
) {
  const signedIn =
    (answer: (req: Request, token: string) => Promise<unknown>) =>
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
    TERMS_API,
    signedIn(async (_req, token): Promise<TermsStanding> => {
      if (!version) return { version: null, agreed: null };
      const agreed = await provider.rpc(token, "arena_my_terms", {});
      return { version, agreed: typeof agreed === "string" ? agreed : null };
    }),
  );
  app.post(
    TERMS_API,
    signedIn(async (req, token) => {
      const said = agreeTermsSchema.parse(req.body);
      if (said.version !== version)
        throw new AccountError(409, "The terms have changed. Try again.");
      await provider.rpc(token, "arena_agree_terms", { p_version: version });
      return { ok: true };
    }),
  );
}
