/**
 * The cart button of one thing in the Shop (docs/shop-cart.md, "Adding"): on
 * its card, in the price's row, and in the bar beside Buy. A cart with a
 * plus puts it in; a cart with a check, on cream, says it is in and takes it
 * out. Trying on never does either.
 */
import { t } from "../../i18n";
import { iconButton } from "../../ui/components";

/** Is it in the cart? */
export const inCart = (id: string, d: { cart?: readonly string[] }) =>
  !!d.cart?.includes(id);

export const cartToggle = (id: string, name: string, inCart: boolean) =>
  iconButton(
    inCart ? "cart-in" : "cart-add",
    t(inCart ? "fighters.cart.out" : "fighters.cart.add", { name }),
    {
      class: `fit-cart-toggle${inCart ? " is-in" : ""}`,
      "data-fit-cart-toggle": id,
    },
  );

/** A Shop card with its cart button over its price's row. The button stands
 *  beside the card, not in it: a button can't hold another. */
export const cartCell = (card: string, toggle: string, kind = "tile") =>
  `<div class="fit-cell is-${kind}">${card}${toggle}</div>`;

/** The bar, with the item's cart button before its Buy. */
export const footWithToggle = (foot: string, toggle: string) =>
  foot
    .replace(
      '<footer class="ui-panel-foot"',
      '<footer class="ui-panel-foot" data-cart',
    )
    .replace('<div class="ui-actions">', `${toggle}<div class="ui-actions">`);
