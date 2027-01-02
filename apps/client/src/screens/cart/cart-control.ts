/**
 * What the Shop's cart does (docs/shop-cart.md): the taps on its buttons,
 * and Buy all. The room (fitting-room.ts) gives it its view and its ways to
 * try on, pay and speak; what is in the cart is the store's.
 */
import { PET_SKIN_BY_ID } from "../../../../../packages/shared/src/pets";
import { t } from "../../i18n";
import { reducedMotion } from "../../reduced-motion";
import { esc, price, type ConfirmOptions } from "../../ui/components";
import type { FitData, FitView } from "../fit-model";
import { CART_MAX } from "./cart-list";
import { cartBill, cartName, isPetSkin, isYours } from "./cart-bill";
import type { CartStore } from "./cart-store";
import { cartArt } from "./cart-view";

export interface CartRoom {
  view: FitView;
  store: CartStore;
  data(): FitData;
  render(resetScroll?: boolean): void;
  /** The screen's element, as it stands. */
  root(): HTMLElement;
  closed(): boolean;
  tryOn(id: string): void;
  /** The stage plays what was just put on (an entrance, a victory). */
  play(): void;
  confirm(options: ConfirmOptions): Promise<boolean>;
  /** Run a server call; its error is what the screen says. */
  work(button: HTMLElement, job: () => Promise<string>): Promise<void>;
  buy(id: string, price: number): Promise<void>;
  buyPetSkin(id: string): Promise<void>;
  /** "It's yours!" for these. */
  bought(ids: readonly string[]): void;
  notify(message: string, kind: "warn"): void;
  /** What Buy all's dialog adds for a tester, whose coins aren't spent. */
  testingNote(unlimited: boolean): string;
}

/** "A, B and C". */
const listed = (names: string[]) =>
  names.length > 1
    ? t("fighters.toast.and", {
        list: names.slice(0, -1).join(", "),
        last: names[names.length - 1],
      })
    : names[0];

export function createCartControl(room: CartRoom) {
  const { view, store } = room;
  /** Buy all's dialog is open: a second tap opens no other. */
  let asking = false;

  const find = <T extends HTMLElement>(selector: string) =>
    room.root().querySelector<T>(selector);
  /** For a screen reader: the button's mark and the count say it to the eye. */
  const announce = (message: string) => {
    const line = find(".fit-cart-said");
    if (line) line.textContent = message;
  };
  /** The count takes one small breath, so the eye finds where it went. */
  const nudgeCount = () => {
    if (reducedMotion()) return;
    find(".fit-cart-count")?.animate(
      [
        { opacity: 0.25, transform: "translateY(-5px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 260, easing: "ease-out" },
    );
  };
  /** Put on the stage: the fighter wearing it, or the pet in it. */
  const show = (id: string) => {
    view.cartPick = id;
    const pet = PET_SKIN_BY_ID[id];
    if (pet) {
      view.petSpecies = pet.species;
      view.petSkin = id;
    } else room.tryOn(id);
  };

  function toggle(id: string) {
    const out = store.ids().includes(id);
    if (out) store.remove(id);
    else if (store.add(id) === "full") {
      room.notify(t("fighters.cart.full", { n: CART_MAX }), "warn");
      return;
    }
    room.render();
    nudgeCount();
    announce(
      t(out ? "fighters.cart.removed" : "fighters.cart.added", {
        name: cartName(id),
      }),
    );
  }
  function open() {
    view.cart = !view.cart;
    if (view.cart) {
      // The item picked in the catalogue, if it is in: its line is chosen.
      const picked = view.section === "pets" ? view.petSkin : view.selected;
      view.cartPick =
        picked && store.ids().includes(picked) ? picked : undefined;
    }
    room.render(true);
  }
  function remove(id: string) {
    const at = store.remove(id);
    if (at < 0) return;
    if (view.cartPick === id) view.cartPick = undefined;
    view.cartUndo = { id, at };
    room.render();
    find("[data-fit-cart-undo]")?.focus({ preventScroll: true });
    announce(t("fighters.cart.removed", { name: cartName(id) }));
  }
  function undo(id: string, at: number) {
    store.restore(id, at);
    room.render();
    nudgeCount();
    find(`[data-fit-cart-pick="${id}"]`)?.focus({
      preventScroll: true,
    });
    announce(t("fighters.cart.added", { name: cartName(id) }));
  }
  async function clear() {
    const n = cartBill(room.data()).lines.length;
    const yes = await room.confirm({
      kicker: t("fighters.cart.title"),
      title: t("fighters.cart.clearTitle"),
      lines: [],
      extra: `<p class="ui-note">${esc(
        t("fighters.cart.clearText", {
          n: t(
            n === 1 ? "fighters.cart.items.one" : "fighters.cart.items.other",
            { n },
          ),
        }),
      )}</p>`,
      confirm: t("fighters.cart.clearYes"),
      confirmIcon: "trash",
      danger: true,
    });
    if (!yes || room.closed()) return;
    store.clear();
    view.cartPick = undefined;
    room.render(true);
    announce(t("fighters.cart.empty"));
  }

  /**
   * One confirmation for the bill, then each thing bought in turn with the
   * same call as Buy, at the price confirmed (the server prices and checks
   * every one). One that fails stops the rest: what was bought is the
   * player's and has left the cart, the others are still in it, and the
   * message says both (no popup then: what went wrong must be read).
   */
  async function buyAll(button: HTMLElement) {
    const d = room.data();
    const bill = cartBill(d);
    if (asking || !bill.buys.length || bill.short) return;
    const count = bill.lines.filter((l) => l.state !== "gone").length;
    const names = bill.buys.map((b) => cartName(b.id));
    asking = true;
    const yes = await room
      .confirm({
        kicker: t("fighters.confirm.purchase"),
        title: t(
          count === 1
            ? "fighters.cart.heading.one"
            : "fighters.cart.heading.other",
          { n: count },
        ),
        sub: `<span class="ui-note">${names.map(esc).join(" · ")}</span>`,
        // Each in a square of its own (the cart's picture box): the
        // pictures differ in size and shape, and a grid of them as they are
        // ran out of the dialog on a phone.
        art: `<span class="fit-confirm-set is-cart">${bill.buys
          .map((b) => cartArt(b.id, view, d, "confirm"))
          .join("")}</span>`,
        lines: [
          [t("fighters.confirm.price"), price(bill.total, bill.was)],
          [
            t("fighters.confirm.coins"),
            bill.unlimited
              ? t("fighters.confirm.unlimited")
              : price(bill.balance),
          ],
        ],
        total: [
          t("fighters.confirm.after"),
          bill.unlimited ? t("fighters.confirm.unlimited") : price(bill.after),
        ],
        extra: room.testingNote(bill.unlimited),
        // "Buy", as one item's: the title says it is the cart, and the
        // dialog's two buttons keep one width.
        confirm: t("fighters.buy"),
        confirmAfter: price(bill.total),
      })
      .finally(() => (asking = false));
    if (!yes || room.closed()) return;
    const bought: string[] = [];
    let all = false;
    await room.work(button, async () => {
      for (const { id, price: shown } of bill.buys) {
        // Yours meanwhile (another device): nothing to pay.
        if (isYours(id, room.data())) continue;
        try {
          await (isPetSkin(id) ? room.buyPetSkin(id) : room.buy(id, shown));
          bought.push(id);
        } catch (error) {
          throw new Error(stopped(bought, id, error));
        }
      }
      all = true;
      return "";
    });
    if (all) room.bought(bought);
  }
  /** What the screen says when Buy all stopped at `id`. */
  function stopped(bought: string[], id: string, error: unknown) {
    const why =
      error instanceof Error ? error.message : t("fighters.toast.moment");
    if (!bought.length) return why;
    return t(
      bought.length === 1
        ? "fighters.toast.partial.one"
        : "fighters.toast.partial.other",
      { list: listed(bought.map(cartName)), name: cartName(id), why },
    );
  }

  return {
    /** What became the player's leaves the cart (bought here, elsewhere, or
     *  given), once it is known what they have. */
    sync() {
      const d = room.data();
      if (d.economy) store.keep((id) => !isYours(id, d));
    },
    /** One of the cart's buttons; true if it was one. */
    tap(button: HTMLElement): boolean {
      const d = button.dataset;
      // Undo stands until the next thing that changes the screen; while it
      // stands it works (a dialog canceled in between), so it carries its
      // own place.
      view.cartUndo = undefined;
      if (d.fitCartToggle) toggle(d.fitCartToggle);
      else if (d.fitCart !== undefined) open();
      else if (d.fitCartPick) {
        show(d.fitCartPick);
        room.render();
        room.play();
      } else if (d.fitUncart) remove(d.fitUncart);
      else if (d.fitCartUndo) undo(d.fitCartUndo, Number(d.fitCartAt));
      else if (d.fitCartClear !== undefined) void clear();
      else if (d.fitBuyAll !== undefined) void buyAll(button);
      else return false;
      return true;
    },
  };
}
