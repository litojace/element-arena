/**
 * The chat drawer's sticker tray (docs/story-stickers.md): the first chip of
 * the quick row opens it over the row. A tap sends the sticker. With "Pick 4
 * for battle" on, a tap picks or drops it instead: the picks are the ones in
 * a battle's quick chat and on the Plaza's wheel (sticker-picks.ts). A
 * player with no stickers has neither the chip nor the tray. The newest
 * chapter's come first; picking starts with the ones already picked. A pack
 * not looked at yet wears the "new" mark: on the chip, then on its stickers
 * for as long as the tray stays open (new-packs.ts).
 */
import {
  newestFirst,
  STICKER_PICKS,
  type Sticker,
} from "../../../../packages/shared/src/stickers";
import { t } from "../i18n";
import { esc } from "../ui/components";
import { newStickers, noteStickersSeen } from "../story/stickers/new-packs";
import { stickerUrl } from "../story/stickers/sticker-pictures";
import { pickedStickers, togglePick } from "../story/stickers/sticker-picks";
import { stickerMarkup, stickerName } from "../story/stickers/sticker-view";

export interface StickerTray {
  /** The chip for the quick row, and the tray that goes over that row. */
  chip: HTMLButtonElement;
  element: HTMLElement;
  /** What the player owns now; `usable` while something can be sent. */
  sync(owned: readonly Sticker[], usable: boolean): void;
  close(): void;
}

/** The game's own "new" mark (themes/poster/badges.css). */
const NEW = '<i class="lobby-badge is-new" aria-hidden="true"></i>';
const named = (name: string, isNew: boolean) =>
  isNew ? `${name} (${t("storystickers.new")})` : name;

export function stickerTray(send: (sticker: Sticker) => void): StickerTray {
  /** The player's stickers, newest chapter first. */
  let owned: readonly Sticker[] = [];
  let picking = false;
  /** While picking: those picked when it began, then the rest. The order
   * holds until it ends, so none moves from under a finger. */
  let choices: readonly Sticker[] = [];

  /** The new ones in the open tray, marked until it closes. */
  let fresh: readonly Sticker[] = [];

  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "chat-chip is-stickers";
  chip.hidden = true;
  chip.setAttribute("aria-expanded", "false");
  const element = document.createElement("section");
  element.className = "chat-stickers";
  element.setAttribute("aria-label", t("storystickers.title"));
  element.hidden = true;

  /** The chip's picture: the newest sticker, marked while one is new. */
  function renderChip() {
    const isNew = element.hidden && newStickers(owned).length > 0;
    chip.innerHTML = owned.length
      ? stickerMarkup(owned[0]!.id) + (isNew ? NEW : "")
      : "";
    chip.setAttribute("aria-label", named(t("storystickers.title"), isNew));
  }
  function render() {
    fresh = [...fresh, ...newStickers(owned)];
    noteStickersSeen(owned);
    const picked = pickedStickers(owned).map((s) => s.id);
    element.innerHTML = `<header><b>${esc(picking ? t("storystickers.picked", { n: picked.length, max: STICKER_PICKS }) : t("storystickers.title"))}</b><button type="button" class="chat-sticker-pick" aria-pressed="${picking}">${esc(picking ? t("storystickers.done") : t("storystickers.pick"))}</button></header><div class="chat-sticker-grid">${(picking
      ? choices
      : owned
    )
      .map(
        (s) =>
          `<button type="button" data-sticker="${s.id}" aria-label="${esc(named(stickerName(s.id), fresh.includes(s)))}"${picking ? ` aria-pressed="${picked.includes(s.id)}"` : ""}>${stickerMarkup(s.id)}${fresh.includes(s) ? NEW : ""}</button>`,
      )
      .join("")}</div>`;
  }
  function setOpen(open: boolean) {
    if (open === !element.hidden) return;
    picking = false;
    fresh = [];
    if (open) render();
    element.hidden = !open;
    renderChip();
    chip.setAttribute("aria-expanded", String(open));
  }
  chip.addEventListener("click", () => setOpen(element.hidden));
  element.addEventListener("click", (e) => {
    const pressed = e.target as HTMLElement;
    if (pressed.closest(".chat-sticker-pick")) {
      picking = !picking;
      const picked = pickedStickers(owned);
      choices = [...picked, ...owned.filter((s) => !picked.includes(s))];
      render();
      return;
    } else {
      const id =
        pressed.closest<HTMLElement>("[data-sticker]")?.dataset.sticker;
      const sticker = owned.find((s) => s.id === id);
      if (!sticker) return;
      if (!picking) return send(sticker);
      togglePick(owned, sticker.id);
    }
    // Drawn again in place: the list keeps where it was scrolled to.
    const scrolled = element.querySelector(".chat-sticker-grid")!.scrollTop;
    render();
    element.querySelector(".chat-sticker-grid")!.scrollTop = scrolled;
  });

  return {
    chip,
    element,
    sync(all, usable) {
      const now = newestFirst(all).filter((s) => stickerUrl(s.id));
      const changed =
        now.map((s) => s.id).join() !== owned.map((s) => s.id).join();
      owned = now;
      if (changed) {
        if (!element.hidden) render();
        renderChip();
      }
      chip.hidden = !now.length;
      if (!now.length || !usable) setOpen(false);
    },
    close: () => setOpen(false),
  };
}
