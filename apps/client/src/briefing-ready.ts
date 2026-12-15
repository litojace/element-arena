import { button as uiButton } from "./ui/components";
import { t } from "./i18n";

/**
 * This device's progress with the arena, for a briefing's ready button.
 * `auto`: a solo start confirmed with its tips (raid-hall.ts): the briefing
 * is only the arena loading, and readies itself (main.ts, soloBriefing).
 */
export type ArenaLoad = { loading: boolean; progress: number; auto?: boolean };
/**
 * A raid or Spire briefing's ready button: held while this device still
 * loads the arena (fighters, the boss, the illustrated floor), as the PvP
 * Reveal is, so the fight never starts on stand-ins. arenaLoading gives up
 * after its cap, so it never blocks for good.
 */
export function readyButton(
  waiting: boolean,
  arena: ArenaLoad | undefined,
  ready: string,
  aria: string,
) {
  const loading = !waiting && !!arena?.loading;
  const text = waiting
    ? t("raid.brief.waiting")
    : loading
      ? t("raid.brief.loading", {
          percent: Math.round((arena?.progress ?? 0) * 100),
        })
      : ready;
  return uiButton(text, {
    kind: "primary",
    icon: waiting || loading ? undefined : "battle",
    disabled: waiting || loading,
    attrs: {
      id: "raid-instructions",
      "aria-label": waiting
        ? t("raid.brief.waitingLabel")
        : loading
          ? t("raid.brief.loadingLabel")
          : aria,
    },
  });
}
