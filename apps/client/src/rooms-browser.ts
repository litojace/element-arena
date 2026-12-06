/**
 * Rooms (owner, 5 Dec 2026): the list of rooms players opened for anyone,
 * like a big game's custom-room browser. Each row says who hosts it, what
 * it plays, how many seats are taken and whether it is locked; Join takes
 * a seat (a locked room asks for its password first), Watch opens a match
 * that is on. Create opens a room in the list, with a password if the
 * host wants one. With today's few players the list is mostly empty, so
 * the empty list offers to make the first room, or Quick Match.
 *
 * Opened from PLAY's mode screen (the Rooms tile): the one way in (owner,
 * 5 Dec 2026: no second button for it on the Lobby). Markup and its events only: main.ts
 * talks to the server. Passwords are only typed here and sent with the
 * join or create; the server checks them and never sends one back.
 * Styles: themes/poster/rooms.css (on the mode screen's layer and head).
 */
import { hostCrown } from "./host-crown";
import { ROOM_PASSWORD, type Reply, type RoomListing } from "@arena/shared";
import { t } from "./i18n";
import { menuIcon } from "./menu-icons";
import { reducedMotion } from "./reduced-motion";
import { focusForTyping } from "./screen-pin";
import { serverText } from "./i18n/server-text";
import { esc } from "./ui/components";

/** What a new room plays: a mode in the list (Roulette is Free-for-all). */
export type RoomKind = "duel" | "teams" | "ffa" | "roulette";
export const ROOM_KINDS: readonly RoomKind[] = [
  "duel",
  "teams",
  "ffa",
  "roulette",
];
/** Each mode its one colour, everywhere (tokens.css --mode-*). */
const KIND_FIELD: Record<RoomKind, string> = {
  duel: "var(--mode-duel)",
  teams: "var(--mode-teams)",
  ffa: "var(--mode-ffa)",
  roulette: "var(--mode-roulette)",
};
export const kindOf = (r: Pick<RoomListing, "mode" | "random">): RoomKind =>
  r.random ? "roulette" : r.mode;

export interface RoomsOptions {
  /** The rooms open now; undefined when the server couldn't answer. */
  list(): Promise<RoomListing[] | undefined>;
  /** Take a seat (a password for a locked room). */
  join(code: string, password?: string): Promise<Reply>;
  create(kind: RoomKind, password?: string): Promise<Reply>;
  watch(code: string): Promise<boolean>;
  /** The empty list's other way in. */
  quickMatch(): void;
  /** Join or watch with a code a friend sent (the Play panel). */
  withCode(): void;
  onClose?(): void;
}
export interface RoomsHandle {
  close(): void;
  readonly open: boolean;
}

type View =
  | { name: "list" }
  | { name: "create" }
  | { name: "password"; room: RoomListing };

/** How often the open list asks again (ms). */
const REFRESH_MS = 6000;

const kindName = (k: RoomKind) =>
  k === "duel"
    ? t("hub.modes.duel")
    : k === "teams"
      ? t("hub.modes.teams")
      : k === "ffa"
        ? t("hub.modes.ffa")
        : t("hub.modes.roulette");
const kindTag = (k: RoomKind) =>
  k === "duel" ? "1V1" : k === "teams" ? "2V2" : k === "ffa" ? "FFA" : "?";
/** How many play: a room's size, Free-for-all starting at three. */
const kindPlayers = (k: RoomKind) =>
  t("hub.rooms.players", {
    n: k === "duel" ? 2 : k === "teams" ? 4 : "3–4",
  });

/** The seats as pips: taken ones filled. */
function seats(r: RoomListing) {
  const pips = Array.from(
    { length: r.size },
    (_, i) => `<i class="${i < r.players ? "is-taken" : ""}"></i>`,
  ).join("");
  return `<span class="rooms-seats" aria-label="${esc(t("hub.rooms.seats", { n: r.players, size: r.size }))}"><span class="rooms-pips" aria-hidden="true">${pips}</span><b aria-hidden="true">${r.players}/${r.size}</b></span>`;
}

function rowMarkup(r: RoomListing) {
  const kind = kindOf(r);
  const full = !r.playing && r.players >= r.size;
  const state = r.playing
    ? t("hub.rooms.state.playing")
    : full
      ? t("hub.rooms.state.full")
      : t("hub.rooms.state.waiting");
  const action = r.playing
    ? r.locked
      ? ""
      : `<button type="button" class="rooms-act is-watch" data-rooms-watch="${r.code}">${menuIcon("watch")}<span>${t("hub.rooms.watch")}</span></button>`
    : full
      ? // The column stays one set: a full room's slot says so, unpressable.
        `<button type="button" class="rooms-act is-full" disabled>${menuIcon("friends")}<span>${t("hub.rooms.state.full")}</span></button>`
      : `<button type="button" class="rooms-act" data-rooms-join="${r.code}">${menuIcon(r.locked ? "lock" : "enter")}<span>${t("hub.rooms.join")}</span></button>`;
  return `<li class="rooms-row${r.playing || full ? " is-closed" : ""}" style="--mode:${KIND_FIELD[kind]}"><span class="rooms-mode" aria-hidden="true"><b>${kindTag(kind)}</b></span><span class="rooms-host"><b>${hostCrown({ cls: "rooms-crown" })}<span class="rooms-host-name">${esc(r.host)}</span></b><small>${r.locked ? `<span class="rooms-lock">${menuIcon("lock")}${t("hub.rooms.locked")}</span>` : ""}<span class="rooms-line"><b class="rooms-kind-word is-${kind}">${esc(kindName(kind))}</b> · <span class="rooms-state is-${r.playing ? "live" : full ? "full" : "open"}">${esc(state)}</span></span></small></span>${seats(r)}<span class="rooms-act-slot">${action}</span></li>`;
}

/**
 * The head's tools on the list: Create and Code, beside Refresh. An empty
 * list has Create as its own big button, so the head keeps only Code.
 */
function toolsMarkup(view: View, rooms: RoomListing[] | undefined) {
  if (view.name !== "list") return "";
  const create = rooms?.length
    ? `<button type="button" class="rooms-create" data-rooms-create>${menuIcon("create")}<span>${t("hub.rooms.create")}</span></button>`
    : "";
  return `${create}<button type="button" class="rooms-code" data-rooms-code>${menuIcon("keyboard")}<span>${t("hub.rooms.code")}</span></button>`;
}

function listMarkup(rooms: RoomListing[] | undefined) {
  if (rooms === undefined)
    return `<p class="rooms-note" role="status">${t("hub.rooms.loading")}</p>`;
  if (!rooms.length)
    // Mostly what players see now: an invitation, not a dead end.
    return `<div class="rooms-empty" role="status"><span class="rooms-empty-art" aria-hidden="true">${menuIcon("sofa")}</span><b>${t("hub.rooms.empty")}</b><p>${t("hub.rooms.emptyLine")}</p><div class="rooms-empty-actions"><button type="button" class="rooms-create" data-rooms-create>${menuIcon("create")}<span>${t("hub.rooms.create")}</span></button><button type="button" class="rooms-quick" data-rooms-quick>${menuIcon("battle")}<span>${t("hub.modes.quick")}</span></button></div></div>`;
  return `<ul class="rooms-list" aria-label="${esc(t("hub.rooms.title"))}">${rooms.map(rowMarkup).join("")}</ul>`;
}

function createMarkup(kind: RoomKind, locked: boolean) {
  const kinds = ROOM_KINDS.map(
    (k) =>
      `<button type="button" role="radio" class="rooms-kind" data-rooms-kind="${k}" aria-checked="${k === kind}" style="--mode:${KIND_FIELD[k]}"><b>${esc(kindName(k))}</b><small>${esc(kindPlayers(k))}</small></button>`,
  ).join("");
  return `<form class="rooms-form" data-rooms-form="create" novalidate><p class="rooms-label" id="rooms-kind-label">${t("hub.rooms.mode")}</p><div class="rooms-kinds" role="radiogroup" aria-labelledby="rooms-kind-label">${kinds}</div><div class="rooms-lock-row"><label class="rooms-switch"><input type="checkbox" id="rooms-lock"${locked ? " checked" : ""}><span>${t("hub.rooms.password")}</span></label><input class="rooms-password" id="rooms-password" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" minlength="${ROOM_PASSWORD.min}" maxlength="${ROOM_PASSWORD.max}" placeholder="${esc(t("hub.rooms.passwordHint", { min: ROOM_PASSWORD.min, max: ROOM_PASSWORD.max }))}" aria-label="${esc(t("hub.rooms.password"))}"${locked ? "" : " hidden"}></div><p class="rooms-hint">${locked ? t("hub.rooms.lockedLine") : t("hub.rooms.openLine")}</p><p class="rooms-error" role="alert"></p><div class="rooms-actions"><button type="button" class="rooms-back" data-rooms-back>${menuIcon("back")}<span>${t("hub.rooms.back")}</span></button><button type="submit" class="rooms-go">${menuIcon("create")}<span>${t("hub.rooms.createGo")}</span></button></div></form>`;
}

function passwordMarkup(r: RoomListing) {
  const kind = kindOf(r);
  return `<form class="rooms-form" data-rooms-form="password" novalidate><p class="rooms-locked-room" style="--mode:${KIND_FIELD[kind]}"><span class="rooms-mode" aria-hidden="true"><b>${kindTag(kind)}</b></span><span class="rooms-host"><b>${hostCrown({ cls: "rooms-crown" })}<span class="rooms-host-name">${esc(r.host)}</span></b><small><span class="rooms-lock">${menuIcon("lock")}${t("hub.rooms.locked")}</span><span class="rooms-line"><b>${esc(kindName(kind))}</b></span></small></span>${seats(r)}</p><label class="rooms-label" for="rooms-join-password">${t("hub.rooms.askPassword")}</label><input class="rooms-password" id="rooms-join-password" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="${ROOM_PASSWORD.max}"><p class="rooms-error" role="alert"></p><div class="rooms-actions"><button type="button" class="rooms-back" data-rooms-back>${menuIcon("back")}<span>${t("hub.rooms.back")}</span></button><button type="submit" class="rooms-go">${menuIcon("enter")}<span>${t("hub.rooms.join")}</span></button></div></form>`;
}

let current: RoomsHandle | undefined;

/** Open Rooms over the Lobby (one at a time). */
export function openRooms(o: RoomsOptions): RoomsHandle {
  current?.close();
  const back = document.activeElement as HTMLElement | null;
  const layer = document.createElement("div");
  layer.className = "rooms-screen";
  layer.setAttribute("role", "dialog");
  layer.setAttribute("aria-modal", "true");
  layer.setAttribute("aria-labelledby", "rooms-title");
  layer.innerHTML = `<div class="pm-sheet rooms-sheet"><header class="pm-head"><div class="pm-heading"><span class="pm-kicker">${t("hub.play")}</span><h2 class="pm-title" id="rooms-title">${t("hub.rooms.title")}</h2></div><div class="rooms-head-tools"><div class="rooms-tools"></div><button type="button" class="rooms-refresh" data-rooms-refresh aria-label="${esc(t("hub.rooms.refresh"))}">${menuIcon("again")}</button><button type="button" class="pm-close" data-rooms-close aria-label="${esc(t("hub.modes.close"))}">${menuIcon("cancel")}</button></div></header><p class="rooms-unranked">${t("hub.rooms.unrankedLine")}</p><div class="rooms-body"></div></div>`;
  const body = layer.querySelector<HTMLElement>(".rooms-body")!;
  const tools = layer.querySelector<HTMLElement>(".rooms-tools")!;
  const note = layer.querySelector<HTMLElement>(".rooms-unranked")!;
  const sheet = layer.querySelector<HTMLElement>(".rooms-sheet")!;
  let open = true;
  let view: View = { name: "list" };
  let rooms: RoomListing[] | undefined;
  let kind: RoomKind = "teams";
  let locked = false;
  let busy = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const render = () => {
    sheet.dataset.view = view.name;
    note.hidden = view.name !== "list";
    const head = toolsMarkup(view, rooms);
    if (tools.innerHTML !== head) tools.innerHTML = head;
    if (view.name === "list") body.innerHTML = listMarkup(rooms);
    else if (view.name === "create")
      body.innerHTML = createMarkup(kind, locked);
    else body.innerHTML = passwordMarkup(view.room);
  };
  const show = (next: View) => {
    view = next;
    render();
    if (next.name === "password")
      focusForTyping(body.querySelector<HTMLElement>("#rooms-join-password"));
    else
      layer
        .querySelector<HTMLElement>(
          next.name === "create"
            ? ".rooms-kind[aria-checked='true']"
            : "[data-rooms-join], [data-rooms-create]",
        )
        ?.focus({ preventScroll: true });
  };
  const refresh = async () => {
    clearTimeout(timer);
    const next = await o.list();
    if (!open) return;
    if (next) rooms = next;
    else rooms ??= [];
    // Typing a password or making a room: the list waits underneath.
    if (view.name === "list") {
      const focused = (document.activeElement as HTMLElement | null)?.dataset;
      const again = focused?.roomsJoin ?? focused?.roomsWatch;
      render();
      if (again)
        body
          .querySelector<HTMLElement>(
            `[data-rooms-join="${again}"], [data-rooms-watch="${again}"]`,
          )
          ?.focus({ preventScroll: true });
    }
    timer = setTimeout(() => void refresh(), REFRESH_MS);
  };
  const error = (text: string) => {
    const el = body.querySelector<HTMLElement>(".rooms-error");
    if (el) el.textContent = text;
  };
  const close = (done = false) => {
    if (!open) return;
    open = false;
    clearTimeout(timer);
    document.removeEventListener("keydown", onKey, true);
    if (reducedMotion()) layer.remove();
    else {
      layer.classList.add("is-leaving");
      setTimeout(() => layer.remove(), 160);
    }
    if (current === handle) current = undefined;
    if (!done) back?.focus?.({ preventScroll: true });
    o.onClose?.();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    e.stopPropagation();
    if (view.name === "list") close();
    else show({ name: "list" });
  };
  const join = async (r: RoomListing, password?: string) => {
    if (busy) return;
    busy = true;
    sheet.classList.add("is-busy");
    const reply = await o.join(r.code, password);
    busy = false;
    sheet.classList.remove("is-busy");
    if (!open) return;
    if (reply.ok) return close(true);
    if (reply.password) {
      if (view.name !== "password") show({ name: "password", room: r });
      // Asked first, wrong after: only a wrong one is an error.
      if (password !== undefined) {
        error(serverText(reply.error ?? ""));
        const field = body.querySelector<HTMLInputElement>(
          "#rooms-join-password",
        );
        if (field) {
          field.value = "";
          focusForTyping(field);
        }
      }
      return;
    }
    if (view.name === "password") error(serverText(reply.error ?? ""));
    else {
      // Gone, full or started meanwhile: the list says so now.
      flash(serverText(reply.error ?? t("hub.toast.tryAgain")));
      void refresh();
    }
  };
  const flash = (text: string) => {
    const note = document.createElement("p");
    note.className = "rooms-flash";
    note.setAttribute("role", "alert");
    note.textContent = text;
    body.prepend(note);
  };
  layer.addEventListener("click", (e) => {
    const target = e.target as Element;
    if (target === layer || target.closest("[data-rooms-close]"))
      return close();
    const el = target.closest<HTMLElement>(
      "[data-rooms-join], [data-rooms-watch], [data-rooms-create], [data-rooms-code], [data-rooms-quick], [data-rooms-back], [data-rooms-refresh], [data-rooms-kind]",
    );
    if (!el) return;
    const d = el.dataset;
    if (d.roomsJoin) {
      const r = rooms?.find((x) => x.code === d.roomsJoin);
      if (!r) return;
      if (r.locked) show({ name: "password", room: r });
      else void join(r);
    } else if (d.roomsWatch) {
      const code = d.roomsWatch;
      void o.watch(code).then((ok) => ok && close(true));
    } else if (d.roomsCreate !== undefined) show({ name: "create" });
    else if (d.roomsCode !== undefined) {
      close(true);
      o.withCode();
    } else if (d.roomsQuick !== undefined) {
      close(true);
      o.quickMatch();
    } else if (d.roomsBack !== undefined) show({ name: "list" });
    else if (d.roomsRefresh !== undefined) {
      el.classList.remove("is-spinning");
      void el.offsetWidth;
      el.classList.add("is-spinning");
      void refresh();
    } else if (d.roomsKind) {
      kind = d.roomsKind as RoomKind;
      body
        .querySelectorAll<HTMLElement>("[data-rooms-kind]")
        .forEach((b) => b.setAttribute("aria-checked", String(b === el)));
    }
  });
  layer.addEventListener("change", (e) => {
    const box = e.target as HTMLInputElement;
    if (box.id !== "rooms-lock") return;
    locked = box.checked;
    const field = body.querySelector<HTMLInputElement>("#rooms-password")!;
    field.hidden = !locked;
    body.querySelector(".rooms-hint")!.textContent = locked
      ? t("hub.rooms.lockedLine")
      : t("hub.rooms.openLine");
    if (locked) focusForTyping(field);
  });
  layer.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    if (form.dataset.roomsForm === "password" && view.name === "password") {
      const value = body.querySelector<HTMLInputElement>(
        "#rooms-join-password",
      )!.value;
      if (!value) return error(t("hub.rooms.askPassword"));
      void join(view.room, value);
      return;
    }
    if (busy) return;
    const value = locked
      ? body.querySelector<HTMLInputElement>("#rooms-password")!.value.trim()
      : undefined;
    if (
      value !== undefined &&
      (value.length < ROOM_PASSWORD.min || value.length > ROOM_PASSWORD.max)
    )
      return error(
        t("hub.rooms.passwordHint", {
          min: ROOM_PASSWORD.min,
          max: ROOM_PASSWORD.max,
        }),
      );
    busy = true;
    sheet.classList.add("is-busy");
    void o.create(kind, value).then((reply) => {
      busy = false;
      sheet.classList.remove("is-busy");
      if (!open) return;
      if (reply.ok) close(true);
      else error(serverText(reply.error ?? t("hub.toast.tryAgain")));
    });
  });
  document.addEventListener("keydown", onKey, true);
  document.body.append(layer);
  render();
  void refresh();
  layer
    .querySelector<HTMLElement>("[data-rooms-code]")
    ?.focus({ preventScroll: true });
  const handle: RoomsHandle = {
    close: () => close(),
    get open() {
      return open;
    },
  };
  current = handle;
  return handle;
}
/** Rooms, if it is open. */
export const roomsOpen = () => current;
