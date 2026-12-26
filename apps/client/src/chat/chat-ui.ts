/**
 * In-game chat on screen (docs/chat-plan.md): the chat button and the
 * drawer it opens.
 *
 * - The button sits in the hub's top bar 12 px right of the player card
 *   (placed by scene-switch-place.ts, which already measures that bar), and
 *   top left in a room. Its dot counts lines that came while it was shut.
 * - The drawer slides in from the left over the screen's left side, so the
 *   PLAY and Ready buttons on the right stay free. Tabs: the party, the
 *   room or Nearby, whichever you are in, and Friends (signed-in players):
 *   your friends, each with their unread count, and a conversation with one.
 *   A row of quick-chat chips sits over the typing box, so a line can go
 *   without the keyboard.
 * - With the keyboard up (iPhone), the drawer shrinks to the room above it:
 *   measured from visualViewport when it resizes, never every frame.
 *
 * - System (signed-in players): mail from the team, notices and gifts
 *   (mailbox.ts, mailbox-view.ts; docs/system-mail.md), after Friends.
 *
 * Lines are built with textContent: nothing a player types becomes markup.
 */
import {
  CHAT_EMOTES,
  CHAT_LIMITS,
  CHAT_PHRASES,
  typingRefusal,
  type ChatChannel,
  type ChatLine,
  type ChatMode,
  type ChatQuick,
} from "../../../../packages/shared/src/chat";
import type {
  QuickSaid,
  Sticker,
} from "../../../../packages/shared/src/stickers";
import { filterChat } from "../../../../packages/shared/src/chat-filter";
import { iconLabel, menuIcon } from "../menu-icons";
import { serverText } from "../i18n/server-text";
import { setHudAttribute, setHudHidden, setHudText } from "../hud-dom";
import { needsStamp, stampLong, stampText } from "./chat-time";
import type { PushState } from "./push-setup";
import type { MailboxStore } from "./mailbox";
import type { Mail, MailGiven } from "../../../../packages/shared/src/mail";
import { mailRows } from "./mailbox-view";
import { quickLine, refusalLine } from "./quick-line";
import type { NewItems } from "../new-marks/new-items";
import { stickerTray } from "./sticker-tray";
import { stickerElement } from "../story/stickers/sticker-view";
import { locale, t } from "../i18n";

export type ChatPlace = "hub" | "room" | "none";
interface Reply {
  ok: boolean;
  error?: string;
}
export interface ChatFriend {
  id: string;
  name: string;
  online: boolean;
  unread: number;
}
export interface ChatHooks {
  /** `to`: the friend, on the Friends tab. */
  send(
    channel: ChatChannel,
    body: { text: string } | QuickSaid,
    to?: string,
  ): Promise<Reply & { kept?: boolean }>;
  history(channel: ChatChannel, to?: string): Promise<ChatLine[]>;
  /** Your friends for the Friends tab (null: couldn't load them). */
  friends(): Promise<ChatFriend[] | null>;
  /** You read everything this friend sent so far. */
  read(friendId: string): void;
  /** The comic stickers this player owns (docs/story-stickers.md). */
  stickers(): Sticker[];
  /** Which of their things are NEW (docs/new-marks.md): sticker packs here. */
  newItems: Pick<NewItems, "ids" | "looked">;
  /** The signed-in player, or null. */
  me(): { id: string; guest: boolean } | null;
  /** Block a player (it asks first); resolves true once blocked. */
  block(accountId: string, name: string): Promise<boolean>;
  /** Report a line: the server attaches the lines it kept. */
  report(channel: ChatChannel, lineId: number, to?: string): Promise<Reply>;
  /** The player picked a chat setting (keep it, tell the server). */
  setMode(mode: ChatMode): void;
  /** System mail (signed-in players): the System tab shows it. */
  mailbox?: MailboxStore;
  /** A claim gave this: show it (the reward reveal). */
  claimed?(given: MailGiven, mail: Mail): void;
  /**
   * Notifications of friends' messages on this device (push-setup.ts):
   * what it can do, and turning them on or off (from the tap itself).
   */
  push?: {
    state(): Promise<PushState | "server-off">;
    toggle(on: boolean): Promise<Reply>;
    /** Game news (admins' announcements) on this device, and changing it. */
    news?(): boolean;
    setNews?(on: boolean): Promise<Reply>;
  };
}
export interface ChatView {
  /** Where the button shows, and which channels are open now. */
  sync(place: ChatPlace, channels: Partial<Record<ChatChannel, boolean>>): void;
  /** A line from the server. */
  receive(line: ChatLine): void;
  /** Typed lines on or off on the server (quick chat is always on). */
  setFreeText(on: boolean): void;
  /** The player's chat setting (Settings): free, quick chat only, off. */
  setMode(mode: ChatMode): void;
  /** Unread friends' messages, by friend (on connecting). */
  setUnread(byFriend: Record<string, number>): void;
  /** Open the chat on a conversation with this friend (the Friends list). */
  openFriend(id: string, name: string): void;
  /** Open the chat on the System tab (mail from the team). */
  openMail(): void;
  /** Put the hub button at this spot (px from the top left). */
  placeButton(x: number, y: number): void;
  /** Draw the lines and stickers again: what this player may see changed. */
  redraw(): void;
  /** The player's NEW marks changed (a sticker pack's). */
  markNew(): void;
  isOpen(): boolean;
  close(): void;
}

const LABEL: Record<ChatChannel, string> = {
  party: t("chat.tab.party"),
  team: t("chat.tab.team"),
  room: t("chat.tab.room"),
  place: t("chat.tab.place"),
  friend: t("chat.tab.friend"),
};
// A 2v2 room's Team comes before Room: it opens first (docs/hidden-picks.md).
const CHANNELS: ChatChannel[] = ["party", "team", "room", "place", "friend"];
/** The quick chips under the lines: emotes, then phrases. */
/** A comic sticker's width in a line (px; stickers.css). */
const LINE_STICKER = 56;
const CHIPS: ChatQuick[] = [
  ...(Object.keys(CHAT_EMOTES) as ChatQuick[]),
  ...(Object.keys(CHAT_PHRASES) as ChatQuick[]),
];

const MODE_NOTE: Record<ChatMode, string> = {
  free: t("chat.mode.note.free"),
  quick: t("chat.mode.note.quick"),
  off: t("chat.mode.note.off"),
};
/** Stamps between lines: the player's language (English: the device's own
 *  hour format, as before). */
const stampLocale = () => (locale() === "en" ? undefined : locale());
const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

export function mountChat(hooks: ChatHooks): ChatView {
  const button = document.createElement("button");
  button.type = "button";
  button.id = "chat-button";
  button.className = "chat-button";
  button.hidden = true;
  button.setAttribute("aria-label", t("chat.button"));
  button.setAttribute("aria-expanded", "false");
  button.setAttribute("aria-controls", "chat-drawer");
  button.innerHTML = `${menuIcon("chat")}<span class="chat-unread" hidden></span>`;
  const unread = button.querySelector<HTMLElement>(".chat-unread")!;

  const drawer = document.createElement("aside");
  drawer.id = "chat-drawer";
  drawer.className = "chat-drawer";
  drawer.hidden = true;
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-label", t("chat.button"));
  drawer.innerHTML = `<header class="chat-head"><div class="chat-tabs" role="tablist" aria-label="${t("chat.tabs")}"></div><button type="button" class="chat-gear" aria-label="${t("chat.gear")}" aria-expanded="false">${menuIcon("settings")}</button><button type="button" class="chat-close" aria-label="${t("chat.close")}">${menuIcon("cancel")}</button></header><div class="chat-prefs" hidden><div class="chat-modes" role="radiogroup" aria-label="${t("chat.button")}">${(
    [
      ["free", t("chat.mode.free")],
      ["quick", t("chat.mode.quick")],
      ["off", t("chat.mode.off")],
    ] as const
  )
    .map(
      ([m, label]) =>
        `<button type="button" role="radio" data-chat-mode="${m}" aria-checked="false">${label}</button>`,
    )
    .join(
      "",
    )}</div><p class="chat-mode-note"></p><div class="chat-push" hidden><button type="button" role="switch" class="chat-push-toggle" aria-checked="false">${t("chat.push.toggle")}</button><p class="chat-push-note"></p><button type="button" role="switch" class="chat-news-toggle" aria-checked="true" hidden>${t("chat.news.toggle")}</button></div></div><div class="chat-with" hidden><button type="button" class="chat-back" aria-label="${t("chat.back")}">${menuIcon("back")}</button><b></b></div><ol class="chat-lines" aria-live="polite"></ol><ol class="chat-mail" aria-label="${t("chat.mail.tab")}" hidden></ol><p class="chat-empty" hidden></p><div class="chat-quick" role="group" aria-label="${t("chat.quickChat")}">${CHIPS.map((q) => `<button type="button" class="chat-chip" data-chat-quick="${q}">${quickLine(q)}</button>`).join("")}</div><form class="chat-form"><input id="chat-input" class="chat-input" type="text" enterkeyhint="send" autocomplete="off" autocapitalize="sentences" maxlength="${CHAT_LIMITS.length}" aria-label="${t("chat.input")}"><button type="submit" class="chat-send" aria-label="${t("chat.send")}">${iconLabel("send", t("chat.send"))}</button></form><p class="chat-note" role="status"></p>`;
  document.body.append(button, drawer);
  const tabs = drawer.querySelector<HTMLElement>(".chat-tabs")!;
  const list = drawer.querySelector<HTMLOListElement>(".chat-lines")!;
  const empty = drawer.querySelector<HTMLElement>(".chat-empty")!;
  const quick = drawer.querySelector<HTMLElement>(".chat-quick")!;
  const form = drawer.querySelector<HTMLFormElement>(".chat-form")!;
  const input = drawer.querySelector<HTMLInputElement>(".chat-input")!;
  const note = drawer.querySelector<HTMLElement>(".chat-note")!;
  const gear = drawer.querySelector<HTMLButtonElement>(".chat-gear")!;
  const prefs = drawer.querySelector<HTMLElement>(".chat-prefs")!;
  const mailList = drawer.querySelector<HTMLOListElement>(".chat-mail")!;

  // Comic stickers: their chip leads the quick row, their tray opens under it.
  const stickers = stickerTray(
    (s) => void sendQuick({ quick: s.standIn, sticker: s.id }),
    hooks.newItems,
  );
  quick.prepend(stickers.chip);
  quick.after(stickers.element);

  const lines: Record<ChatChannel, ChatLine[]> = {
    party: [],
    team: [],
    room: [],
    place: [],
    friend: [],
  };
  const unseen: Record<ChatChannel, number> = {
    party: 0,
    team: 0,
    room: 0,
    place: 0,
    friend: 0,
  };
  const loaded = new Set<string>();
  // Friends: a conversation per friend, and how many each sent unread.
  const friendLines = new Map<string, ChatLine[]>();
  const friendUnseen = new Map<string, number>();
  let friends: ChatFriend[] | null = null;
  /** The friend whose conversation is open (null: the list of friends). */
  let friendTo: { id: string; name: string } | null = null;
  const countFriends = () => {
    let n = 0;
    for (const v of friendUnseen.values()) n += v;
    unseen.friend = n;
  };
  /** The lines a channel shows now (a friend's: the open conversation). */
  const linesOf = (c: ChatChannel) =>
    c !== "friend"
      ? lines[c]
      : friendTo
        ? (friendLines.get(friendTo.id) ?? [])
        : [];
  /** Who the other side of a friend's line is. */
  const otherOf = (l: ChatLine) =>
    l.from.id === hooks.me()?.id ? (l.to ?? "") : l.from.id;
  let open: ChatChannel[] = [];
  let active: ChatChannel | null = null;
  let place: ChatPlace = "none";
  let freeText = false;
  let mode: ChatMode = "free";
  /** The System tab is the one showing (`active` keeps the channel to
   *  go back to). */
  let mailActive = false;
  /** The mail whose message is open. */
  let mailOpenId: number | null = null;
  /** The System tab shows for a signed-in player, wherever they are. */
  const hasMail = () => !!hooks.mailbox && !!hooks.me();
  /** Players muted on this device for this session (their lines hidden). */
  const muted = new Set<string>();
  let noteTimer = 0;

  const say = (text: string) => {
    // Often the server's own words (a reply's error): in the player's language.
    note.textContent = serverText(text);
    clearTimeout(noteTimer);
    noteTimer = window.setTimeout(() => (note.textContent = ""), 4000);
  };

  function lineElement(l: ChatLine) {
    const li = document.createElement("li");
    li.className = "chat-line";
    li.dataset.line = String(l.id);
    li.dataset.at = String(l.at);
    const mine = l.from.id === hooks.me()?.id;
    if (mine) li.classList.add("is-mine");
    if (l.quick) li.classList.add("is-quick");
    // Someone else's line is a button: tap it to mute, block or report.
    const body = document.createElement(mine ? "div" : "button");
    body.className = "chat-say";
    if (!mine) {
      (body as HTMLButtonElement).type = "button";
      body.dataset.from = l.from.id;
      body.setAttribute("aria-haspopup", "true");
    }
    const who = document.createElement("b");
    who.textContent = l.from.name;
    // Someone watching the room: an eye before the name.
    if (l.watcher) {
      li.classList.add("is-watcher");
      who.insertAdjacentHTML("afterbegin", menuIcon("watch"));
      const eye = who.firstElementChild!;
      eye.removeAttribute("aria-hidden");
      eye.setAttribute("role", "img");
      eye.setAttribute("aria-label", t("chat.watching"));
    }
    const what = document.createElement("span");
    const sticker = l.sticker ? stickerElement(l.sticker, LINE_STICKER) : null;
    if (sticker) what.append(sticker);
    else what.textContent = l.quick ? quickLine(l.quick) : (l.text ?? "");
    body.append(who, what);
    li.append(body);
    return li;
  }
  /** A small centred time before a line that starts a stretch (chat-time.ts). */
  function stampElement(at: number) {
    const li = document.createElement("li");
    li.className = "chat-stamp";
    li.setAttribute("role", "separator");
    const time = document.createElement("time");
    time.dateTime = new Date(at).toISOString();
    time.textContent = stampText(at, Date.now(), stampLocale());
    time.title = stampLong(at, stampLocale());
    li.setAttribute("aria-label", time.title);
    li.append(time);
    return li;
  }
  /** Lines with their time stamps between them. */
  function withStamps(lines: ChatLine[]) {
    const out: HTMLElement[] = [];
    let prev: number | null = null;
    for (const l of lines) {
      if (needsStamp(l.at, prev)) out.push(stampElement(l.at));
      out.push(lineElement(l));
      prev = l.at;
    }
    return out;
  }
  const shown = (c: ChatChannel) =>
    linesOf(c).filter((l) => !muted.has(l.from.id));

  /** The menu under a line: mute, block, report (with a second step). */
  function lineMenu(li: HTMLElement, l: ChatLine) {
    list.querySelector(".chat-menu")?.remove();
    const menu = document.createElement("li");
    menu.className = "chat-menu";
    const plain = () => {
      menu.innerHTML = `<button type="button" data-chat-act="mute">${iconLabel("sound", t("chat.mute"))}</button><button type="button" data-chat-act="block">${iconLabel("block", t("chat.block"))}</button><button type="button" data-chat-act="report">${iconLabel("report", t("chat.report"))}</button>`;
    };
    plain();
    menu.addEventListener("click", async (e) => {
      const act = (e.target as HTMLElement).closest<HTMLElement>(
        "[data-chat-act]",
      )?.dataset.chatAct;
      if (!act) return;
      if (act === "mute") {
        muted.add(l.from.id);
        menu.remove();
        renderLines();
        say(t("chat.muted", { name: l.from.name }));
      } else if (act === "block") {
        menu.remove();
        if (await hooks.block(l.from.id, l.from.name)) {
          muted.add(l.from.id);
          renderLines();
        }
      } else if (act === "report") {
        menu.innerHTML = `<p>${t("chat.report.ask", { name: `<b>${esc(l.from.name)}</b>` })}</p><button type="button" data-chat-act="send">${iconLabel("report", t("chat.report"))}</button><button type="button" data-chat-act="cancel">${iconLabel("cancel", t("chat.cancel"))}</button>`;
      } else if (act === "cancel") menu.remove();
      else if (act === "send" && active) {
        const reply = await hooks.report(
          active,
          l.id,
          active === "friend" ? friendTo?.id : undefined,
        );
        menu.remove();
        say(
          reply.ok
            ? t("chat.report.sent")
            : (reply.error ?? t("chat.report.failed")),
        );
      }
    });
    li.after(menu);
  }

  const count = (n: number) =>
    n ? `<i>${Math.min(n, 9)}${n > 9 ? "+" : ""}</i>` : "";
  function renderTabs() {
    tabs.innerHTML =
      open
        .map(
          (c) =>
            `<button type="button" role="tab" class="chat-tab" data-chat-tab="${c}" aria-selected="${c === active && !mailActive}"${c === "friend" ? ` aria-label="${LABEL[c]}"` : ""}>${c === "friend" ? `${menuIcon("friends")}<span>${LABEL[c]}</span>` : LABEL[c]}${c !== active || mailActive ? count(unseen[c]) : ""}</button>`,
        )
        .join("") +
      (hasMail()
        ? `<button type="button" role="tab" class="chat-tab" data-chat-tab="system" aria-selected="${mailActive}" aria-label="${t("chat.mail.tab")}">${menuIcon("mail")}<span>${t("chat.mail.tab")}</span>${mailActive ? "" : count(hooks.mailbox!.unseen())}</button>`
        : "");
    // How many tabs: a phone's drawer widens for four or more (chat.css).
    // Written only when it changes (hud-dom.ts), so a line never restyles.
    setHudAttribute(
      document.body,
      "data-chat-tabs",
      String(open.length + (hasMail() ? 1 : 0)),
    );
  }
  /** The System tab's rows (a mail is read once its row is opened). */
  function renderMail() {
    const box = hooks.mailbox;
    if (!box) return;
    mailList.replaceChildren(...mailRows(box.mail(), box.now(), mailOpenId));
  }

  /** The Friends tab without a conversation open: your friends. */
  function friendRows() {
    return (friends ?? []).map((f) => {
      const li = document.createElement("li");
      li.className = "chat-friend";
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.chatFriend = f.id;
      b.dataset.name = f.name;
      const n = friendUnseen.get(f.id) ?? 0;
      b.setAttribute(
        "aria-label",
        t(
          f.online
            ? n
              ? "chat.friend.onlineNew"
              : "chat.friend.online"
            : n
              ? "chat.friend.offlineNew"
              : "chat.friend.offline",
          { name: f.name, n },
        ),
      );
      const dot = document.createElement("i");
      dot.className = f.online ? "is-online" : "";
      const name = document.createElement("b");
      name.textContent = f.name;
      b.append(dot, name);
      if (n) {
        const count = document.createElement("em");
        count.textContent = n > 9 ? "9+" : String(n);
        b.append(count);
      }
      li.append(b);
      return li;
    });
  }

  function renderLines() {
    drawer.classList.toggle("is-mail", mailActive);
    mailList.hidden = !mailActive;
    if (mailActive) return renderMail();
    const listing = active === "friend" && !friendTo && mode !== "off";
    drawer.classList.toggle("is-listing", listing);
    const head = drawer.querySelector<HTMLElement>(".chat-with")!;
    head.hidden = !(active === "friend" && friendTo);
    if (friendTo) head.querySelector("b")!.textContent = friendTo.name;
    list.replaceChildren(
      ...(listing ? friendRows() : withStamps(active ? shown(active) : [])),
    );
    empty.hidden =
      mode !== "off" &&
      !!active &&
      (listing ? !!friends?.length : shown(active).length > 0);
    // After the note: while it shows, the list is hidden (no height), and
    // scrolling it then left a channel's loaded history at its oldest line.
    list.scrollTop = listing ? 0 : list.scrollHeight;
    empty.textContent =
      mode === "off"
        ? t("chat.empty.off")
        : !active
          ? t("chat.empty.nowhere")
          : listing
            ? friends === null
              ? t("chat.empty.loading")
              : friends.length
                ? ""
                : t("chat.empty.noFriends")
            : active === "team"
              ? t("chat.empty.team")
              : active === "room" && open.includes("team")
                ? t("chat.empty.room")
                : t("chat.empty.none");
  }

  function renderForm() {
    const me = hooks.me();
    const refused = active
      ? typingRefusal({
          channel: active,
          inBattle: false,
          guest: !!me?.guest,
          mode,
        })
      : null;
    const own = refused && refusalLine(refused);
    // Your own setting first, then the server's switch, then the channel.
    const refusal = !active
      ? t("chat.form.nobody")
      : active === "friend" && !friendTo
        ? t("chat.form.chooseFriend")
        : mode !== "free"
          ? own
          : !freeText
            ? t("chat.form.quickOnly")
            : own;
    input.disabled = !!refusal;
    input.placeholder = refusal || t("chat.input");
    form.querySelector<HTMLButtonElement>(".chat-send")!.disabled = !!refusal;
    const usable =
      !!active && mode !== "off" && !(active === "friend" && !friendTo);
    for (const b of Array.from(
      quick.querySelectorAll<HTMLButtonElement>("button"),
    ))
      b.disabled = !usable;
    stickers.sync(hooks.stickers(), usable);
  }

  function renderBadge() {
    const total = open.reduce(
      // (Friends counts every friend's unread, the open one aside.)
      (n, c) =>
        n +
        (drawer.hidden || c !== active || mailActive || c === "friend"
          ? unseen[c]
          : 0),
      // Mail: unread, or a gift still waiting (even with the tab open).
      hasMail() ? hooks.mailbox!.unseen() : 0,
    );
    // Called with every battle snapshot (main.ts syncChat): the same count
    // must write nothing (hud-dom.ts).
    setHudHidden(unread, total === 0);
    setHudText(unread, total > 9 ? "9+" : String(total));
    setHudAttribute(
      button,
      "aria-label",
      total ? t("chat.buttonNew", { n: total }) : t("chat.button"),
    );
  }

  /** Kept lines first, then any that came while they loaded. */
  const merge = (older: ChatLine[], now: ChatLine[]) => {
    const seen = new Set(now.map((l) => l.id));
    // Stored friends' lines have negative ids (newer: further below zero),
    // live ones positive: order by time, then id.
    return [...older.filter((l) => !seen.has(l.id)), ...now]
      .sort((a, b) => a.at - b.at || Math.abs(a.id) - Math.abs(b.id))
      .slice(-CHAT_LIMITS.history);
  };
  async function load(c: ChatChannel) {
    if (c === "friend") return;
    if (loaded.has(c)) return;
    loaded.add(c);
    const history = await hooks.history(c);
    lines[c] = merge(history, lines[c]);
    if (c === active) renderLines();
  }
  async function loadFriend(id: string) {
    const key = `friend:${id}`;
    if (!loaded.has(key)) {
      loaded.add(key);
      const history = await hooks.history("friend", id);
      friendLines.set(id, merge(history, friendLines.get(id) ?? []));
    }
    if (active === "friend" && friendTo?.id === id) renderLines();
  }
  async function loadFriends() {
    const got = await hooks.friends();
    if (got) {
      friends = got;
      for (const f of got) {
        // The open conversation is read as it comes.
        if (f.id === friendTo?.id && !drawer.hidden) continue;
        if (f.unread) friendUnseen.set(f.id, f.unread);
        else friendUnseen.delete(f.id);
      }
    } else friends ??= [];
    countFriends();
    if (active === "friend") renderLines();
    renderTabs();
    renderBadge();
  }
  /** Open one friend's conversation (null: back to the list). */
  function talkTo(f: { id: string; name: string } | null) {
    friendTo = f;
    if (f) {
      if (friendUnseen.delete(f.id)) hooks.read(f.id);
      countFriends();
      void loadFriend(f.id);
    }
    renderTabs();
    renderLines();
    renderForm();
    renderBadge();
  }

  function select(c: ChatChannel | null) {
    mailActive = false;
    active = c;
    if (c === "friend") {
      // The list is read again each time (a friend added a moment ago).
      void loadFriends();
      if (friendTo && friendUnseen.delete(friendTo.id)) hooks.read(friendTo.id);
      countFriends();
    } else if (c) {
      unseen[c] = 0;
      void load(c);
    }
    renderTabs();
    renderLines();
    renderForm();
    renderBadge();
  }

  /** The System tab: the mail as last loaded, then asked for again. */
  function selectMail() {
    if (!hasMail()) return select(active);
    mailActive = true;
    input.blur();
    renderTabs();
    renderLines();
    renderBadge();
    void hooks.mailbox!.load().catch(() => {
      // Offline, or the server's database isn't updated yet: the note.
      if (mailActive && hooks.mailbox!.mail() === null)
        say(t("chat.mail.failed"));
    });
  }

  // The keyboard (iPhone): the drawer keeps to the room above it.
  const viewport = window.visualViewport;
  const fitKeyboard = () => {
    if (!viewport || drawer.hidden) return;
    const covered = Math.max(
      0,
      window.innerHeight - viewport.height - viewport.offsetTop,
    );
    drawer.style.setProperty("--chat-keyboard", `${Math.round(covered)}px`);
    drawer.classList.toggle("is-typing", covered > 80);
  };
  viewport?.addEventListener("resize", fitKeyboard);

  function setOpen(want: boolean) {
    if (want === !drawer.hidden) return;
    drawer.hidden = !want;
    button.setAttribute("aria-expanded", String(want));
    document.body.classList.toggle("chat-open", want);
    if (want) {
      if (mailActive && hasMail()) selectMail();
      else if (!active || !open.includes(active)) select(open[0] ?? null);
      else select(active);
      fitKeyboard();
    } else {
      input.blur();
      stickers.close();
      drawer.style.removeProperty("--chat-keyboard");
      drawer.classList.remove("is-typing");
    }
    renderBadge();
  }

  button.addEventListener("click", () => setOpen(drawer.hidden));
  // The chat's own settings: on, quick chat only, off.
  const renderPrefs = () => {
    for (const b of Array.from(
      prefs.querySelectorAll<HTMLButtonElement>("[data-chat-mode]"),
    ))
      b.setAttribute("aria-checked", String(b.dataset.chatMode === mode));
    prefs.querySelector(".chat-mode-note")!.textContent = MODE_NOTE[mode];
  };
  // Notifications of friends' messages (signed-in players; push-setup.ts).
  const pushRow = prefs.querySelector<HTMLElement>(".chat-push")!;
  const pushToggle =
    pushRow.querySelector<HTMLButtonElement>(".chat-push-toggle")!;
  const pushNote = pushRow.querySelector<HTMLElement>(".chat-push-note")!;
  const newsToggle =
    pushRow.querySelector<HTMLButtonElement>(".chat-news-toggle")!;
  newsToggle.addEventListener("click", async () => {
    if (!hooks.push?.setNews || newsToggle.disabled) return;
    const want = newsToggle.getAttribute("aria-checked") !== "true";
    newsToggle.disabled = true;
    const reply = await hooks.push.setNews(want);
    if (!reply.ok && reply.error) say(reply.error);
    newsToggle.disabled = false;
    refreshPush();
  });
  const PUSH_NOTE: Record<PushState, string> = {
    on: t("chat.push.note.on"),
    off: t("chat.push.note.off"),
    "install-first": t("chat.push.note.installFirst"),
    blocked: t("chat.push.note.blocked"),
    unsupported: "",
  };
  let pushNow: PushState | "server-off" = "unsupported";
  const renderPush = (state: PushState | "server-off") => {
    pushNow = state;
    const me = hooks.me();
    pushRow.hidden =
      !hooks.push ||
      !me ||
      me.guest ||
      state === "unsupported" ||
      state === "server-off";
    pushToggle.setAttribute("aria-checked", String(state === "on"));
    pushToggle.disabled = state === "install-first" || state === "blocked";
    pushNote.textContent = state === "server-off" ? "" : PUSH_NOTE[state];
    // Game news: only once notifications are on for this device.
    newsToggle.hidden = state !== "on" || !hooks.push?.setNews;
    newsToggle.setAttribute(
      "aria-checked",
      String(hooks.push?.news?.() ?? true),
    );
  };
  const refreshPush = () =>
    void hooks.push
      ?.state()
      .then(renderPush)
      .catch(() => renderPush("unsupported"));
  pushToggle.addEventListener("click", async () => {
    if (!hooks.push || pushToggle.disabled) return;
    const want = pushNow !== "on";
    pushToggle.disabled = true;
    // (The browser asks inside this tap: nothing is awaited before it.)
    const reply = await hooks.push.toggle(want);
    if (!reply.ok && reply.error) say(reply.error);
    pushToggle.disabled = false;
    refreshPush();
  });
  gear.addEventListener("click", () => {
    prefs.hidden = !prefs.hidden;
    gear.setAttribute("aria-expanded", String(!prefs.hidden));
    renderPrefs();
    if (!prefs.hidden) refreshPush();
  });
  prefs.addEventListener("click", (e) => {
    const pick = (e.target as HTMLElement).closest<HTMLElement>(
      "[data-chat-mode]",
    )?.dataset.chatMode as ChatMode | undefined;
    if (!pick || pick === mode) return;
    hooks.setMode(pick);
  });
  drawer
    .querySelector(".chat-close")!
    .addEventListener("click", () => setOpen(false));
  list.addEventListener("click", (e) => {
    const say = (e.target as HTMLElement).closest<HTMLElement>(
      ".chat-say[data-from]",
    );
    if (!say || !active) return;
    const li = say.closest<HTMLElement>(".chat-line")!;
    const l = linesOf(active).find((x) => String(x.id) === li.dataset.line);
    if (l) lineMenu(li, l);
  });
  list.addEventListener("click", (e) => {
    const pick = (e.target as HTMLElement).closest<HTMLElement>(
      "[data-chat-friend]",
    );
    if (pick)
      talkTo({ id: pick.dataset.chatFriend!, name: pick.dataset.name ?? "" });
  });
  drawer
    .querySelector(".chat-back")!
    .addEventListener("click", () => talkTo(null));
  tabs.addEventListener("click", (e) => {
    const tab = (e.target as HTMLElement).closest<HTMLElement>(
      "[data-chat-tab]",
    );
    if (!tab) return;
    if (tab.dataset.chatTab === "system") selectMail();
    else select(tab.dataset.chatTab as ChatChannel);
  });
  // System mail: a row's head opens its message; CLAIM takes its gift.
  mailList.addEventListener("click", async (e) => {
    const target = e.target as HTMLElement;
    const head = target.closest<HTMLElement>("[data-mail-open]");
    if (head) {
      const id = Number(head.dataset.mailOpen);
      mailOpenId = mailOpenId === id ? null : id;
      // Opened: read, on the server (its count and mark go).
      if (mailOpenId !== null) hooks.mailbox?.markRead([id]);
      renderMail();
      return;
    }
    const claim = target.closest<HTMLButtonElement>("[data-mail-claim]");
    if (!claim || claim.disabled || !hooks.mailbox) return;
    claim.disabled = true;
    const id = Number(claim.dataset.mailClaim);
    const mail = hooks.mailbox.mail()?.find((m) => m.id === id);
    try {
      const given = await hooks.mailbox.claim(id);
      if (mail) hooks.claimed?.(given, mail);
    } catch (error) {
      claim.disabled = false;
      say(error instanceof Error ? error.message : t("chat.mail.claimFailed"));
      // It may have expired or been taken on another device: ask again.
      void hooks.mailbox.load().catch(() => {});
    }
  });
  hooks.mailbox?.onChange(() => {
    renderTabs();
    if (mailActive) renderMail();
    renderBadge();
  });
  /** Send a preset line or a sticker where the drawer is. */
  async function sendQuick(said: QuickSaid) {
    if (!active) return;
    const to = active === "friend" ? friendTo : null;
    if (active === "friend" && !to) return;
    const reply = await hooks.send(active, said, to?.id);
    if (!reply.ok) say(refusalLine(reply.error ?? t("chat.sendFailed")));
    else offlineNote(to, reply.kept);
  }
  quick.addEventListener("click", (e) => {
    const chip = (e.target as HTMLElement).closest<HTMLElement>(
      "[data-chat-quick]",
    );
    if (chip) void sendQuick({ quick: chip.dataset.chatQuick as ChatQuick });
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!active || input.disabled) return;
    const checked = filterChat(input.value);
    if (!checked.ok) return say(refusalLine(checked.error));
    const to = active === "friend" ? friendTo : null;
    if (active === "friend" && !to) return;
    const reply = await hooks.send(active, { text: input.value }, to?.id);
    if (!reply.ok) return say(refusalLine(reply.error ?? t("chat.sendFailed")));
    input.value = "";
    offlineNote(to, reply.kept);
  });
  /** A line to an offline friend that wasn't kept: they won't see it. */
  function offlineNote(to: { id: string } | null, kept?: boolean) {
    if (!to || kept !== false) return;
    const f = friends?.find((x) => x.id === to.id);
    if (f && !f.online) say(t("chat.friend.away", { name: f.name }));
  }
  // Typing in the box doesn't steer the fighter or open other shortcuts.
  input.addEventListener("keydown", (e) => {
    e.stopPropagation();
    if (e.key === "Escape") setOpen(false);
  });
  // A press outside the drawer and its button closes it.
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (drawer.hidden) return;
      const t = e.target as Node;
      if (!drawer.contains(t) && !button.contains(t)) setOpen(false);
    },
    true,
  );
  document.addEventListener("keydown", (e) => {
    if (button.hidden) return;
    if (e.key === "Escape" && !drawer.hidden) return setOpen(false);
    // Enter opens the chat (desktop) unless something else has the keys:
    // a box being typed in, or a focused control Enter presses (a button,
    // a link, the Lobby's fighter), which keeps its own Enter.
    const busy = (e.target as HTMLElement | null)?.closest?.(
      "input, textarea, select, [contenteditable], dialog, button, a[href], summary, [role=button], [role=tab], [role=menuitem]",
    );
    if (e.key === "Enter" && drawer.hidden && !busy) {
      setOpen(true);
      if (!input.disabled) input.focus();
      e.preventDefault();
    }
  });

  return {
    sync(next, channels) {
      place = next;
      const was = open.join();
      open = CHANNELS.filter((c) => channels[c]);
      // A channel that closed forgets its lines (a party ended, a room left;
      // Friends: you signed out).
      for (const c of CHANNELS)
        if (!channels[c]) {
          lines[c] = [];
          unseen[c] = 0;
          loaded.delete(c);
        }
      if (!channels.friend) {
        friendLines.clear();
        friendUnseen.clear();
        for (const k of [...loaded])
          if (k.startsWith("friend:")) loaded.delete(k);
        friends = null;
        friendTo = null;
      }
      // A channel that just opened (you joined a room) comes first; Friends
      // never pushes ahead of the others.
      const fresh = open.find(
        (c) => c !== "friend" && !was.split(",").includes(c),
      );
      if (fresh && was) active = fresh;
      if (mailActive && !hasMail()) mailActive = false;
      setHudHidden(button, place === "none" || !hooks.me());
      if (button.dataset.place !== place) button.dataset.place = place;
      if (button.hidden) setOpen(false);
      if (open.join() !== was && !drawer.hidden) {
        const next =
          active && open.includes(active) ? active : (open[0] ?? null);
        // The System tab stays open; it goes back to this channel later.
        if (mailActive) {
          active = next;
          renderTabs();
        } else select(next);
      }
      renderBadge();
    },
    receive(line) {
      if (!open.includes(line.channel)) return;
      if (muted.has(line.from.id) || mode === "off") return;
      const mine = line.from.id === hooks.me()?.id;
      const friend = line.channel === "friend" ? otherOf(line) : "";
      if (line.channel === "friend" && !friend) return;
      let list0 =
        line.channel === "friend"
          ? friendLines.get(friend)
          : lines[line.channel];
      if (!list0) friendLines.set(friend, (list0 = []));
      if (list0.some((l) => l.id === line.id)) return;
      list0.push(line);
      if (list0.length > CHAT_LIMITS.history) list0.shift();
      if (line.channel === "friend") {
        const here =
          !drawer.hidden && active === "friend" && friendTo?.id === friend;
        if (here) {
          if (!mine) hooks.read(friend);
        } else {
          if (!mine)
            friendUnseen.set(friend, (friendUnseen.get(friend) ?? 0) + 1);
          countFriends();
          if (!drawer.hidden && active === "friend" && !friendTo) renderLines();
          renderTabs();
          renderBadge();
          return;
        }
      }
      if (!drawer.hidden && line.channel === active) {
        const atEnd =
          list.scrollHeight - list.scrollTop - list.clientHeight < 40;
        const rows = list.querySelectorAll<HTMLElement>(".chat-line");
        const prev = rows[rows.length - 1];
        const before = prev ? Number(prev.dataset.at) : null;
        if (needsStamp(line.at, Number.isFinite(before) ? before : null))
          list.append(stampElement(line.at));
        list.append(lineElement(line));
        // Past the history's length, the oldest line goes (with its stamp).
        if (list.querySelectorAll(".chat-line").length > CHAT_LIMITS.history) {
          list.querySelector(".chat-line")?.remove();
          // A stamp left with no line of its own (the next has its own).
          const first = list.firstElementChild;
          if (
            first?.classList.contains("chat-stamp") &&
            first.nextElementSibling?.classList.contains("chat-stamp")
          )
            first.remove();
        }
        empty.hidden = true;
        if (atEnd || mine) list.scrollTop = list.scrollHeight;
      } else if (!mine) unseen[line.channel]++;
      renderTabs();
      renderBadge();
    },
    setUnread(byFriend) {
      friendUnseen.clear();
      for (const [id, n] of Object.entries(byFriend))
        if (n > 0 && id !== friendTo?.id) friendUnseen.set(id, n);
      countFriends();
      renderTabs();
      renderBadge();
    },
    openMail() {
      if (!hasMail() || button.hidden) return;
      mailActive = true;
      setOpen(true);
    },
    openFriend(id, name) {
      if (!open.includes("friend")) return;
      setOpen(true);
      select("friend");
      talkTo({ id, name });
    },
    setFreeText(on) {
      freeText = on;
      renderForm();
    },
    setMode(next) {
      mode = next;
      renderLines();
      renderForm();
      renderPrefs();
    },
    placeButton(x, y) {
      button.style.setProperty("--chat-x", `${Math.round(x)}px`);
      button.style.setProperty("--chat-y", `${Math.round(y)}px`);
    },
    redraw: () => {
      if (drawer.hidden) return;
      renderLines();
      renderForm();
    },
    markNew: () => stickers.markNew(),
    isOpen: () => !drawer.hidden,
    close: () => setOpen(false),
  };
}
