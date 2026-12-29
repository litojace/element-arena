import { button, esc, iconButton } from "../../ui/components";

/** One piece of a set or a cart, in view beside the stage. */
export interface BoughtPiece {
  /** What kind it is ("Aura"), under its picture. */
  kind: string;
  /** Its picture, as the Shop draws it (markup). */
  art: string;
}

/** What the "It's yours!" popup says and shows. */
export interface BoughtMoment {
  heading: string;
  name: string;
  /** Whose it is, or what it holds ("Skin for Cindrake"). */
  note: string;
  /** The rarity's tag (markup), "" for a set. */
  tag: string;
  rarity: string;
  /** The stage's element color (a CSS value). */
  el: string;
  /** The live stage (markup, `.shop-live-stage`). */
  stage: string;
  pieces: BoughtPiece[];
  wear: string;
  later: string;
  close: string;
}

const pieceMarkup = (p: BoughtPiece) =>
  `<li class="bought-piece"><span class="bought-piece-art">${p.art}</span><small>${esc(p.kind)}</small></li>`;

export function boughtMarkup(m: BoughtMoment, layout: "card" | "stage") {
  const pieces = m.pieces.length
    ? `<ul class="bought-pieces">${m.pieces.map(pieceMarkup).join("")}</ul>`
    : "";
  const words = `<h2 class="bought-heading">${esc(m.heading)}</h2><div class="bought-what"><b class="bought-name" id="bought-name">${esc(m.name)}</b><span class="bought-note">${m.tag}<span>${esc(m.note)}</span></span></div>`;
  const act = `<div class="bought-actions">${button(m.later, { attrs: { "data-bought-later": true } })}${button(m.wear, { kind: "primary", attrs: { "data-bought-wear": true } })}</div>`;
  return `<div class="ui-scrim bought" data-layout="${layout}" data-ui-confirm><div class="ui-modal bought-modal" role="dialog" aria-modal="true" aria-labelledby="bought-name" style="--el:${m.el}"${m.rarity ? ` data-rarity="${m.rarity}"` : ""}><div class="fit-stage bought-stage"${m.rarity ? ` data-rarity="${m.rarity}"` : ""}>${m.stage}</div><div class="bought-body">${words}${pieces}${act}</div>${iconButton("cancel", m.close, { class: "ui-close bought-close", "data-bought-later": true })}</div></div>`;
}
