import type { Express, Request, Response, RequestHandler } from "express";
import { z } from "zod";
import type { AccountProvider } from "../accounts.js";
import {
  equipTitleSchema,
  type Account,
} from "../../../../packages/shared/src/accounts.js";
import { avatarSchema } from "../../../../packages/shared/src/avatars.js";
import { characterSchema } from "../../../../packages/shared/src/index.js";
import { DEN_IDS } from "../../../../packages/shared/src/lobby-dens.js";
import { PET_SPECIES_IDS } from "../../../../packages/shared/src/pets.js";
import {
  RAID_SLOTS,
  isWornSlot,
} from "../../../../packages/shared/src/raid.js";
import {
  wearSchema,
  type AccountChange,
  type WearPiece,
} from "../../../../packages/shared/src/wearing.js";
import { lookSlotOf, wearOne, wearPieces, wornLooks } from "./wear-pieces.js";

/** installAccountRoutes' wrapper: checks the login, passes failures on. */
type SignedInRoute = (
  admin: false,
  action: (
    req: Request,
    res: Response,
    token: string,
    account: Account,
  ) => Promise<void>,
) => RequestHandler;

/**
 * Wearing things: `POST /api/wear` takes any number of choices at once
 * (packages/shared/src/wearing.ts); the routes after it take one each, for
 * apps 1.x, with the bodies and answers those apps know.
 */
export function installWearRoutes(
  app: Express,
  provider: AccountProvider,
  route: SignedInRoute,
  onPlayerChanged: (id: string, what?: AccountChange) => void,
  /** Counts the pieces past a request's first against the player's allowance. */
  charge: (accountId: string, pieces: number) => void,
) {
  app.post(
    "/api/wear",
    route(false, async (req, res, token, account) => {
      const { pieces } = wearSchema.parse(req.body);
      charge(account.id, pieces.length - 1);
      const answer = await wearPieces(provider, token, pieces);
      const refused = new Set(answer.refused.map((r) => r.at));
      // Nobody else sees your den before your party asks (party-look).
      if (pieces.some((p, at) => p.kind !== "den" && !refused.has(at)))
        onPlayerChanged(account.id, "worn");
      res.setHeader("Cache-Control", "no-store");
      res.json(answer);
    }),
  );

  /** A route for one piece: its old body in, its old answer out. */
  const one = (
    path: string,
    parse: (body: unknown) => WearPiece,
    answer: (
      state: Awaited<ReturnType<typeof wearOne>>,
      piece: WearPiece,
    ) => unknown,
  ) =>
    app.post(
      path,
      route(false, async (req, res, token, account) => {
        const piece = parse(req.body);
        const state = await wearOne(provider, token, piece);
        if (piece.kind !== "den") onPlayerChanged(account.id, "worn");
        res.json(answer(state, piece));
      }),
    );
  one(
    "/api/account/title",
    (body) => ({
      kind: "title",
      titleId: equipTitleSchema.parse(body).titleId,
    }),
    () => ({ ok: true }),
  );
  one(
    "/api/account/avatar",
    (body) => ({
      kind: "avatar",
      ...z.object({ avatar: avatarSchema }).strict().parse(body),
    }),
    (_state, piece) => ({
      ok: true,
      avatar: (piece as Extract<WearPiece, { kind: "avatar" }>).avatar,
    }),
  );
  // Your den (packages/shared/src/lobby-dens.ts): the database decides what
  // is open (free, your level, bought); a change re-reads how your party
  // sees you (the client sends party-look).
  one(
    "/api/account/den",
    (body) => ({
      kind: "den",
      ...z
        .object({ den: z.enum(DEN_IDS) })
        .strict()
        .parse(body),
    }),
    (state) => state.dens,
  );
  one(
    "/api/shop/equip",
    (body) => ({
      kind: "skin",
      ...z
        .object({
          champion: characterSchema,
          skin: z
            .string()
            .min(1)
            .max(64)
            .regex(/^[a-z0-9-]+$/)
            .nullable(),
          stage: z.number().int().min(1).max(3).default(1),
        })
        .strict()
        .parse(body),
    }),
    (state) => ({ ok: true, economy: state.economy }),
  );
  one(
    "/api/pets/choose",
    (body) => ({
      kind: "pet",
      ...z
        .object({
          species: z.enum(PET_SPECIES_IDS).nullable(),
          skin: z
            .string()
            .min(1)
            .max(64)
            .regex(/^pet-[a-z0-9-]+$/)
            .nullable(),
        })
        .strict()
        .parse(body),
    }),
    (state) => ({ ok: true, pets: state.pets }),
  );
  // One item per slot (aura, entrance, frame; victory from migration 009).
  app.post(
    "/api/raids/equip",
    route(false, async (req, res, token, account) => {
      const { slot, item } = z
        .object({
          slot: z.enum(
            RAID_SLOTS as [(typeof RAID_SLOTS)[number], ...typeof RAID_SLOTS],
          ),
          item: z.string().max(64).nullable(),
        })
        .strict()
        // Colors (the retired "skin" slot) may name an id no longer listed.
        .refine((d) => !isWornSlot(d.slot) || !d.item || !!lookSlotOf(d.item), {
          message: "Unknown item.",
          path: ["item"],
        })
        .parse(req.body);
      // Colors (the "skin" slot) are retired (owner, 16 Dec 2026). Older
      // apps may still put them on or take them off: accept it, keep
      // nothing, and answer with the appearance as saved.
      if (!isWornSlot(slot)) {
        res.json({ ok: true, progress: await wornLooks(provider, token) });
        return;
      }
      const piece = { kind: "look", slot, item } as const;
      const { progress } = await wearOne(provider, token, piece);
      onPlayerChanged(account.id, "worn");
      res.json({ ok: true, progress });
    }),
  );
}
