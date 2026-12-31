import { t } from "../../i18n";
import {
  button,
  esc,
  iconButton,
  rarityTag,
  type RarityName,
} from "../../ui/components";

/** One piece of a set or a cart, in view beside the stage. */
export interface BoughtPiece {
  name: string;
  /** What kind it is ("Aura"), written under its picture. */
  kind: string;
  /** Its picture, as the Shop draws it (markup). */
  art: string;
}

/** The item on its stage, drawn as the game draws it. */
export interface BoughtStage {
  /** Classes the drawing's own styles hang on ("pet-stage"). */
  cls?: string;
  /** Custom properties for them ("--el:…"). */
  style: string;
  /** The drawing (markup). */
  art: string;
  /** It is wide (a den, an entrance's scene): the stage takes half the card. */
  wide?: boolean;
}

/** What the "It's yours!" popup says and shows: the same data for a skin, a
 *  look piece, a set, a cart, a pet's skin and a den. */
export interface BoughtMoment {
  name: string;
  /** Whose it is, or what it holds ("Voltkit skin"). */
  note: string;
  rarity?: RarityName;
  stage: BoughtStage;
  /** A set's or a cart's pieces; none for one item. */
  pieces: BoughtPiece[];
  /** The gold button ("Wear it now"). Unset: it can't be worn yet, the note
   *  says why, and the popup's one button closes it. */
  wear?: string;
  /** What it says when wearing it failed, with this many of the pieces on
   *  by then: it is all still theirs. */
  failed(worn: number): string;
}

/** Up to this many pieces stand in one row with their kinds; more are a wall
 *  of small pictures (a full-roster skin set holds eighteen). */
export const LABELED_PIECES = 5;
/** Pictures across that wall: three rows at most, for any cart. */
const wallColumns = (n: number) => Math.max(6, Math.ceil(n / 3));

function piecesMarkup(pieces: BoughtPiece[]) {
  if (!pieces.length) return "";
  const labeled = pieces.length <= LABELED_PIECES,
    columns = labeled ? pieces.length : wallColumns(pieces.length);
  const items = pieces.map(
    (p) =>
      `<li class="bought-piece" title="${esc(p.name)}"><span class="bought-piece-art" role="img" aria-label="${esc(p.name)}">${p.art}</span>${labeled ? `<small>${esc(p.kind)}</small>` : ""}</li>`,
  );
  return `<ul class="bought-pieces${labeled ? "" : " is-wall"}" style="--columns:${columns}">${items.join("")}</ul>`;
}

export function boughtMarkup(m: BoughtMoment) {
  const rarity = m.rarity ? ` data-rarity="${m.rarity}"` : "";
  const later = { "data-bought-later": true };
  const act = m.wear
    ? button(t("results.reveal.later"), { attrs: later }) +
      button(m.wear, { kind: "primary", attrs: { "data-bought-wear": true } })
    : button(t("fighters.bought.ok"), { kind: "primary", attrs: later });
  const note = `<span class="bought-note">${m.rarity ? rarityTag(m.rarity) : ""}<span>${esc(m.note)}</span></span>`;
  return `<div class="ui-scrim bought" data-ui-confirm><div class="ui-modal bought-modal${m.stage.wide ? " is-wide" : ""}" role="dialog" aria-modal="true" aria-labelledby="bought-heading bought-name"><div class="fit-stage bought-stage ${m.stage.cls ?? ""}" style="${m.stage.style}"${rarity}>${m.stage.art}</div><div class="bought-body"><div class="bought-words"><h2 class="bought-heading" id="bought-heading">${esc(t("fighters.bought.heading"))}</h2><b class="bought-name" id="bought-name">${esc(m.name)}</b>${note}${piecesMarkup(m.pieces)}<p class="bought-failed" role="alert" hidden></p></div><div class="bought-actions">${act}</div></div>${iconButton("cancel", t("fighters.close"), { class: "ui-close bought-close", "data-bought-later": true })}</div></div>`;
}
