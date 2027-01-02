import { esc, button as uiButton } from "./ui/components";
import {
  setHudAttribute,
  setHudDisabled,
  setHudMarkup,
  setHudStyle,
  setHudText,
} from "./hud-dom";
import { menuIcon } from "./menu-icons";
import type { ReadyState } from "./battle/kept-ready";
import { t } from "./i18n";

/**
 * This device's progress with the arena, for a briefing's ready button.
 * `auto`: a solo start confirmed with its tips (raid-hall.ts): the briefing
 * is only the arena loading, and readies itself (main.ts, soloBriefing).
 */
export interface ArenaLoad {
  loading: boolean;
  progress: number;
  auto?: boolean;
  /** What the ready button says, and what pressing it does (kept-ready.ts). */
  ready: ReadyState;
  /** Others still have to say ready: loaded isn't started. */
  othersNotReady: boolean;
  press: () => void;
}

/**
 * Where a raid or Spire briefing's ready button goes: a slot that keeps its
 * button's labels, filled by fillReadyButton. The button changes as the
 * arena loads (its percent, then enabled) and when you are ready; drawn
 * into the card, each change built the whole briefing again, cutting short
 * a scroll under the player's finger (the court now takes a few frames to
 * paint, court-paint/). In its slot the button is drawn once and then only
 * written to: a button swapped for a new one under a finger loses its tap.
 */
export function readyButton(ready: string, aria: string) {
  return `<span class="briefing-ready" data-ready="${esc(ready)}" data-ready-aria="${esc(aria)}"></span>`;
}

/**
 * The ready button in its slot. While this device still loads the arena
 * (fighters, the boss, the court) a tap is kept, never told: the fight never
 * starts on stand-ins. arenaLoading gives up after its cap, so a kept tap
 * always goes.
 */
export function fillReadyButton(
  root: HTMLElement,
  arena: ArenaLoad | undefined,
) {
  const slot = root.querySelector<HTMLElement>(".briefing-ready");
  if (!slot || !arena) return;
  setHudMarkup(
    slot,
    uiButton("", {
      kind: "primary",
      icon: "battle",
      attrs: { id: "raid-instructions" },
      after: `${menuIcon("check")}<small class="ready-note"></small><i class="ready-bar" aria-hidden="true"></i>`,
    }),
  );
  const button = slot.querySelector<HTMLButtonElement>("#raid-instructions")!;
  const says = readyWords(slot, arena);
  setHudText(button.querySelector<HTMLElement>(":scope > span")!, says.label);
  setHudText(button.querySelector<HTMLElement>(".ready-note")!, says.note);
  setHudStyle(
    button.querySelector<HTMLElement>(".ready-bar")!,
    "--loaded",
    arena.progress.toFixed(3),
  );
  setHudAttribute(button, "aria-label", says.aria);
  markReadyButton(button, arena.ready);
}

/** The look and the press of a ready button, the Reveal's too. */
export function markReadyButton(button: HTMLButtonElement, ready: ReadyState) {
  setHudAttribute(button, "data-ready-state", ready);
  // A toggle only while a tap can be kept or taken back.
  if (ready === "loading" || ready === "kept")
    setHudAttribute(button, "aria-pressed", String(ready === "kept"));
  else button.removeAttribute("aria-pressed");
  setHudDisabled(button, ready === "sent");
}

function readyWords(
  slot: HTMLElement,
  { ready, progress, othersNotReady }: ArenaLoad,
) {
  const label = slot.dataset.ready ?? "";
  const aria = slot.dataset.readyAria ?? "";
  switch (ready) {
    case "sent":
      return {
        label: t("raid.brief.waiting"),
        note: "",
        aria: t("raid.brief.waitingLabel"),
      };
    case "kept": {
      const note = t(
        othersNotReady ? "raid.brief.keptNoteOthers" : "raid.brief.keptNote",
      );
      return {
        label: t("raid.brief.kept"),
        note,
        aria: `${t("raid.brief.kept")}. ${note}`,
      };
    }
    case "loading":
      return {
        label,
        note: t("raid.brief.loading", { percent: Math.round(progress * 100) }),
        aria: `${aria}. ${t("raid.brief.loadingLabel")}`,
      };
    case "ready":
      return { label, note: "", aria };
  }
}
