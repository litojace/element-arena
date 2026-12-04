import { t } from "./i18n";
import {
  LEGACY_RANKS,
  RANK_TIERS,
} from "../../../packages/shared/src/accounts";

/** "{name} · YOU" in the player's language, worded once (written every frame). */
let youLine: string | undefined;

/**
 * The rank titles, lowest first: the first ladder's (still worn by those
 * who earned them), then the rank road's tiers.
 */
export const TITLE_PRESETS: { name: string; color: string }[] = [
  ...LEGACY_RANKS,
  ...RANK_TIERS.map((t) => ({ name: t.name, color: t.color })),
];
/**
 * Display order for titles: custom titles first (newest first when the
 * creation time is known), then the rank ladder from lowest to highest.
 */
export function sortTitles<
  T extends { name: string; createdAt?: string | null },
>(titles: T[]): T[] {
  const rank = (t: T) =>
    TITLE_PRESETS.findIndex(
      (p) => p.name.toLowerCase() === t.name.trim().toLowerCase(),
    );
  return [...titles].sort((a, b) => {
    const ra = rank(a),
      rb = rank(b);
    if (ra === -1 && rb === -1)
      return (
        (b.createdAt ?? "").localeCompare(a.createdAt ?? "") ||
        a.name.localeCompare(b.name)
      );
    if (ra === -1) return -1;
    if (rb === -1) return 1;
    return ra - rb;
  });
}
export function titleTreatment(title: string) {
  // The rank road's top three tiers shine as the first ladder's top ranks did.
  return /legendary|^legend$/i.test(title)
    ? "legendary"
    : /grandmaster|^nova$/i.test(title)
      ? "grandmaster"
      : /master|^prism$/i.test(title)
        ? "master"
        : "glow";
}
export function updateNameplate(
  el: HTMLElement,
  name: string,
  title: string | null | undefined,
  color: string | null | undefined,
  own: boolean,
  reduced: boolean,
) {
  if (!el.children.length)
    el.innerHTML =
      '<span class="player-title"></span><strong class="player-name"></strong>';
  const badge = el.children[0] as HTMLElement;
  // This runs for every visible fighter on every frame. Replacing even the
  // same text recreates text nodes and invalidates layout/title animation.
  const titleText = title ?? "";
  if (badge.textContent !== titleText) badge.textContent = titleText;
  if (badge.hidden !== !title) badge.hidden = !title;
  const className = `player-title title-${titleTreatment(titleText)} ${reduced ? "steady" : ""}`;
  if (badge.className !== className) badge.className = className;
  const titleColor = color && /^#[0-9a-f]{6}$/i.test(color) ? color : "#ffd65b";
  if (el.style.getPropertyValue("--title-color") !== titleColor)
    el.style.setProperty("--title-color", titleColor);
  const nameText = own
    ? (youLine ??= t("battle.nameplate.you")).replace("{name}", name)
    : name;
  if (el.children[1].textContent !== nameText)
    el.children[1].textContent = nameText;
}
/** A battle-only health row follows the name without rebuilding the label. */
export function updateNameplateHealth(
  el: HTMLElement,
  hp: number,
  maxHp: number,
  relation: "self" | "ally" | "enemy",
  low = false,
) {
  let track = el.children[2] as HTMLElement | undefined;
  if (!track) {
    track = document.createElement("span");
    track.className = "fighter-health";
    track.setAttribute("role", "meter");
    track.setAttribute("aria-label", "Health");
    track.setAttribute("aria-valuemin", "0");
    track.append(document.createElement("i"));
    el.append(track);
  }
  const maximum = Math.max(1, maxHp);
  const current = Math.max(0, Math.min(hp, maximum));
  const maximumText = String(Math.ceil(maximum));
  const currentText = String(Math.ceil(current));
  if (track.getAttribute("aria-valuemax") !== maximumText)
    track.setAttribute("aria-valuemax", maximumText);
  if (track.getAttribute("aria-valuenow") !== currentText)
    track.setAttribute("aria-valuenow", currentText);
  if (track.dataset.team !== relation) track.dataset.team = relation;
  // One division represents 25 HP in this game's smaller health pool.
  const step = `${(100 * 25) / maximum}%`;
  if (track.style.getPropertyValue("--health-step") !== step)
    track.style.setProperty("--health-step", step);
  const fill = track.firstElementChild as HTMLElement;
  const amount = `scaleX(${Math.round((current / maximum) * 10000) / 10000})`;
  if (fill.style.transform !== amount) fill.style.transform = amount;
  // Your own fighter low on health (low-health.ts): a square "!" before
  // the bar. It is there only while low: the plate moves every frame and
  // Chromium restyles all its children each time, a hidden one too (one
  // element more per restyle, measured 28 Nov 2026), so a healthy plate
  // has none. It comes and goes twice a crossing, not every frame. Kept
  // by plate, not by place: a quick-chat bubble joins the plate too.
  const mark = lowMarks.get(el);
  if (low && !mark) {
    const made = document.createElement("span");
    made.className = "fighter-low";
    made.setAttribute("aria-hidden", "true");
    made.textContent = "!";
    el.append(made);
    lowMarks.set(el, made);
  } else if (!low && mark) {
    mark.remove();
    lowMarks.delete(el);
  }
}
const lowMarks = new WeakMap<HTMLElement, HTMLElement>();
