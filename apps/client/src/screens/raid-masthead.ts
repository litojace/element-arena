import { t } from "../i18n";
import { menuIcon } from "../menu-icons";
import { esc } from "../ui/components";

/**
 * Raids and the Spire as a screen of their own (owner, 10 Dec 2026: "raid
 * và spire đều vô toàn màn hình như mode mới"): the masthead of PLAY's
 * mode screen (play-modes.ts) over every page. The red Back (leaving is
 * red) on the left, PLAY's gold kicker and the page's title, and the
 * page's switch in the middle where PLAY has Solo | Party: the boss
 * filters on the list, the tabs on a boss's or the Spire's page.
 *
 * One Back does what the panel's "‹ All bosses" and × did: from a boss's
 * page, back to the list; from the list (or the Spire opened on its own),
 * out: to PLAY when the screen was opened from there, else to the Lobby.
 */
export type RaidLeave = "play" | "lobby";
export interface RaidPlace {
  mode: "hall" | "boss" | "spire";
  /** The boss list was shown on this visit: a page's Back goes there. */
  hallSeen?: boolean;
  /** Where leaving goes (PLAY when it was opened from PLAY). */
  leave?: RaidLeave;
}
/**
 * Where Back goes from this page. A boss's page always goes to the boss
 * list, however it was opened (from the list, back from its raid room,
 * Getting started, a profile's trophy): the list is where bosses are
 * picked. The Spire's page goes there only when the list was shown on this
 * visit; opened from PLAY's Spire tile, Back goes back to PLAY.
 */
export const raidBackTo = (p: RaidPlace): "hall" | RaidLeave =>
  p.mode === "boss" || (p.mode === "spire" && p.hallSeen)
    ? "hall"
    : (p.leave ?? "lobby");

function back(p: RaidPlace) {
  const to = raidBackTo(p);
  const label =
    to === "hall"
      ? t("raid.filter.all.label")
      : to === "play"
        ? t("raid.screen.toPlay")
        : t("lobby.ui.back");
  // To the list: a step inside the screen (data-raid-back). Out: the
  // screen leaves (data-raid-leave), and the panel with it (data-ui-close).
  const hook =
    to === "hall" ? "data-raid-back" : `data-raid-leave="${to}" data-ui-close`;
  return `<button type="button" class="rs-back is-leave" ${hook} aria-label="${esc(label)}" title="${esc(label)}">${menuIcon("back")}</button>`;
}

export function raidMasthead(
  p: RaidPlace,
  o: { title: string; middle?: string; sub?: string },
) {
  return `<header class="rs-head" data-rs-back="${raidBackTo(p)}"><div class="rs-lead">${back(p)}<div class="pm-heading rs-heading"><span class="pm-kicker">${esc(t("hub.play"))}</span><h2 class="pm-title rs-title">${esc(o.title)}</h2>${o.sub ? `<small class="rs-sub">${esc(o.sub)}</small>` : ""}</div></div><div class="rs-switch">${o.middle ?? ""}</div></header>`;
}
