import {
  CHAT_MODES,
  quickKind,
  quickText,
  type ChatLine,
  type ChatMode,
} from "../../../../packages/shared/src/chat";
import type { Socket } from "socket.io-client";
import { type ChatFriend, type ChatHooks } from "../chat/chat-ui";
import { PLAZA_EMOTES } from "../../../../packages/shared/src/plaza";
import { accountsUI, myId, state } from "./app-state";
import { hubScene, plaza, syncHub } from "../lobby/hub";
import {
  pushNews,
  pushState,
  setPushNews,
  turnPushOff,
  turnPushOn,
} from "../chat/push-setup";
import { quickLine } from "../chat/quick-line";
import { stickersOwned } from "../../../../packages/shared/src/stickers";
import { pickedStickers } from "../story/stickers/sticker-picks";
import { request } from "../net/request";
import { t } from "../i18n";
import { teamOf } from "../room/teams";
import { toast } from "./toast";
import { mailbox } from "./mail-wiring";
import { newItems } from "./new-marks-wiring";
import { sayClaimed } from "./mail-claimed";
import type { ChatDeps as Deps } from "../main";

/*
 * The chat's wiring (docs/code-health-plan.md, step D7): what the chat asks
 * the server for (chatHooks, given to mountChat where main.ts makes it),
 * its saved setting, and what a chat line or the server's chat settings do
 * when they arrive (main.ts's socket.on lines call onChatLine and
 * onChatConfig, in their order). Moved out of main.ts as it was.
 */

// main.ts's part, bound once by bindChat, right after both chats are made.
let chat!: Deps["chat"], battleChat!: Deps["battleChat"];
export function bindChat(deps: Deps) {
  ({ chat, battleChat } = deps);
  newItems().onChange(() => chat.markNew());
}

/** The server's key for notifications (null: it sends none). */
let pushKey: string | null = null;
/** The comic stickers the signed-in player owns (docs/story-stickers.md). */
const myStickers = () => stickersOwned(accountsUI?.economy?.owned ?? []);
/** Those they keep at hand, for a battle and the Plaza's wheel. */
export const stickersAtHand = () => pickedStickers(myStickers());

/** What the chat (chat/chat-ui.ts) asks of the server and the account. */
export function chatHooks(socket: Socket): ChatHooks {
  return {
    send: (channel, body, to) =>
      request("chat-send", { channel, ...body, ...(to ? { to } : {}) }),
    history: async (channel, to) => {
      const reply = (await request("chat-history", {
        channel,
        ...(to ? { to } : {}),
      })) as { lines?: ChatLine[] };
      return Array.isArray(reply.lines) ? reply.lines : [];
    },
    friends: async () => {
      const reply = (await request("chat-friends", {}, true)) as {
        ok: boolean;
        friends?: ChatFriend[];
      };
      return reply.ok && Array.isArray(reply.friends) ? reply.friends : null;
    },
    stickers: myStickers,
    newItems: newItems(),
    read: (to) => {
      if (socket.connected) socket.emit("chat-read", { to });
    },
    // Notifications of friends' messages on this device (push-setup.ts). The
    // server's key is fetched when the gear opens, so turning them on asks the
    // browser straight from the tap.
    push: {
      state: async () => {
        const reply = (await request("push-config", {}, true)) as {
          ok: boolean;
          key?: string | null;
        };
        pushKey = reply.ok && typeof reply.key === "string" ? reply.key : null;
        return pushKey ? pushState() : "server-off";
      },
      toggle: (on) =>
        on
          ? pushKey
            ? turnPushOn(pushKey, (event, data) => request(event, data, true))
            : Promise.resolve({
                ok: false,
                error: t("hub.toast.pushOff"),
              })
          : turnPushOff((event, data) => request(event, data, true)),
      news: pushNews,
      setNews: (on) =>
        setPushNews(on, (event, data) => request(event, data, true)),
    },
    me: () =>
      accountsUI?.account
        ? { id: accountsUI.account.id, guest: !!accountsUI.account.guest }
        : null,
    block: async (accountId, name) => {
      try {
        const done = await accountsUI.block(accountId, name);
        if (done) toast(t("hub.toast.blocked", { name }), "ok");
        return done;
      } catch (error) {
        toast(
          error instanceof Error ? error.message : t("hub.toast.blockFailed"),
          "error",
        );
        return false;
      }
    },
    // System mail (mail-wiring.ts): the System tab's store, and what a
    // claim gave, as a toast.
    mailbox: mailbox(),
    claimed: sayClaimed,
    report: (channel, id, to) =>
      request("chat-report", { channel, id, ...(to ? { to } : {}) }),
    // The chat's gear: on, quick chat only, off (kept on this device).
    setMode: (mode) => {
      try {
        localStorage.setItem(CHAT_MODE_KEY, mode);
      } catch {
        /* No storage: for this visit. */
      }
      void request("chat-mode", { mode });
      chat.setMode(mode);
      syncHub();
    },
  };
}
/** The chat setting: free, quick chat only, or off (kept on this device). */
const CHAT_MODE_KEY = "ea-chat-mode";
export function chatMode(): ChatMode {
  try {
    const saved = localStorage.getItem(CHAT_MODE_KEY) as ChatMode | null;
    return saved && CHAT_MODES.includes(saved) ? saved : "free";
  } catch {
    return "free";
  }
}
/** A chat line arrives: the chat, a battle's bubble and feed, the Plaza. */
export function onChatLine(line: ChatLine) {
  chat.receive(line);
  // In a battle: a bubble over the speaker, and the feed under the button.
  // A watcher's line has no fighter: it goes in the feed only.
  if (line.channel === "room" && (line.fighter || line.watcher) && state) {
    const speaker = state.players.find((p) => p.id === line.fighter);
    const me = state.players.find((p) => p.id === myId);
    const plate = line.fighter
      ? document.querySelector<HTMLElement>(
          `.battle-nameplate[data-fighter="${CSS.escape(line.fighter)}"]`,
        )
      : null;
    const mine = line.from.id === accountsUI?.account?.id;
    battleChat.receive(
      line.quick ? quickLine(line.quick) : (line.text ?? ""),
      line.from.name,
      plate,
      mine ||
        (!line.watcher &&
          (!!state.raid ||
            (!!speaker &&
              (me
                ? teamOf(speaker) === teamOf(me)
                : // Watching (no side): the name takes its side's colour,
                  // Blue as a teammate's, Red as a rival's, like the score
                  // badge (the server sends a watcher players' emotes only).
                  teamOf(speaker) === 0)))),
      !!line.quick && quickKind(line.quick) === "emote",
      !!line.watcher && !mine,
      line.sticker,
    );
  }
  // Nearby lines pop over the speaker's head. On the Plaza the server
  // pops other players' Plaza emotes through the Plaza's state, which
  // leaves out your own fighter: yours pops from your line here, so an
  // emote sent from the chat's quick chips shows over you too (the Emote
  // button's already has: the scene doesn't show it twice).
  if (line.channel !== "place") return;
  // The emote check reads the preset's own text; the bubble, its words in
  // the player's language (quick-line.ts).
  const said = line.quick ? quickText(line.quick) : (line.text ?? "");
  const text = line.quick ? quickLine(line.quick) : said;
  if (hubScene === "plaza") {
    const mine = line.from.id === accountsUI?.account?.id;
    if (
      mine ||
      line.sticker ||
      !(line.quick && (PLAZA_EMOTES as readonly string[]).includes(said))
    )
      plaza?.say(line.from.id, text, line.sticker);
  }
}
/** The server's chat settings, on every connection. */
export function onChatConfig(data: { freeText?: unknown } | null) {
  chat.setFreeText(data?.freeText === true);
  // Friends' messages that came while you were away (a dot on the chat).
  const me = accountsUI?.account;
  if (me && !me.guest)
    void request("chat-unread", {}, true).then((reply) => {
      const unread = (reply as { unread?: unknown }).unread;
      if (reply.ok && unread && typeof unread === "object")
        chat.setUnread(unread as Record<string, number>);
    });
}
