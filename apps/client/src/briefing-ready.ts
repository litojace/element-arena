import { esc, button as uiButton } from "./ui/components";
import { setOverlayMarkup } from "./overlay";
import { t } from "./i18n";

/**
 * This device's progress with the arena, for a briefing's ready button.
 * `auto`: a solo start confirmed with its tips (raid-hall.ts): the briefing
 * is only the arena loading, and readies itself (main.ts, soloBriefing).
 */
export type ArenaLoad = { loading: boolean; progress: number; auto?: boolean };

/**
 * Where a raid or Spire briefing's ready button goes: a slot that keeps its
 * button's labels, filled by fillReadyButton. The button changes as the
 * arena loads (its percent, then enabled) and when you are ready; drawn
 * into the card, each change built the whole briefing again, cutting short
 * a scroll under the player's finger (the court now takes a few frames to
 * paint, court-paint/). In its slot only the button is drawn again.
 */
export function readyButton(ready: string, aria: string) {
  return `<span class="briefing-ready" data-ready="${esc(ready)}" data-ready-aria="${esc(aria)}"></span>`;
}

/**
 * The ready button in its slot: held while this device still loads the
 * arena (fighters, the boss, the court), as the PvP Reveal is, so the fight
 * never starts on stand-ins. arenaLoading gives up after its cap, so it
 * never blocks for good.
 */
export function fillReadyButton(
  root: HTMLElement,
  waiting: boolean,
  arena: ArenaLoad | undefined,
) {
  const slot = root.querySelector<HTMLElement>(".briefing-ready");
  if (!slot) return;
  const loading = !waiting && !!arena?.loading;
  const text = waiting
    ? t("raid.brief.waiting")
    : loading
      ? t("raid.brief.loading", {
          percent: Math.round((arena?.progress ?? 0) * 100),
        })
      : (slot.dataset.ready ?? "");
  setOverlayMarkup(
    slot,
    uiButton(text, {
      kind: "primary",
      icon: waiting || loading ? undefined : "battle",
      disabled: waiting || loading,
      attrs: {
        id: "raid-instructions",
        "aria-label": waiting
          ? t("raid.brief.waitingLabel")
          : loading
            ? t("raid.brief.loadingLabel")
            : (slot.dataset.readyAria ?? ""),
      },
    }),
  );
}
