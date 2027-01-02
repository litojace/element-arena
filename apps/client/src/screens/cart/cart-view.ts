/**
 * The cart's markup (docs/shop-cart.md): its button in the Shop's head, the
 * list in the catalogue's place, and its bar. No DOM, no storage: what it
 * shows comes from FitData.cart, what is chosen from FitView.
 */
import { CHARACTERS } from "@arena/shared";
import { PETS, PET_SKIN_BY_ID } from "../../../../../packages/shared/src/pets";
import {
  BUNDLE_BY_ID,
  CHAMPION_SKIN_BY_ID,
  isSkinBundle,
} from "../../../../../packages/shared/src/shop";
import { t } from "../../i18n";
import { packsOr, shortActions } from "../../iap/short-of-coins";
import { sellsCoins } from "../../iap/coin-purchase";
import { menuIcon } from "../../menu-icons";
import {
  actionBar,
  actions,
  button,
  emptyState,
  esc,
  iconButton,
  price,
  rarityTag,
} from "../../ui/components";
import {
  n,
  owns,
  pictureOf,
  rarityOf,
  setRarity,
  setPreview,
  SLOT_NAME,
  fitItem,
  type FitData,
  type FitView,
} from "../fit-model";
import { petPicture } from "../pets-view";
import {
  cartBill,
  cartLines,
  cartName,
  isPetSkin,
  type CartLine,
  type CartSaving,
} from "./cart-bill";

/** One line or many, as each language counts. */
const counted = (key: "aria" | "heading" | "items", count: number) =>
  t(`fighters.cart.${key}.${count === 1 ? "one" : "other"}`, { n: count });

/** The line chosen in the cart, if it is still there. */
export const chosenLine = (view: FitView, d: FitData) =>
  view.cart ? cartLines(d).find((l) => l.id === view.cartPick) : undefined;

/** The head's button: always there, with how many lines; never a total. */
export function cartButton(view: FitView, d: FitData) {
  const count = cartLines(d).length;
  const label = count ? counted("aria", count) : t("fighters.cart.aria.none");
  return `<button type="button" class="ui-icon-btn fit-cart-btn" data-fit-cart aria-pressed="${!!view.cart}" aria-label="${esc(label)}" title="${esc(t("fighters.cart.title"))}">${menuIcon("cart")}<b class="fit-cart-count"${count ? "" : " hidden"}>${count}</b></button><span class="sr-only fit-cart-said" role="status" aria-live="polite"></span>`;
}

/** A line's picture in its square: a set shows one of its pieces. */
export function cartArt(
  id: string,
  view: FitView,
  d: FitData,
  /** Keeps its ids apart from the same picture elsewhere on the page. */
  scope = "cart",
) {
  const pet = PET_SKIN_BY_ID[id];
  const shown = BUNDLE_BY_ID[id] ? setPreview(id, view.champion)[0] : id;
  return `<span class="fit-cart-art">${pet ? petPicture(pet, `${scope}-${id}`) : pictureOf(shown, view, d, `fit-${scope}-${id}`)}</span>`;
}
/** Whose it is: a fighter's, a pet's, everyone's; what a set holds. */
function whoseLine(id: string, d: FitData) {
  const pet = PET_SKIN_BY_ID[id];
  if (pet) return t("fighters.item.skinOf", { name: PETS[pet.species].name });
  const set = BUNDLE_BY_ID[id];
  if (set)
    return t(
      isSkinBundle(id) ? "fighters.cart.setSkins" : "fighters.cart.setPieces",
      {
        n: set.items.filter((i) => !owns(i, d)).length,
        pct: Math.round(set.discount * 100),
      },
    );
  const skin = CHAMPION_SKIN_BY_ID[id];
  return skin
    ? t("fighters.item.skinOf", { name: CHARACTERS[skin.champion].name })
    : t("fighters.cart.slotEveryone", { slot: SLOT_NAME[fitItem(id)!.slot] });
}
function cartRow(line: CartLine, view: FitView, d: FitData) {
  const { id, state } = line;
  const name = cartName(id);
  const rarity = BUNDLE_BY_ID[id]
    ? undefined
    : (PET_SKIN_BY_ID[id]?.rarity ?? rarityOf(id));
  const note =
    state === "gone"
      ? t("fighters.cart.gone")
      : state === "inSet"
        ? t("fighters.cart.inSet", { set: cartName(line.set!) })
        : whoseLine(id, d);
  const cost =
    line.price === undefined
      ? ""
      : `<span class="fit-cart-price">${price(line.price, line.was)}</span>`;
  return `<li class="fit-cart-row${view.cartPick === id ? " is-chosen" : ""}" data-state="${state}" data-rarity="${rarity ?? setRarity(id)}"><button type="button" class="fit-cart-pick" data-fit-cart-pick="${esc(id)}" aria-pressed="${view.cartPick === id}">${cartArt(id, view, d)}<span class="fit-cart-text">${rarity ? rarityTag(rarity) : ""}<b class="fit-cart-name">${esc(name)}</b><small class="ui-note">${esc(note)}</small></span>${cost}</button>${iconButton("cancel", t("fighters.cart.out", { name }), { class: "fit-cart-remove", "data-fit-uncart": id })}</li>`;
}
/** Where a line stood a moment ago: Undo, until the player goes on. */
const undoRow = ({ id, at }: { id: string; at: number }) =>
  `<li class="fit-cart-row is-undo"><span class="fit-cart-undo-text">${esc(t("fighters.cart.removed", { name: cartName(id) }))}</span>${button(t("fighters.cart.undo"), { icon: "again", size: "s", attrs: { "data-fit-cart-undo": id, "data-fit-cart-at": at } })}</li>`;
const savingRow = ({ set, off }: CartSaving) =>
  `<li class="fit-cart-row is-saving"><span>${menuIcon("check")}${esc(t("fighters.cart.saving", { set: cartName(set) }))}</span><b class="fit-cart-price">−${price(off)}</b></li>`;

/** The cart, in the catalogue's place. */
export function cartBody(view: FitView, d: FitData) {
  const bill = cartBill(d);
  const count = bill.lines.length;
  const rows = bill.lines.map((l) => cartRow(l, view, d));
  if (view.cartUndo)
    rows.splice(
      Math.min(view.cartUndo.at, rows.length),
      0,
      undoRow(view.cartUndo),
    );
  const empty = count
    ? button(t("fighters.cart.clear"), {
        size: "s",
        icon: "trash",
        attrs: { "data-fit-cart-clear": true },
      })
    : "";
  const head = `<div class="fit-cart-head"><b class="ui-h fit-cart-title">${esc(count ? counted("heading", count) : t("fighters.cart.title"))}</b>${empty}</div>`;
  const list = rows.length
    ? `<ul class="fit-cart-list" aria-label="${esc(t("fighters.cart.title"))}">${rows.join("")}${bill.savings.map(savingRow).join("")}</ul>`
    : "";
  const note = count
    ? `<p class="ui-note fit-cart-note">${esc(t("fighters.cart.kept"))}</p>`
    : emptyState(t("fighters.cart.empty"), t("fighters.cart.emptyText"));
  return `<div class="fit-cart">${head}${list}${note}</div>`;
}

const status =
  '<p class="fit-status ui-note" role="status" aria-live="polite"></p>';

/**
 * The cart's bar: Buy for the line chosen, Buy all with the total. One of
 * them is gold: Buy all while the coins reach, else the one line they do
 * reach. Buy all that can't be pressed says how many coins are missing.
 */
export function cartFoot(view: FitView, d: FitData) {
  const bill = cartBill(d);
  const count = bill.lines.length;
  if (!count)
    return actionBar(status, "").replace(
      '<footer class="ui-panel-foot"',
      '<footer class="ui-panel-foot" data-idle',
    );
  const picked = chosenLine(view, d);
  const one = picked?.state === "ready" ? picked : undefined;
  const oneShort =
    one && !bill.unlimited ? Math.max(0, one.price! - bill.balance) : 0;
  const short = (coins: number) => t("fighters.cart.short", { n: n(coins) });
  const all = t("fighters.cart.buyAll");
  const buyAll = button(one ? t("fighters.cart.buyAllPair") : all, {
    kind: bill.short ? undefined : "primary",
    after: bill.short
      ? `<small class="fit-cart-short">${esc(short(bill.short))}</small>`
      : price(bill.total),
    disabled: !bill.buys.length || bill.short > 0,
    attrs: {
      "data-fit-buy-all": true,
      "aria-label": bill.short
        ? `${all}, ${short(bill.short)}`
        : `${all}, ${n(bill.total)} ${t("misc.price.coins")}`,
    },
  });
  const note = bill.unlimited
    ? t("fighters.testingCoins")
    : bill.short
      ? t("fighters.cart.allCost", {
          total: n(bill.total),
          balance: n(bill.balance),
        })
      : t("fighters.haveAfter", {
          balance: n(bill.balance),
          after: n(bill.after),
        });
  const info = `<span class="fit-foot-text"><span class="ui-note fit-cart-coins">${esc(note)}</span></span>${status}`;
  if (one) {
    const buyOne = button(t("fighters.buy"), {
      kind: bill.short && !oneShort ? "primary" : undefined,
      after: price(one.price!),
      disabled: oneShort > 0,
      attrs: {
        [isPetSkin(one.id) ? "data-pet-buy" : "data-fit-buy"]: one.id,
        "aria-label": `${t("fighters.buy")} ${cartName(one.id)}, ${n(one.price!)} ${t("misc.price.coins")}`,
        title: oneShort ? short(oneShort) : undefined,
      },
    });
    // Too few coins for this line too: where packs are sold the bar is the
    // one every such item has (earn, or packs); else both Buys say so.
    const pair =
      oneShort && sellsCoins()
        ? shortActions(t("fighters.earn"), buyOne, short(oneShort))
        : actions(
            buyOne,
            bill.short ? packsOr(buyAll, short(bill.short)) : buyAll,
          );
    return actionBar(info, pair).replace(
      '<footer class="ui-panel-foot"',
      '<footer class="ui-panel-foot" data-cart-bar="pair"',
    );
  }
  return actionBar(
    info,
    bill.short
      ? shortActions(t("fighters.earn"), buyAll, short(bill.short))
      : actions(buyAll),
  ).replace(
    '<footer class="ui-panel-foot"',
    `<footer class="ui-panel-foot" data-cart-bar="${bill.short ? "pair" : "all"}"`,
  );
}
