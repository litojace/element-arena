import type { Account } from "../../../../packages/shared/src/accounts";
import type { DenState } from "../../../../packages/shared/src/lobby-dens";
import type { PetState } from "../../../../packages/shared/src/pets";
import type { RaidLoadout } from "../../../../packages/shared/src/raid";
import type { Economy } from "../../../../packages/shared/src/shop";
import type { WearPiece } from "../../../../packages/shared/src/wearing";
import type { Outbox } from "./outbox";

/** `value` with this piece on; the same object when it changes nothing. */
export type PutOn<T> = (value: T, piece: WearPiece) => T;

export const economyWith: PutOn<Economy | undefined> = (economy, piece) => {
  if (!economy || piece.kind !== "skin") return economy;
  const looks = { ...economy.looks };
  if (piece.skin)
    looks[piece.champion] = {
      skin: piece.skin,
      stage: piece.stage,
    } as (typeof looks)[typeof piece.champion];
  else delete looks[piece.champion];
  return { ...economy, looks };
};
export const lookWith: PutOn<RaidLoadout | undefined> = (look, piece) =>
  piece.kind === "look"
    ? ({ ...look, [piece.slot]: piece.item } as RaidLoadout)
    : look;
export const avatarWith: PutOn<string | null> = (avatar, piece) =>
  piece.kind === "avatar" ? piece.avatar : avatar;
export const accountWith: PutOn<Account | null> = (account, piece) => {
  if (!account || piece.kind !== "title") return account;
  const title = account.ownedTitles.find((t) => t.id === piece.titleId);
  // A title this device hasn't heard of: the account says it when it loads.
  if (piece.titleId && !title) return account;
  return {
    ...account,
    title: title?.name ?? null,
    titleColor: title?.color ?? null,
  };
};
export const petsWith: PutOn<PetState | null> = (pets, piece) => {
  if (!pets || piece.kind !== "pet") return pets;
  const wearing = { ...pets.wearing };
  if (piece.species) {
    // The classic look is wearing none (arena_pet_choose).
    if (piece.skin && !piece.skin.endsWith("-classic"))
      wearing[piece.species] = piece.skin;
    else delete wearing[piece.species];
  }
  return { ...pets, active: piece.species, wearing };
};
export const densWith: PutOn<DenState | undefined> = (dens, piece) =>
  dens && piece.kind === "den" ? { ...dens, den: piece.den } : dens;

/**
 * A part of the profile that choices change: what the server says is worn
 * (`saved`), and what the player sees (`shown`), which has their choices
 * still on the way laid over it. An answer that was asked for before a
 * choice was saved comes in with that choice on, so it never brings the
 * older piece back.
 */
export class Worn<T> {
  private memo: { saved: T; version: number; shown: T } | undefined;
  constructor(
    private value: T,
    private readonly putOn: PutOn<T>,
    private readonly outbox: Pick<Outbox, "choices" | "saved" | "version">,
  ) {}
  get saved(): T {
    return this.value;
  }
  set saved(value: T) {
    this.value = this.outbox.saved().reduce(this.putOn, value);
  }
  get shown(): T {
    const { memo, value } = this;
    const { version } = this.outbox;
    // The same object until something changed: screens compare by it.
    if (memo && memo.saved === value && memo.version === version)
      return memo.shown;
    const shown = this.outbox.choices().reduce(this.putOn, value);
    this.memo = { saved: value, version, shown };
    return shown;
  }
}
