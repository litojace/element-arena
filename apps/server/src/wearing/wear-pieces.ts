import { AccountError, type AccountProvider } from "../accounts.js";
import { withPriceStart } from "../shop/price-start.js";
import { JOURNEY_ITEM_BY_ID } from "../../../../packages/shared/src/journey.js";
import { denStateOf } from "../../../../packages/shared/src/lobby-dens.js";
import {
  RAID_COSMETICS,
  type RaidCosmetic,
  type RaidProgress,
  type WornSlot,
} from "../../../../packages/shared/src/raid.js";
import { LOOK_ITEM_BY_ID } from "../../../../packages/shared/src/shop.js";
import type {
  WearAnswer,
  WearKind,
  WearPiece,
  WearRefusal,
} from "../../../../packages/shared/src/wearing.js";

/** The migration that last redefined the raid appearance functions. */
export const RAID_FUNCTIONS_MIGRATION = "018_collection_equipping.sql";

type Kind<K extends WearKind> = Extract<WearPiece, { kind: K }>;
type State = Omit<WearAnswer, "ok" | "refused">;

/**
 * The slot an item belongs in. Raid rewards, Shop collection pieces and
 * Journey rewards share the appearance slots.
 */
export const lookSlotOf = (id: string) =>
  RAID_COSMETICS[id as RaidCosmetic]?.slot ??
  LOOK_ITEM_BY_ID[id]?.slot ??
  JOURNEY_ITEM_BY_ID[id]?.slot;

/** What the player wears in the appearance slots, as saved. */
export const wornLooks = async (provider: AccountProvider, token: string) =>
  (await provider.rpc(token, "arena_raid_progress", {})) as RaidProgress;

async function wearLook(
  provider: AccountProvider,
  token: string,
  { slot, item }: Kind<"look">,
) {
  if (item && lookSlotOf(item) !== slot)
    throw new AccountError(
      400,
      lookSlotOf(item) ? "That item belongs in another slot." : "Unknown item.",
    );
  try {
    await provider.rpc(token, "arena_equip_raid_slot", {
      p_slot: slot,
      p_item: item,
    });
  } catch (error) {
    // The request's slot was already checked against the current catalog.
    // Older raid functions reject owned Shop pieces as if the slot were wrong.
    if (
      item &&
      LOOK_ITEM_BY_ID[item] &&
      error instanceof AccountError &&
      /belongs in another slot|Unknown cosmetic/.test(error.message)
    )
      throw new AccountError(
        503,
        `Shop appearance support needs a database update. Run supabase/migrations/${RAID_FUNCTIONS_MIGRATION} in Supabase's SQL Editor, then try equipping again.`,
      );
    throw error;
  }
}

/** Only report success if the database really kept it. */
function checkKept(
  progress: RaidProgress,
  slot: WornSlot,
  item: string | null,
) {
  if (!progress?.loadout || (progress.loadout[slot] ?? null) !== item)
    throw new AccountError(
      503,
      `Your appearance couldn't be kept: the database's raid functions are out of date. In Supabase's SQL Editor, run supabase/migrations/${RAID_FUNCTIONS_MIGRATION}, then try again.`,
    );
}

/**
 * Put one piece on with the player's own login: the database checks that
 * they own it. Answers what is worn now, where the database says so.
 */
async function putOn(
  provider: AccountProvider,
  token: string,
  piece: WearPiece,
): Promise<State> {
  switch (piece.kind) {
    case "skin":
      return {
        economy: withPriceStart(
          await provider.rpc(token, "arena_equip_champion_skin", {
            p_champion: piece.champion,
            p_skin: piece.skin,
            p_stage: piece.stage,
          }),
        ) as State["economy"],
      };
    case "look":
      // What the slots hold is read once, after the last of them (wear).
      await wearLook(provider, token, piece);
      return {};
    case "pet":
      return {
        pets: await provider.rpc(token, "arena_pet_choose", {
          p_species: piece.species,
          p_skin: piece.skin,
        }),
      };
    case "avatar":
      await provider.rpc(token, "arena_set_avatar", { p_avatar: piece.avatar });
      return {};
    case "title":
      await provider.rpc(token, "arena_equip_title", {
        p_title_id: piece.titleId,
      });
      return {};
    case "den":
      return {
        dens: denStateOf(
          await provider.rpc(token, "arena_choose_den", { p_den: piece.den }),
        ),
      };
  }
}

const refusal = (at: number, error: unknown): WearRefusal => {
  if (!(error instanceof AccountError)) throw error;
  // The database's own failures are in the log already (accounts.ts, rpc).
  if (error.status >= 500 && !error.logged) {
    console.error(`[api] wear: ${error.detail ?? error.message}`);
    error.logged = true;
  }
  return {
    at,
    error: error.message,
    status: error.status,
    ...(error.code ? { code: error.code } : {}),
  };
};

/**
 * Put these pieces on. Pieces of one kind go one after the other (the last
 * answer then has them all), the kinds side by side. A piece the database
 * refuses doesn't hold the others back; a database that doesn't answer isn't
 * asked again for the rest of its kind.
 */
export async function wearPieces(
  provider: AccountProvider,
  token: string,
  pieces: readonly WearPiece[],
): Promise<WearAnswer> {
  const state: State = {};
  const refused: WearRefusal[] = [];
  const wear = async (kind: WearKind) => {
    const mine = pieces.flatMap((piece, at) =>
      piece.kind === kind ? [{ piece, at }] : [],
    );
    if (!mine.length) return;
    let away: unknown;
    const tryTo = async (at: number, act: () => Promise<void>) => {
      try {
        if (away) throw away;
        await act();
        return true;
      } catch (error) {
        refused.push(refusal(at, error));
        if ((error as AccountError).status >= 500) away = error;
        return false;
      }
    };
    const taken: { piece: WearPiece; at: number }[] = [];
    for (const { piece, at } of mine)
      if (
        await tryTo(
          at,
          async () =>
            void Object.assign(state, await putOn(provider, token, piece)),
        )
      )
        taken.push({ piece, at });
    if (kind !== "look" || !taken.length) return;
    // The last choice for a slot is the one that must have stayed.
    const last = new Map(taken.map((t) => [(t.piece as Kind<"look">).slot, t]));
    let progress: RaidProgress | undefined;
    for (const { piece, at } of last.values())
      await tryTo(at, async () => {
        progress ??= await wornLooks(provider, token);
        const { slot, item } = piece as Kind<"look">;
        checkKept(progress, slot, item);
      });
    if (progress) state.progress = progress;
  };
  await Promise.all(
    (["skin", "look", "pet", "avatar", "title", "den"] as const).map(wear),
  );
  refused.sort((a, b) => a.at - b.at);
  return { ok: !refused.length, refused, ...state };
}

/** Put one piece on, or throw why not (the routes for one piece). */
export async function wearOne(
  provider: AccountProvider,
  token: string,
  piece: WearPiece,
): Promise<State> {
  const state = await putOn(provider, token, piece);
  if (piece.kind !== "look") return state;
  const progress = await wornLooks(provider, token);
  checkKept(progress, piece.slot, piece.item);
  return { progress };
}
