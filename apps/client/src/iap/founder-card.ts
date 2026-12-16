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
import { cosmeticName } from "../cosmetic-names";
import { cosmeticPicture } from "../cosmetic-picture";
import { fighterAvatar } from "../fighter-art";
import { framePortrait } from "../portraits";
import { t } from "../i18n";
import { menuIcon, type IconName } from "../menu-icons";
import { coins } from "../shop-ui";
import { button, esc } from "../ui/components";
import { titleColorOf } from "../title-colors";
import { titleTag } from "../title-tag";
import { founderOnSale, founderState } from "./founder-purchase";
import { founderPieceDrawn, type FounderPiece } from "./founder-preview";

/** One line of what the pack holds: its picture (or icon) and its name. */
const line = (inner: string, cls = "") =>
  `<li class="founder-item${cls}">${inner}</li>`;
const face = (picture: string, icon: IconName, name: string) =>
  `<span class="founder-pic" aria-hidden="true">${picture || menuIcon(icon)}</span><span class="founder-name">${name}</span>`;
/**
 * A piece the game can draw opens its preview (founder-preview.ts) when
 * tapped; one whose art isn't in yet is only listed.
 */
const piece = (which: FounderPiece, inner: string) => {
  const cls = which === "title" ? " is-title" : "";
  return founderPieceDrawn(which)
    ? line(
        `<button type="button" class="founder-preview" data-founder-preview="${which}">${inner}</button>`,
        `${cls} is-preview`,
      )
    : line(inner, cls);
};

export function founderCard(champion: CharacterId) {
  const s = founderState();
  if (!founderOnSale(s) || !s.status) return "";
  const { owned, canBuy } = s.status;
  const inside = `<ul class="founder-items" aria-label="${esc(t("shop.founder.inside"))}">${[
    line(
      face(
        menuIcon("coin"),
        "coin",
        `<b class="founder-coins">${esc(t("shop.founder.coins", { coins: coins(FOUNDER_PACK.coins) }))}</b>`,
      ),
      " is-coins",
    ),
    piece(
      "frame",
      face(
        // The frame as worn: round your fighter's portrait (an empty
        // portrait until its art is registered: then the icon shows).
        founderPieceDrawn("frame")
          ? framePortrait(
              fighterAvatar(champion, "founder-frame"),
              FOUNDER_PACK.frameId,
            )
          : "",
        "star",
        esc(cosmeticName(FOUNDER_PACK.frameId) ?? ""),
      ),
    ),
    piece(
      "aura",
      face(
        cosmeticPicture(FOUNDER_PACK.auraId, champion, "founder-aura"),
        "sparkle",
        esc(cosmeticName(FOUNDER_PACK.auraId) ?? ""),
      ),
    ),
    // The title in its tier's lettering, as it is worn, in the title
    // catalogue's colour: the Founder design's migration sets it (its
    // --founder colour), never the UI gold. Until then the table default.
    piece(
      "title",
      face(
        "",
        "user",
        titleTag(FOUNDER_PACK.title, titleColorOf(FOUNDER_PACK.title), {
          still: true,
          wrap: true,
        }),
      ),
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
  // Restore Purchases is for a pack bought but not here; once it is yours,
  // "Yours!" says it all (one button fewer).
  const restore = owned
    ? ""
    : button(t("shop.founder.restore"), {
        icon: "again",
        disabled: busy,
        attrs: { "data-founder-restore": true },
      });
  const note = s.note
    ? `<p class="ui-note founder-note" role="status">${esc(s.note)}</p>`
    : "";
  return `<section class="founder-card" data-founder${owned ? " data-owned" : ""} aria-busy="${busy}"><header class="founder-head"><span class="founder-tag">${esc(t("shop.founder.tag"))}</span><h3 class="founder-title">${esc(t("shop.founder.title"))}</h3><p class="founder-blurb">${esc(t("shop.founder.blurb"))}</p></header>${inside}<div class="founder-actions">${restore}${buy}</div>${note}</section>`;
}
