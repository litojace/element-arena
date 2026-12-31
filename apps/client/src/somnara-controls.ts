import type { Snapshot, Fighter } from "@arena/shared";
import { DREAM_RUNES, type DreamRune } from "../../../packages/shared/src/raid";
import { setHudAttribute, setHudText } from "./hud-dom";
import { t } from "./i18n";
import { dreamSigns } from "../../../packages/shared/src/raid-somnara";
import { runeName } from "./raid-words";

/**
 * The countdown's words, worded once: the timer is written with every
 * snapshot (hud-dom.ts), the seconds filled in place.
 */
let secondsLine: string | undefined;
const secondsLeft = (seconds: number) =>
  (secondsLine ??= t("battle.dream.seconds")).replace(
    "{seconds}",
    String(seconds),
  );
const paths: Record<DreamRune, string> = {
  circle: '<circle cx="12" cy="12" r="7"/>',
  star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L2.2 9.4l6.1-.9Z"/>',
  moon: '<path d="M18.8 16.2A8 8 0 0 1 9 4.1a8 8 0 1 0 9.8 12.1Z"/>',
  wave: '<path d="M3 8q3-4 6 0t6 0 6 0M3 15q3-4 6 0t6 0 6 0"/>',
};
let callWord: string | undefined;
/** A rune this raider can't see (Ascendant Snoozaku's Twin Dream, a faded dream). */
const hiddenIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 9a3 3 0 1 1 4.2 2.8c-.8.4-1.2 1-1.2 1.9V15M12 18.5v.01"/></svg>';
/** The mochi, a story dream's last step: a filled round, where Circle is a ring. */
const mochiIcon =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2.5 14.5C2.5 8.5 7 5.5 12 5.5s9.5 3 9.5 9c0 3.6-4.6 5-9.5 5s-9.5-1.4-9.5-5Z"/><path fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" d="M6.6 11.4c.7-1.4 1.9-2.3 3.3-2.7"/></svg>';
const signIcon = (sign: DreamRune | "mochi") =>
  sign === "mochi" ? mochiIcon : runeIcon(sign);
/** Who may call runes now: the Dreamer(s), or a Dream Tide's Seer. */
export function runeCallers(state: Snapshot): string[] {
  const r = state.raid;
  if (!r) return [];
  if (r.dream)
    return [r.dream.dreamerId, r.dream.partnerId ?? ""].filter(Boolean);
  const tide = r.warnings.find((w) => w.kind === "dream-tide");
  return tide?.targetId ? [tide.targetId] : [];
}
export const runeIcon = (rune: DreamRune) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${paths[rune]}</svg>`;
/** Numeric skill aliases become rune calls only for the active Dreamer. Q/E/R/F still work. */
export function dreamRuneKey(
  state: Snapshot | null | undefined,
  myId: string | null | undefined,
  code: string,
): DreamRune | undefined {
  const r = state?.raid;
  if (
    state?.phase !== "playing" ||
    r?.boss !== "somnara" ||
    !myId ||
    !runeCallers(state).includes(myId)
  )
    return;
  const index = /^(?:Digit|Numpad)([1-4])$/.exec(code);
  return index ? DREAM_RUNES[Number(index[1]) - 1] : undefined;
}
export function renderSomnaraControls(
  state: Snapshot,
  me: Fighter,
  frame: HTMLElement,
  request: (event: string, data?: unknown) => Promise<unknown>,
) {
  let panel = frame.querySelector<HTMLElement>("#raid-dream-panel");
  if (!panel) {
    panel = document.createElement("div");
    panel.id = "raid-dream-panel";
    frame.append(panel);
  }
  const r = state.raid!,
    view = state.raidDream;
  // Ascendant Snoozaku's Dream Tide: the Seer's one awake rune, to call.
  const tide = view?.tide
    ? r.warnings.find((w) => w.kind === "dream-tide" && w.id === view.id)
    : undefined;
  const d = tide
    ? {
        id: tide.id,
        until: tide.at,
        step: 0,
        length: 1,
      }
    : r.dream;
  panel.hidden =
    r.boss !== "somnara" ||
    state.phase !== "playing" ||
    !d ||
    me.hp <= 0 ||
    !view ||
    view.id !== d.id;
  if (panel.hidden || !d || !view) return;
  // (A story's own dream has nobody to call to: the allies go where you went.)
  const mine = runeCallers(state).includes(me.id),
    caller = mine && !view.mochi;
  const sleeping = (r.drowsy?.[me.id]?.sleepUntil ?? 0) > state.time;
  const seconds = Math.max(0, Math.ceil(d.until - state.time));
  const hidden = new Set(view.hidden ?? []);
  const key = `${d.id}|${caller}|${view.full}|${view.backwards}|${view.runes.join(",")}|${[...hidden].join(",")}`;
  if (panel.dataset.key !== key) {
    panel.dataset.key = key;
    // A story's own dream has no call buttons: its strip is laid out by itself.
    panel.classList.toggle("is-story-dream", !!view.mochi);
    const signs = dreamSigns(view);
    const names = signs
      .map((sign, i) =>
        hidden.has(i)
          ? t("battle.dream.hidden")
          : sign === "mochi"
            ? t("story.keeper.mochi")
            : runeName(sign),
      )
      .join(", ");
    const title = tide
      ? t("battle.dream.tide")
      : !view.full
        ? t("battle.dream.lucid")
        : !mine
          ? t("battle.dream.revealed")
          : r.dream?.partnerId
            ? t("battle.dream.half")
            : t("battle.dream.yours");
    const call = t("battle.dream.call");
    panel.innerHTML = `<div class="dream-strip"><span>${title}</span><div class="dream-private-runes" aria-label="${view.backwards ? t("battle.dream.backwards", { runes: names }) : names}">${view.backwards ? `<b title="${t("battle.dream.backwards.title")}" aria-hidden="true">←</b>` : ""}${signs.map((sign, i) => (hidden.has(i) ? `<i data-rune="hidden">${hiddenIcon}</i>` : `<i data-rune="${sign}">${signIcon(sign)}</i>`)).join("")}</div><b data-dream-seconds aria-label="${secondsLeft(seconds)}">${seconds}s</b><small data-dream-progress>${tide ? call : `${d.step}/${d.length}`}</small></div>${caller ? `<div class="dream-rune-buttons" role="group" aria-label="${t("battle.dream.callGroup")}">${DREAM_RUNES.map((rune, i) => `<button type="button" data-raid-rune="${rune}" data-rune="${rune}" aria-label="${t("battle.dream.callRune", { rune: runeName(rune), n: i + 1 })}" title="${t("battle.dream.callRune", { rune: runeName(rune), n: i + 1 })}" ${sleeping ? "disabled" : ""}>${runeIcon(rune)}<kbd>${i + 1}</kbd></button>`).join("")}</div>` : ""}`;
    for (const b of Array.from(
      panel.querySelectorAll<HTMLButtonElement>("[data-raid-rune]"),
    ))
      b.onclick = () => void request("raid-rune", { rune: b.dataset.raidRune });
  }
  // Keep pressed/focused buttons alive across timer and progress updates.
  const timer = panel.querySelector<HTMLElement>("[data-dream-seconds]")!;
  setHudText(timer, `${seconds}s`);
  setHudAttribute(timer, "aria-label", secondsLeft(seconds));
  setHudText(
    panel.querySelector<HTMLElement>("[data-dream-progress]")!,
    tide ? (callWord ??= t("battle.dream.call")) : `${d.step}/${d.length}`,
  );
  for (const b of Array.from(
    panel.querySelectorAll<HTMLButtonElement>("[data-raid-rune]"),
  ))
    b.disabled = sleeping;
}
