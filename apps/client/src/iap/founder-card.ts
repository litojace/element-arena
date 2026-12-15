/**
 * The Founder pack's card at the top of the Shop's Today tab
 * (docs/founder-pack.md), drawn from the purchase state (founder-purchase.ts)
 * read live. Shown only where the pack is on sale: the server's switch is
 * on and this is the app, with a store to buy from.
 *
 * Colours (Poster, docs/ui-themes.md): Buy is the gold main action and
 * carries the store's own price; Restore Purchases is a plain secondary
 * button; what is inside is listed before buying, coins in gold. The
 * frame, aura and title are drawn by their existing renderers under the
 * shared ids (FOUNDER_PACK): their art is the Founder design's.
 */
import type { CharacterId } from "@arena/shared";
import { FOUNDER_PACK } from "../../../../packages/shared/src/founder-pack";
import { cosmeticPicture } from "../cosmetic-picture";
import { t } from "../i18n";
import { menuIcon, type IconName } from "../menu-icons";
import { coins } from "../shop-ui";
import { button, esc } from "../ui/components";
import { founderOnSale, founderState } from "./founder-purchase";

/** One line of what the pack holds: its picture (or icon) and its name. */
const content = (picture: string, icon: IconName, name: string, cls = "") =>
  `<li class="founder-item${cls}"><span class="founder-pic" aria-hidden="true">${picture || menuIcon(icon)}</span><span class="founder-name">${name}</span></li>`;

export function founderCard(champion: CharacterId) {
  const s = founderState();
  if (!founderOnSale(s) || !s.status) return "";
  const { owned, canBuy } = s.status;
  const inside = `<ul class="founder-items" aria-label="${esc(t("shop.founder.inside"))}">${[
    content(
      menuIcon("coin"),
      "coin",
      `<b class="founder-coins">${esc(t("shop.founder.coins", { coins: coins(FOUNDER_PACK.coins) }))}</b>`,
      " is-coins",
    ),
    content(
      cosmeticPicture(FOUNDER_PACK.frameId, champion, "founder-frame"),
      "star",
      esc(t("shop.founder.frame")),
    ),
    content(
      cosmeticPicture(FOUNDER_PACK.auraId, champion, "founder-aura"),
      "sparkle",
      esc(t("shop.founder.aura")),
    ),
    content(
      "",
      "user",
      esc(t("shop.founder.titleLine", { title: t("shop.title.founder") })),
    ),
  ].join("")}</ul>`;
  const busy = !!s.busy;
  const buy = owned
    ? `<p class="founder-owned" role="status">${menuIcon("check")}<span>${esc(t("shop.founder.owned"))}</span></p>`
    : canBuy
      ? button(
          s.price
            ? t("shop.founder.buy", { price: s.price })
            : t("shop.founder.noPrice"),
          {
            kind: "primary",
            icon: "cart",
            disabled: busy || !s.price,
            attrs: { "data-founder-buy": true },
          },
        )
      : `<p class="ui-note founder-guest">${esc(t("shop.founder.guest"))}</p>`;
  const restore = button(t("shop.founder.restore"), {
    icon: "again",
    disabled: busy,
    attrs: { "data-founder-restore": true },
  });
  const note = s.note
    ? `<p class="ui-note founder-note" role="status">${esc(s.note)}</p>`
    : "";
  return `<section class="founder-card" data-founder${owned ? " data-owned" : ""} aria-busy="${busy}"><header class="founder-head"><span class="founder-tag">${esc(t("shop.founder.tag"))}</span><h3 class="founder-title">${esc(t("shop.founder.title"))}</h3><p class="founder-blurb">${esc(t("shop.founder.blurb"))}</p></header>${inside}<div class="founder-actions">${restore}${buy}</div>${note}</section>`;
}
