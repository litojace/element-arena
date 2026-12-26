/**
 * The Plaza's markup (plaza-scene.ts puts it in its layer): the canvas,
 * the HUD, the emote wheel and the panels over the scene, built once
 * when the module loads, as it was inside plaza-scene.ts.
 */
import { KICK_BALL } from "./kick-button";
import { PLAZA_EMOTES } from "../../../../packages/shared/src/plaza";
import { CHAT_EMOTES } from "../../../../packages/shared/src/chat";
import type { Sticker } from "../../../../packages/shared/src/stickers";
import { stickerMarkup, stickerName } from "../story/stickers/sticker-view";
import { t } from "../i18n";
import { hubIcon as I } from "../hub-art/icons";
import { esc, iconButton } from "../ui/components";
import { ALBUM_LIMIT } from "./plaza-album";

/** The emotes on the wheel, in order (keys 1-8 send them). */
export const EMOTE_KEYS = PLAZA_EMOTES;

/** The comic stickers under the wheel (a tap sends one like an emote). */
export const wheelStickers = (stickers: readonly Sticker[]) =>
  stickers
    .map(
      ({ id, standIn }) =>
        `<button type="button" data-emote="${PLAZA_EMOTE_OF[standIn]}" data-sticker="${id}" aria-label="${esc(stickerName(id))}">${stickerMarkup(id)}</button>`,
    )
    .join("");
/** A stand-in's emote on the wheel, by its chat id. */
const PLAZA_EMOTE_OF: Record<string, string> = CHAT_EMOTES;

export const PLAZA_HTML = `<div class="pz" id="pz">
  <canvas id="pz-cv" aria-label="${t("plaza.aria")}"></canvas>
  <div class="pz-hud">
    <div class="pz-banner" id="pz-banner" aria-live="polite"></div>
    <div class="pz-event" id="pz-event" hidden></div>
    <div class="pz-timer glass" id="pz-timer" hidden></div>
    <button type="button" class="pz-clock glass" id="pz-clock" title="${t("plaza.clock.title")}">--:--</button>
    <button type="button" class="pz-round" id="pz-map-btn" aria-label="${t("plaza.map.buttonAria")}">${I("map")}<small>${t("plaza.map.button")}</small></button>
    <aside class="pz-quests" id="pz-quests"></aside>
    <div class="pz-feed" id="pz-feed" aria-live="polite"></div>
    <div class="sr-only" id="pz-aloud" aria-live="polite"></div>
    <div class="pz-runcard glass" id="pz-runcard" hidden></div>
    <div class="pz-joy" id="pz-joy"><div class="ring" id="pz-ring"><div class="knob" id="pz-knob"></div></div></div>
    <div class="pz-left">
      <button type="button" class="pz-round" id="pz-emote-btn" aria-label="${t("plaza.emote.buttonAria")}" aria-controls="pz-wheel" aria-expanded="false">${I("smile")}<small>${t("plaza.emote.button")}</small></button>
      <button type="button" class="pz-round" id="pz-treat" aria-label="${t("plaza.gift.buttonAria")}" data-word="${t("plaza.gift.button")}">${I("gift")}<small id="pz-treats">0</small></button>
      <button type="button" class="pz-round" id="pz-album-btn" aria-label="${t("plaza.album.buttonAria")}">${I("album")}<small>${t("plaza.album.button")}</small></button>
    </div>
    <div class="pz-wheel" id="pz-wheel" hidden>
      ${EMOTE_KEYS.map((e, i) => `<button type="button" data-emote="${e}" style="--a:${i}" aria-label="${t("plaza.emote.aria", { emote: e })}">${e}</button>`).join("")}
      <div class="pz-wheel-stickers" id="pz-wheel-stickers" hidden></div>
    </div>
    <div class="pz-actions">
      <button type="button" class="pz-act pz-interact" id="pz-interact" hidden></button>
      <button type="button" class="pz-act" id="pz-dash" data-own-sound>${KICK_BALL}<span class="word">${t("plaza.dash")}</span><small>Shift</small></button>
      <button type="button" class="pz-act big" id="pz-jump">${t("plaza.jump")}<small>Space</small></button>
    </div>
    <div class="pz-photo" id="pz-photo" role="dialog" aria-modal="true" aria-label="${t("plaza.photo.aria")}" hidden></div>
    <div class="pz-album" id="pz-album" role="dialog" aria-modal="true" aria-label="${t("plaza.album.buttonAria")}" hidden>
      <section class="pz-album-panel" id="pz-album-panel">
        <header><b>${I("album")}<span>${t("plaza.album.title")}</span></b><span class="pz-album-count" id="pz-album-count" aria-live="polite">0 / ${ALBUM_LIMIT}</span>${iconButton("cancel", t("plaza.album.close"), { class: "x", "data-al": "close" })}</header>
        <div class="pz-album-grid" id="pz-album-grid"></div>
        <p class="pz-album-note">${t("plaza.album.note", { n: ALBUM_LIMIT })}</p>
      </section>
      <div class="pz-album-view" id="pz-album-view" hidden></div>
    </div>
    <div class="pz-catch" id="pz-catch" aria-live="polite" hidden></div>
    <div class="pz-fishhud" id="pz-fishhud" hidden>
      <button type="button" class="pz-fish-exit" id="pz-fish-exit" aria-label="${t("plaza.fish.leaveAria")}">✕<span>${t("plaza.fish.leave")}</span></button>
      <div class="pz-fish-hint" id="pz-fish-hint" aria-live="polite"></div>
      <div class="pz-fish-side">
        <span class="pz-round pz-fish-today" id="pz-fish-today" role="status" aria-label="${t("plaza.fish.todayAria")}"></span>
        <button type="button" class="pz-round" id="pz-fish-book2" aria-label="${t("plaza.fish.book")}">${I("fish")}<small>${t("plaza.fish.bookButton")}</small></button>
      </div>
      <button type="button" class="pz-fish-act" id="pz-fish-act"><svg class="ico-rod" viewBox="0 0 32 32" aria-hidden="true"><path d="M5 27 25 5" stroke="#8a5a32" stroke-width="3" stroke-linecap="round"/><circle cx="9" cy="23" r="3.2" fill="#3a2a1a"/><path d="M25 5q4 9 0 17" fill="none" stroke="#fff" stroke-width="1.2"/><circle cx="25" cy="23.5" r="2.6" fill="#ef4f61" stroke="#fff" stroke-width="1"/></svg><b></b><kbd>E</kbd></button>
    </div>
    <div class="pz-fishbook" id="pz-fishbook" role="dialog" aria-modal="true" aria-label="${t("plaza.fish.book")}" hidden>
      <section class="pz-fishbook-panel">
        <header><b>${I("fish")}<span>${t("plaza.fish.book")}</span></b><span class="pz-fishbook-shards" id="pz-fishbook-shards"></span><div class="pz-fishbook-tabs"></div>${iconButton("cancel", t("plaza.fish.bookClose"), { class: "x", "data-fb": "close" })}</header>
        <div class="pz-fishbook-body">
          <div class="pz-fishbook-rail" id="pz-fishbook-rail" role="group" aria-label="${t("plaza.fish.book")}"></div>
          <ul class="pz-fishbook-list" id="pz-fishbook-list"></ul>
        </div>
      </section>
    </div>
    <div class="pz-map" id="pz-map" role="dialog" aria-modal="true" aria-label="${t("plaza.map.title")}" hidden>
      <section class="pz-map-panel">
        <header><b>${I("map")}<span>${t("plaza.map.title")}</span></b><span class="pz-map-hint" id="pz-map-hint">${t("plaza.map.hint")}</span>${iconButton("cancel", t("plaza.map.close"), { class: "x", "data-map": "close" })}</header>
        <div class="pz-map-body">
          <div class="pz-map-view" id="pz-map-view">
            <canvas id="pz-map-cv" aria-hidden="true"></canvas>
            <div class="pz-map-dots" id="pz-map-dots" aria-hidden="true"></div>
            <div class="pz-map-pins" id="pz-map-pins"></div>
          </div>
          <ul class="pz-map-list" id="pz-map-list"></ul>
        </div>
      </section>
    </div>
    <div class="pz-card glass" id="pz-card" role="dialog" aria-label="${t("plaza.card.aria")}" hidden></div>
    <div class="pz-ask glass" id="pz-ask" role="alertdialog" aria-label="${t("plaza.ask.aria")}" hidden></div>
    <div class="pz-start" id="pz-start" hidden><b>${t("plaza.start.title")}</b><span>${t("plaza.start.click")}</span><div class="pz-keys"><span><kbd>WASD</kbd> ${t("plaza.start.move")}</span><span><kbd>Space</kbd> ${t("plaza.start.jump")}</span><span><kbd>Shift</kbd> ${t("plaza.start.dash")}</span><span><kbd>E</kbd> ${t("plaza.start.interact")}</span><span><kbd>Q</kbd> ${t("plaza.start.emote")}</span><span><kbd>T</kbd> ${t("plaza.start.gift")}</span><span><kbd>M</kbd> ${t("plaza.start.map")}</span><span><kbd>B</kbd> ${t("plaza.start.book")}</span></div></div>
  </div>
</div>`;
