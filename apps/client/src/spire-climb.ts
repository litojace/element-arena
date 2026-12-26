/** Facts about a climb its briefing, blessings and results all say. */
import type { Snapshot } from "@arena/shared";
import {
  SPIRE_BLESSING_IDS,
  SPIRE_ZONES,
  spireStartCheckpoint,
  type SpireFloor,
} from "../../../packages/shared/src/spire";
import { t } from "./i18n";
import {
  spireAscendantName,
  spireBlessingName,
  spireFloorName,
} from "./spire-words";

/** The floor's zone (its Ascendant, what it brings, how it reads you). */
export const zoneOf = (f: SpireFloor) => SPIRE_ZONES[f.zone] ?? SPIRE_ZONES[1];
/** The zone's Ascendant boss for a boss floor. */
export const ascendantOf = (f: SpireFloor) => spireAscendantName(zoneOf(f));

/** A floor's name in the player's language. */
export const floorName = (f: SpireFloor | undefined) =>
  f ? spireFloorName(f, zoneOf(f)) : "";

/**
 * Where this party's next climb starts (the server's count, past the elite
 * once everyone has beaten it); an older server's zone start otherwise.
 */
export const nextClimb = (
  s: NonNullable<NonNullable<Snapshot["raid"]>["spire"]>,
) =>
  s.checkpoint ??
  spireStartCheckpoint(Math.max(s.startFloor, s.best + 1), s.ceiling);

/** The blessings a raider holds, as a short list. */
export function held(state: Snapshot, id: string) {
  const mine = state.raid?.spire?.blessings[id] ?? {};
  const list = SPIRE_BLESSING_IDS.filter((b) => (mine[b] ?? 0) > 0);
  return list.length
    ? list
        .map(
          (b) =>
            `${spireBlessingName(b)}${(mine[b] ?? 0) > 1 ? ` ×${mine[b]}` : ""}`,
        )
        .join(" · ")
    : t("spire.pick.none");
}
