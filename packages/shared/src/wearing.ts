import { z } from "zod";
import { characterSchema } from "./index.js";
import { avatarSchema } from "./avatars.js";
import { DEN_IDS, type DenState } from "./lobby-dens.js";
import { PET_SPECIES_IDS } from "./pets.js";
import type { RaidProgress, WornSlot } from "./raid.js";
import type { Economy } from "./shop.js";

/*
 * Wearing things (POST /api/wear): any number of choices in one request, so
 * a whole set of skins, or a run of quick taps, is one question to the
 * server instead of one for each piece.
 *
 * The routes for one piece at a time (/api/shop/equip, /api/raids/equip,
 * /api/pets/choose, /api/account/avatar, /api/account/title,
 * /api/account/den) stay: apps 1.x ask them, and so does this one of a
 * server that has no /api/wear yet.
 */

const WORN = [
  "aura",
  "entrance",
  "frame",
  "victory",
] as const satisfies readonly WornSlot[];
const id = z
  .string()
  .min(1)
  .max(64)
  .regex(/^[a-z0-9-]+$/);

/** One choice: what goes on, and where. `null` takes the piece off. */
export const wearPieceSchema = z.discriminatedUnion("kind", [
  z
    .object({
      kind: z.literal("skin"),
      champion: characterSchema,
      skin: id.nullable(),
      stage: z.number().int().min(1).max(3),
    })
    .strict(),
  z
    .object({
      kind: z.literal("look"),
      slot: z.enum(WORN),
      item: id.nullable(),
    })
    .strict(),
  z
    .object({
      kind: z.literal("pet"),
      species: z.enum(PET_SPECIES_IDS).nullable(),
      skin: id.regex(/^pet-/).nullable(),
    })
    .strict(),
  z.object({ kind: z.literal("avatar"), avatar: avatarSchema }).strict(),
  z
    .object({ kind: z.literal("title"), titleId: z.string().uuid().nullable() })
    .strict(),
  z.object({ kind: z.literal("den"), den: z.enum(DEN_IDS) }).strict(),
]);
export type WearPiece = z.infer<typeof wearPieceSchema>;
export type WearKind = WearPiece["kind"];

/**
 * The most pieces one request takes: a skin for each champion and every
 * other place, with room to spare. More goes in another request.
 */
export const WEAR_MOST = 32;
export const wearSchema = z
  .object({ pieces: z.array(wearPieceSchema).min(1).max(WEAR_MOST) })
  .strict();

/** A piece the server didn't take: its place in the list, and why. */
export interface WearRefusal {
  at: number;
  error: string;
  status: number;
  code?: string;
}
/**
 * What is worn now, for each kind the request touched, as the routes for one
 * piece answer it; and the pieces that weren't taken.
 */
export interface WearAnswer {
  ok: boolean;
  refused: WearRefusal[];
  economy?: Economy;
  progress?: RaidProgress;
  pets?: unknown;
  dens?: DenState;
}

/**
 * What changed, said with "account-changed", so an app that has just made
 * the change itself needn't load its whole account again. Without it (and
 * for apps 1.x, which don't read it) anything may have changed.
 */
export type AccountChange = "worn" | "bought";
