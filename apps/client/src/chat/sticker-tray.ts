/**
 * The chat drawer's sticker tray (docs/story-stickers.md): the first chip of
 * the quick row opens it over the row. A tap sends the sticker. With "Pick 4
 * for battle" on, a tap picks or drops it instead: the picks are the ones in
 * a battle's quick chat and on the Plaza's wheel (sticker-picks.ts). A
 * player with no stickers has neither the chip nor the tray. The newest
 * chapter's come first; picking starts with the ones already picked. A pack
 * not looked at yet is marked NEW (docs/new-marks.md): quietly on the chip,
 * and on its stickers until one of them is tapped.
 */
import {
  newestFirst,
  stickerById,
  STICKER_PICKS,
  type Sticker,
} from "../../../../packages/shared/src/stickers";
import { t } from "../i18n";
import { esc } from "../ui/components";
import { showItemMark, showWayMark } from "../new-marks/live-marks";
import type { NewItems } from "../new-marks/new-items";
import { stickerUrl } from "../story/stickers/sticker-pictures";
import { pickedStickers, togglePick } from "../story/stickers/sticker-picks";
import { stickerMarkup, stickerName } from "../story/stickers/sticker-view";

export interface StickerTray {
  /** The chip for the quick row, and the tray that goes over that row. */
  chip: HTMLButtonElement;
  element: HTMLElement;
  /** What the player owns now; `usable` while something can be sent. */
  sync(owned: readonly Sticker[], usable: boolean): void;
  /** The player's NEW marks changed. */
  markNew(): void;
  close(): void;
}

const named = (name: string, isNew: boolean) =>
  isNew ? `${name} (${t("storystickers.new")})` : name;
/** A sticker's pack, the thing the player received. */
const packOf = ({ id }: Sticker) => stickerById(id)!.pack.item;

export function stickerTray(
  send: (sticker: Sticker) => void,
  news: Pick<NewItems, "ids" | "looked">,
): StickerTray {
  /** The player's stickers, newest chapter first. */
  let owned: readonly Sticker[] = [];
  let picking = false;
  /** While picking: those picked when it began, then the rest. The order
   * holds until it ends, so none moves from under a finger. */
  let choices: readonly Sticker[] = [];

  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = "chat-chip is-stickers";
  chip.hidden = true;
  chip.setAttribute("aria-expanded", "false");
  const element = document.createElement("section");
  element.className = "chat-stickers";
  element.setAttribute("aria-label", t("storystickers.title"));
  element.hidden = true;

  const isNew = (s: Sticker) => news.ids().has(packOf(s));
  /** The chip's picture: the newest sticker. */
  function renderChip() {
    chip.innerHTML = owned.length ? stickerMarkup(owned[0]!.id) : "";
  }
  /** The NEW marks, set where they stand so they fade; `still`: the tray was
   * drawn again under them. */
  function markNew(still = false) {
    const any = owned.some(isNew);
    showWayMark(chip, any);
    chip.setAttribute("aria-label", named(t("storystickers.title"), any));
    for (const button of Array.from(
      element.querySelectorAll<HTMLElement>("[data-sticker]"),
    )) {
      const sticker = owned.find((s) => s.id === button.dataset.sticker);
      const fresh = !!sticker && isNew(sticker);
      showItemMark(button, fresh, still);
      // Stays once set, so the sticker doesn't grow under the finger.
      if (fresh) button.classList.add("is-marked");
      button.setAttribute(
        "aria-label",
        named(stickerName(button.dataset.sticker!), fresh),
      );
    }
  }
  function render(still = false) {
    const picked = pickedStickers(owned).map((s) => s.id);
    element.innerHTML = `<header><b>${esc(picking ? t("storystickers.picked", { n: picked.length, max: STICKER_PICKS }) : t("storystickers.title"))}</b><button type="button" class="chat-sticker-pick" aria-pressed="${picking}">${esc(picking ? t("storystickers.done") : t("storystickers.pick"))}</button></header><div class="chat-sticker-grid">${(picking
      ? choices
      : owned
    )
      .map(
        (s) =>
          `<button type="button" data-sticker="${s.id}" aria-label="${esc(stickerName(s.id))}"${picking ? ` aria-pressed="${picked.includes(s.id)}"` : ""}>${stickerMarkup(s.id)}</button>`,
      )
      .join("")}</div>`;
    markNew(still);
  }
  function setOpen(open: boolean) {
    if (open === !element.hidden) return;
    picking = false;
    if (open) render();
    element.hidden = !open;
    chip.setAttribute("aria-expanded", String(open));
  }
  chip.addEventListener("click", () => setOpen(element.hidden));
  element.addEventListener("click", (e) => {
    const pressed = e.target as HTMLElement;
    if (pressed.closest(".chat-sticker-pick")) {
      picking = !picking;
      const picked = pickedStickers(owned);
      choices = [...picked, ...owned.filter((s) => !picked.includes(s))];
      render(true);
      return;
    } else {
      const id =
        pressed.closest<HTMLElement>("[data-sticker]")?.dataset.sticker;
      const sticker = owned.find((s) => s.id === id);
      if (!sticker) return;
      news.looked([packOf(sticker)]);
      if (!picking) return send(sticker);
      togglePick(owned, sticker.id);
    }
    // Drawn again in place: the list keeps where it was scrolled to.
    const scrolled = element.querySelector(".chat-sticker-grid")!.scrollTop;
    render(true);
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
        renderChip();
        if (!element.hidden) render(true);
      }
      markNew();
      chip.hidden = !now.length;
      if (!now.length || !usable) setOpen(false);
    },
    markNew: () => markNew(),
    close: () => setOpen(false),
  };
}
