/**
 * The mark on the stage's Entrance and Victory buttons that says "this skin
 * brings a scene of its own here, press to see it" (owner, 26 Dec 2026). It
 * shows only where a press plays that scene: with a piece on the stage in that
 * slot, that plays instead and there is no mark. A skin tried on in the Shop
 * plays its own whatever the player wears (stageOutfit, fitting-room-view.ts).
 *
 * A small play sign in the colour of the rarity that brings the scene. It
 * glows softly until that skin's scene has been played once on this device.
 */
import { CHAMPION_SKIN_BY_ID } from "../../../../packages/shared/src/shop";
import { t } from "../i18n";
import { ownScene, ownSceneKey } from "../skins/own-scene";
import type { PieceSlot } from "../skins/still-piece";
import { esc } from "../ui/components";

/** What a stage's fighter wears that decides what a press plays. */
export interface PressedWith {
  skin?: string | null;
  /** The Entrance or Victory picked in that slot. */
  worn?: string | null;
}
/** The skin's own scene a press on `slot` plays, by its key; else undefined. */
export const pressPlaysOwn = (slot: PieceSlot, { skin, worn }: PressedWith) =>
  skin && ownScene(slot, skin, worn) ? ownSceneKey(slot, skin) : undefined;

/** The mark and the button's words with it; undefined: no mark. */
export function ownSceneMark(
  slot: PieceSlot,
  stage: PressedWith,
  watched: ReadonlySet<string> = new Set(),
) {
  const key = pressPlaysOwn(slot, stage);
  if (!key) return undefined;
  const { rarity } = CHAMPION_SKIN_BY_ID[stage.skin!];
  return {
    label: t("fighters.play.own", { slot: t(`fighters.slot.${slot}`) }),
    mark: `<i class="fit-own-mark" data-rarity="${esc(rarity)}"${watched.has(key) ? "" : " data-fresh"} aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M6 4.4v7.2L12 8Z"/></svg></i>`,
  };
}

const WATCHED_KEY = "ea-own-scenes-watched";
/** The skins' own scenes played on this device's stages, by their keys. */
export function loadWatched(): Set<string> {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(WATCHED_KEY) ?? "[]");
    return new Set(
      Array.isArray(kept) ? kept.filter((k) => typeof k === "string") : [],
    );
  } catch {
    return new Set();
  }
}
/** `watched` with `key`, kept for the next visit. */
export function markWatched(watched: ReadonlySet<string>, key: string) {
  if (watched.has(key)) return watched;
  const next = new Set(watched).add(key);
  try {
    localStorage.setItem(WATCHED_KEY, JSON.stringify([...next]));
  } catch {
    // (No storage: the mark glows again on the next visit.)
  }
  return next;
}
