/**
 * The Founder pack's card at the top of the Shop's Today tab
 * (docs/founder-pack.md), drawn from the purchase state (founder-purchase.ts)
 * read live. Shown only where the pack is on sale: the server's switch is
 * on and this is the app, with a store to buy from. While that store gives
 * no price there is nothing to sell, so there is no card: only a quiet
 * Restore Purchases row at the tab's foot (founderRestoreRow).
 *
 * Layout: "A · Spotlight" (owner's pick, 15 Dec 2026,
 * docs/founder/card-redesign/). On the left, your fighter as the pack
 * dresses them: the Founder frame round your portrait, standing on the
 * Founder aura, the title on a plate under it; each piece opens its preview
 * when tapped. On the right, what is inside: the coins as one big gold
 * number, then the frame, the aura and the title by name. Restore Purchases
 * and the gold Buy (the store's own price) share the row along the foot.
 *
 * Colours (Poster, docs/ui-themes.md): the card is the Founder colour, the
 * one the frame, aura and title wear (--founder, --founder-deep); Buy is
 * gold, the main action; the coins read in gold. The frame, aura and title
 * are drawn by their shared renderers under the pack's ids (FOUNDER_PACK).
 */
import type { CharacterId } from "@arena/shared";
import { FOUNDER_PACK } from "../../../../packages/shared/src/founder-pack";
import { cosmeticName } from "../cosmetic-names";
import { cosmeticPicture } from "../cosmetic-picture";
import { fighterAvatar } from "../fighter-art";
import { framePortrait } from "../portraits";
import { t } from "../i18n";
import { licenseLine } from "../legal/terms-page";
import { menuIcon } from "../menu-icons";
import { coins } from "../shop-ui";
import { coinWords } from "../ui/coin-words";
import { button, esc } from "../ui/components";
import { titleColorOf } from "../title-colors";
import { titleTag } from "../title-tag";
import { founderOffer, founderState } from "./founder-purchase";
import { founderPieceDrawn, type FounderPiece } from "./founder-preview";
import { saveAccountButton } from "./save-account";

/** A piece's name, as the list and its preview button say it. */
function pieceName(which: FounderPiece) {
  if (which === "title") return t("shop.preview.kind.title");
  const id = which === "frame" ? FOUNDER_PACK.frameId : FOUNDER_PACK.auraId;
  return cosmeticName(id) ?? "";
}

/**
 * One piece on the stage: a button that opens its preview
 * (founder-preview.ts) once the game can draw it, else the picture alone.
 */
function stagePiece(which: FounderPiece, picture: string) {
  const cls = `founder-stage-${which}`;
  return founderPieceDrawn(which)
    ? `<button type="button" class="founder-preview ${cls}" data-founder-preview="${which}" aria-label="${esc(pieceName(which))}"><span aria-hidden="true">${picture}</span></button>`
    : `<span class="${cls}" aria-hidden="true">${picture}</span>`;
}

/** Your fighter in the pack: the frame on the aura, the title's plate. */
function stage(champion: CharacterId) {
  // The frame as worn: round your fighter's portrait (an empty portrait
  // until its art is registered).
  const frame = founderPieceDrawn("frame")
    ? framePortrait(
        fighterAvatar(champion, "founder-frame"),
        FOUNDER_PACK.frameId,
      )
    : "";
  const aura = cosmeticPicture(FOUNDER_PACK.auraId);
  // The title in its tier's lettering, in the title catalogue's colour (the
  // Founder colour, set by the Founder design's migration), never UI gold.
  const title = titleTag(FOUNDER_PACK.title, titleColorOf(FOUNDER_PACK.title), {
    still: true,
  });
  return `<div class="founder-stage">${stagePiece("aura", aura)}${stagePiece("frame", frame)}${stagePiece("title", `<span class="founder-plate">${title}</span>`)}</div>`;
}

/**
 * What is inside, before buying: the coins first, as one big gold number
 * (the line's own word order, from its language), then the pieces by name.
 */
function inside() {
  const [before, after] = esc(
    t("shop.founder.coins", { coins: "{coins}" }),
  ).split("{coins}");
  const amount = `<b class="founder-coins-num">${esc(coins(FOUNDER_PACK.coins))}</b>`;
  const coinLine = `<li class="founder-item is-coins"><span class="founder-coin" aria-hidden="true">${menuIcon("coin")}</span><span class="founder-coins">${before}${amount}${after}</span></li>`;
  const pieces = (["frame", "aura", "title"] as const)
    .map(
      (which) =>
        `<li class="founder-item is-piece">${esc(pieceName(which))}</li>`,
    )
    .join("");
  return `<ul class="founder-items" aria-label="${esc(t("shop.founder.inside"))}">${coinLine}${pieces}</ul>`;
}

/** Restore Purchases, on the card and on the row without one. */
function restoreButton() {
  return button(t("shop.founder.restore"), {
    icon: "again",
    disabled: !!founderState().busy,
    attrs: { "data-founder-restore": true },
  });
}

/** What the last tap came to, if there is something to say. */
function noteLine() {
  const { note } = founderState();
  return note
    ? `<p class="ui-note founder-note" role="status">${coinWords(note)}</p>`
    : "";
}

/** Buy (or "Yours!", or why a guest can't yet and the way to), and Restore
 * Purchases. */
function actions() {
  const s = founderState();
  const { owned, canBuy } = s.status!;
  const busy = !!s.busy;
  const buy = owned
    ? `<p class="founder-owned" role="status">${menuIcon("check")}<span>${esc(t("shop.founder.owned"))}</span></p>`
    : canBuy
      ? button(
          // The card without a pack always has a price (founderOffer).
          t("shop.founder.buy", { price: s.price! }),
          {
            kind: "primary",
            icon: "cart",
            disabled: busy,
            attrs: { "data-founder-buy": true },
          },
        )
      : saveAccountButton("today");
  const why =
    owned || canBuy
      ? ""
      : `<p class="ui-note founder-guest">${esc(t("shop.founder.guest"))}</p>`;
  // Restore Purchases is for a pack bought but not here; once it is yours,
  // "Yours!" says it all (one button fewer).
  const restore = owned ? "" : restoreButton();
  return `${why}<div class="founder-actions">${restore}${buy}</div>${canBuy ? licenseLine() : ""}`;
}

export function founderCard(champion: CharacterId) {
  const s = founderState();
  if (founderOffer(s) !== "card" || !s.status) return "";
  const { owned } = s.status;
  const head = `<p class="founder-tagline"><span class="founder-ribbon">${esc(t("shop.founder.ribbon"))}</span><span class="founder-once">${esc(t("shop.founder.once"))}</span></p><h3 class="founder-title">${esc(t("shop.founder.title"))}</h3>`;
  const text = `<div class="founder-text">${head}${inside()}<p class="founder-blurb">${esc(t("shop.founder.blurb"))}</p></div>`;
  return `<section class="founder-card" data-founder${owned ? " data-owned" : ""} aria-busy="${!!s.busy}"><div class="founder-layout">${stage(champion)}${text}${actions()}${noteLine()}</div></section>`;
}

/**
 * The Today tab's last row while the store gives no price: a pack bought
 * before can still be restored, and nothing is offered that can't be sold.
 */
export function founderRestoreRow() {
  const s = founderState();
  if (founderOffer(s) !== "restore") return "";
  return `<section class="founder-restore" aria-busy="${!!s.busy}"><p>${esc(t("shop.founder.already"))}</p>${restoreButton()}${noteLine()}</section>`;
}
