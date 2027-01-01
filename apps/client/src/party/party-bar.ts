/**
 * The party's bar: a chip (its icon, faces and count) that unfolds into a
 * ticket (Party, Leave party) and folds again on a second tap, a tap anywhere
 * else or Esc (owner, 6 Dec: a tidier Lobby). One bar for every screen that
 * shows your party; each places it in its own stylesheet, and the look is
 * themes/poster/party-bar.css.
 */
import { t } from "../i18n";
import { buttonIcon, iconLabel } from "../menu-icons";
import { avatarImage } from "../portraits";
import { esc } from "../ui/components";
import { setHudHidden, setHudText } from "../hud-dom";
import { setInner } from "../ui/patch";

export interface PartyFace {
  name: string;
  avatar: string | null;
  leader: boolean;
  /** Not where you are: on the Plaza's bar, a member who isn't there. */
  elsewhere?: boolean;
}
export interface PartyBarView {
  /** Members; 0: you have no party. */
  size: number;
  /** Open to everyone: listed in Rooms. */
  listed: boolean;
  faces: readonly PartyFace[];
}
/** What its two parts ask for (their data-lobby-action). */
export type PartyBarAction = "party" | "leave-party";

/** A party of one open to everyone has the bar too. */
export const partyBarShows = (view: PartyBarView) =>
  view.size > 1 || view.listed;

/** Folded and hidden, its ids starting with `screen`. */
export const partyBarMarkup = (screen: string) =>
  `<div class="lobby-party-bar" id="${screen}-party-bar" hidden><button type="button" class="lobby-party-chip" id="${screen}-party-chip" aria-expanded="false">${buttonIcon("friends")}<span class="lobby-party-faces" id="${screen}-party-chip-faces"></span><span class="lobby-party-chip-count" id="${screen}-party-chip-count"></span></button><button type="button" class="lobby-party-open" data-lobby-action="party" aria-label="${t("hub.party.bar.aria")}"><span class="lobby-party-faces" id="${screen}-party-faces"></span><span id="${screen}-party-size"></span><span class="lobby-party-count" id="${screen}-party-count" aria-hidden="true"></span><span class="lobby-party-more" aria-hidden="true">▾</span></button><button type="button" data-lobby-action="leave-party" aria-label="${t("hub.party.leave")}" title="${t("hub.party.leave")}">${iconLabel("leave", t("hub.party.leave"))}</button></div>`;

const faceMarkup = (f: PartyFace) =>
  `<span class="lobby-party-face${f.leader ? " is-leader" : ""}${f.elsewhere ? " is-elsewhere" : ""}" title="${f.leader ? t("hub.party.faceLeader", { name: esc(f.name) }) : esc(f.name)}">${avatarImage(f.avatar)}</span>`;

export interface PartyBar {
  readonly open: boolean;
  fold(): void;
  update(view: PartyBarView): void;
  destroy(): void;
}
/** Runs the bar whose markup is in the page (partyBarMarkup(screen)). */
export function partyBar(screen: string): PartyBar {
  const $ = (part: string) =>
    document.getElementById(`${screen}-party-${part}`)!;
  const bar = $("bar"),
    chip = $("chip");
  let open = false,
    size = 0;
  const nameChip = () => {
    const label = open
      ? t("hub.party.chip.hide")
      : t("hub.party.chip.show", { n: size });
    if (chip.getAttribute("aria-label") === label) return;
    chip.setAttribute("aria-label", label);
    chip.title = label;
  };
  const setOpen = (next: boolean) => {
    open = next;
    bar.classList.toggle("is-open", open);
    chip.setAttribute("aria-expanded", String(open));
    nameChip();
  };
  const onOutside = (event: PointerEvent) => {
    if (open && !bar.contains(event.target as Node | null)) setOpen(false);
  };
  document.addEventListener("pointerdown", onOutside, true);
  // Using any part of the ticket folds it.
  bar.addEventListener("click", (event) => {
    const at = event.target as Element;
    if (chip.contains(at)) setOpen(!open);
    else if (at.closest("[data-lobby-action]")) setOpen(false);
  });
  return {
    get open() {
      return open;
    },
    fold: () => setOpen(false),
    update(view) {
      const shown = partyBarShows(view);
      setHudHidden(bar, !shown);
      bar.classList.toggle("is-listed", view.listed);
      // A party that ends folds its ticket: the next one starts as a chip.
      if (!shown && open) setOpen(false);
      const line = t("hub.party.size", { n: view.size });
      setHudText(
        $("size"),
        view.listed ? `${line} · ${t("hub.party.listed")}` : line,
      );
      const faces = view.faces.map(faceMarkup).join("");
      setInner($("faces"), faces);
      setInner($("chip-faces"), faces);
      setInner($("chip-count"), `${view.size}/4`);
      setInner($("count"), `${view.size}/4`);
      size = view.size;
      nameChip();
    },
    destroy: () => document.removeEventListener("pointerdown", onOutside, true),
  };
}
