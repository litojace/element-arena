import type { Socket } from "socket.io-client";
import type { Reply } from "../../../../packages/shared/src/index";
import { HONOR_REWARDS } from "../../../../packages/shared/src/accounts";
import type { AccountUI } from "../accounts";
import type { AnnouncementBanner } from "../announcements";
import {
  myId,
  nextLockAttempt,
  quickSearchStopped,
  replacedAccount,
  setConnected,
  setInputSessionReady,
  setLocal,
  setMyId,
  setOwedSteps,
  setPending,
  setQuickSearchStopped,
  setReplacedAccount,
  setSavingRoomPick,
  setScreen,
  setState,
  setWatching,
  state,
  watching,
} from "../app/app-state";
import { dropMessage, type ConnectionWatch } from "../connection-loss";
import { t } from "../i18n";
import { pendingInvite } from "../invite";
import type { LobbySelection } from "../lobby-selection";
import type { InterpolationBuffer } from "../networking/interpolation";
import type {
  ImpactPrediction,
  LocalTimeline,
  ShotTimeline,
} from "../networking/timeline-lead";
import type { setupPWA } from "../pwa";
import type { RoomInvites } from "../room-invites";
import { backToYourFighter } from "../room/your-fighter";
import type { TouchControls } from "../touch-controls";
import { refreshMail } from "../app/mail-wiring";
import { dropKeptReady } from "../battle/kept-ready";

/*
 * The connection itself and what the server says to every open game: the
 * socket's connect, disconnect and refusals, a session taken over by
 * another device, a login that expired or was revoked, an update that moves
 * players to a new server, announcements, and honors. Moved out of main.ts
 * as it was (docs/code-health-plan.md, step C2). What it needs from main.ts
 * comes in the context; the account panel, made after this is registered,
 * is read through a getter, as main.ts read its variable. The party, invite
 * and chat events stay in main.ts for the party step (C7).
 */

type ToastKind = "ok" | "warn" | "error";

export interface SessionEventsContext {
  accountsUI: () => AccountUI;
  announcements: AnnouncementBanner;
  connectionWatch: ConnectionWatch;
  identity: (reply: Reply) => void;
  impacts: ImpactPrediction;
  lobbySelection: LobbySelection;
  pwa: ReturnType<typeof setupPWA>;
  remoteFrames: InterpolationBuffer;
  renderMenu: () => void;
  request: (event: string, data?: unknown, quiet?: boolean) => Promise<Reply>;
  roomInvites: RoomInvites;
  setConnection: (text?: string, online?: boolean) => void;
  shotTimeline: ShotTimeline;
  stopControls: () => void;
  stopWatching: (notice?: string) => Promise<void>;
  syncHub: () => void;
  timeline: LocalTimeline;
  toast: (message: string, kind?: ToastKind) => void;
  touch: TouchControls;
}

export function registerSessionEvents(
  socket: Socket,
  {
    accountsUI,
    announcements,
    connectionWatch,
    identity,
    impacts,
    lobbySelection,
    pwa,
    remoteFrames,
    renderMenu,
    request,
    roomInvites,
    setConnection,
    shotTimeline,
    stopControls,
    stopWatching,
    syncHub,
    timeline,
    toast,
    touch,
  }: SessionEventsContext,
) {
  socket.on("connect", () => {
    if (replacedAccount) {
      socket.disconnect();
      return;
    }
    setConnected(true);
    setInputSessionReady(false);
    // A fresh connection lands on the server that takes new ones now; if a
    // deploy is replacing that one too, it says so again (server-update).
    moveToNewServer = updateSaid.moving = updateSaid.draining = false;
    clearTimeout(restartReminder);
    if (quickSearchStopped) {
      setQuickSearchStopped(false);
      toast(t("hub.quick.stopped"));
    }
    // Tell the server what this browser saw when it last dropped (once).
    const dropReport = connectionWatch.reconnected();
    if (dropReport) socket.emit("connection-report", dropReport);
    // Reconnected while watching: take the ringside seat again.
    if (watching && !myId)
      void request("watch", { code: watching }).then((reply) => {
        if (!reply.ok)
          void stopWatching(reply.error ?? t("hub.toast.roomClosed"));
      });
    // Invite link opened before the connection was up: try joining now.
    if (pendingInvite() && !myId && !sessionStorage.getItem("arena-token")) {
      setScreen("");
      renderMenu();
    }
    if (!myId && !watching && !state) {
      setScreen("");
      renderMenu();
    }
    syncHub();
    setConnection(t("hub.connection.connected"), true);
    const token = sessionStorage.getItem("arena-token");
    // After a move to a new server (server-update): its own words, not the
    // resume's "Room expired." (the room stayed on the old server).
    const note = resumeNote;
    resumeNote = undefined;
    if (token)
      void request("resume", { token }, note !== undefined).then((reply) => {
        if (reply.ok) identity(reply);
        else {
          if (note) toast(note);
          sessionStorage.removeItem("arena-token");
          backToYourFighter(lobbySelection);
          setState(undefined);
          setMyId("");
          setScreen("");
          renderMenu();
        }
      });
  });
  socket.on("disconnect", (reason: string) => {
    const drop = connectionWatch.dropped({
      reason,
      transport: socket.io.engine?.transport?.name ?? "unknown",
      hiddenNow: document.hidden,
      offlineNow: !navigator.onLine,
      // Only drops from inside a room are worth reporting to the server.
      report: reason !== "io client disconnect" && !replacedAccount && !!myId,
    });
    lobbySelection.reset();
    setConnected(false);
    setInputSessionReady(false);
    dropKeptReady();
    setLocal(undefined);
    stopControls();
    if (!myId && !watching && !state) {
      setScreen("");
      renderMenu();
    }
    setConnection(
      replacedAccount
        ? t("hub.connection.paused")
        : t("hub.connection.reconnecting"),
    );
    setPending([]);
    setOwedSteps(0);
    const message = dropMessage(drop);
    if (message && !replacedAccount) toast(message);
  });
  socket.on("session-replaced", () => {
    sessionStorage.setItem(
      "arena-session-replaced",
      setReplacedAccount(
        accountsUI().session?.user.id ?? accountsUI().account?.id ?? "paused",
      ),
    );
    // Stop inputs, stale snapshots, room reservations and automatic rejoining.
    socket.disconnect();
    sessionStorage.removeItem("arena-token");
    roomInvites.clear();
    backToYourFighter(lobbySelection);
    setSavingRoomPick("");
    nextLockAttempt();
    setState(undefined);
    setMyId(setWatching(""));
    setLocal(undefined);
    setPending([]);
    setOwedSteps(0);
    remoteFrames.clear();
    timeline.clear();
    shotTimeline.clear();
    impacts.clear();
    touch.reset();
    document
      .querySelectorAll<HTMLDialogElement>("dialog[open]")
      .forEach((panel) => panel.close());
    setScreen("");
    renderMenu();
  });
  socket.on(
    "connect_error",
    (error: Error & { data?: { code?: string; status?: number } }) => {
      if (replacedAccount) return;
      setConnection();
      if (error.data?.code === "ACCOUNT_ERROR") {
        // An expired login: get a fresh token (onToken connects with it). Only
        // a second refusal soon after says something is really wrong.
        if (error.data.status === 401 && renewLogin()) return;
        toast(error.message);
        setConnection(
          error.data.status === 401
            ? t("hub.connection.login")
            : t("hub.connection.unavailable"),
        );
      } else {
        // Socket.IO retries temporary transport failures. During sign-in these
        // are not evidence that the account login failed.
        setConnection(t("hub.connection.reconnecting"));
      }
    },
  );
  // What changed, from a 2.0 server: this device's own changes it knows
  // already (wearing/account-news.ts).
  socket.on("account-changed", (what: unknown) =>
    accountsUI().news.heard(what),
  );
  // Announcements from the admins (announcements.ts): at once to every open game.
  socket.on("announcement", (data: unknown) => announcements.receive(data));
  socket.on("announcement-ended", (data: unknown) => announcements.end(data));
  // System mail (mail-wiring.ts): the team sent or ended one.
  socket.on("mail", () => refreshMail(true));
  // A deploy is replacing the server (docs/server-updates.md). A newer server
  // already takes new connections: this one moves there as soon as it is out
  // of a room (a match, its results, a watched one), so every new match starts
  // on the new server. A match in progress plays on here, and once Render asks
  // this server to stop, the player reads how long it still has.
  let moveToNewServer = false;
  /** What was already said about this update (each said once). */
  const updateSaid = { moving: false, draining: false };
  let restartReminder: ReturnType<typeof setTimeout> | undefined;
  /** Said instead of a failed resume's own error after a move (connect). */
  let resumeNote: string | undefined;
  /** In a room: a match, its results, or watching one. */
  const inRoom = () => !!state || !!watching;
  function moveToNewServerNow() {
    moveToNewServer = false;
    clearTimeout(restartReminder);
    if (!socket.connected) return;
    // A room lobby can't start here any more (the server refuses Ready); on
    // the new server it no longer exists.
    if (state?.phase === "lobby") resumeNote = t("misc.moved.room");
    socket.disconnect().connect();
  }
  // Out of the match (back in the Lobby, or in the room's lobby, where nothing
  // can start on this server any more): move now. Results stay up until left.
  setInterval(() => {
    if (
      moveToNewServer &&
      socket.connected &&
      (!inRoom() || state?.phase === "lobby")
    )
      moveToNewServerNow();
  }, 2000);
  socket.on("server-update", (data: unknown) => {
    pwa.serverUpdating();
    const notice = (data ?? {}) as {
      reconnect?: boolean;
      draining?: boolean;
      left?: number;
      closing?: boolean;
    };
    if (notice.closing) {
      // The time ran out with this match still going: the connection drops
      // next, and the room isn't on the new server.
      toast(t("hub.update.restarted"));
      resumeNote = ""; // said already: the failed resume adds nothing
      return;
    }
    if (notice.reconnect || notice.draining) moveToNewServer = true;
    if (!inRoom() || state?.phase === "lobby") return moveToNewServerNow();
    if (notice.draining && !updateSaid.draining) {
      updateSaid.draining = updateSaid.moving = true;
      const left = Math.max(0, notice.left ?? 0);
      toast(
        t("hub.update.soon", {
          minutes: Math.max(1, Math.round(left / 60000)),
        }),
        "warn",
      );
      clearTimeout(restartReminder);
      if (left > 75_000)
        restartReminder = setTimeout(() => {
          if (state && state.phase !== "finished")
            toast(t("hub.update.minute"), "warn");
        }, left - 60_000);
    } else if (!updateSaid.moving) {
      updateSaid.moving = true;
      toast(t("hub.update.ready"));
    }
  });
  // Coins, missions or Awakening changed after a match or raid.
  socket.on("economy-changed", () => void accountsUI().loadEconomy());
  // Someone said GG after your match (migration 20261202130000).
  socket.on("honored", (m: { from?: unknown; count?: unknown }) => {
    const from =
      typeof m?.from === "string"
        ? m.from.slice(0, 40)
        : t("hub.honor.someone");
    const n = typeof m?.count === "number" ? m.count : 0;
    const next = HONOR_REWARDS.find((r) => r.at > n);
    toast(
      next
        ? t("hub.honor.next", {
            from,
            n,
            left: next.at - n,
            coins: next.coins,
          })
        : t("hub.honor", { from, n }),
      "ok",
    );
    if (HONOR_REWARDS.some((r) => r.at === n)) void accountsUI().loadEconomy();
  });
  socket.on("watch-ended", ({ reason }: { reason?: string }) => {
    if (watching) void stopWatching(reason ?? t("hub.toast.roomClosed"));
  });
  socket.on("token-expired", () => {
    // The server's copy of our login expired: send the current one, refreshing
    // it first if the browser's copy has also run out.
    const token = accountsUI().session?.access_token;
    const expires = accountsUI().session?.expires_at ?? 0;
    if (token && expires * 1000 > Date.now() + 30_000)
      socket.emit("token", { token });
    else void accountsUI().client?.auth.refreshSession();
  });
  /**
   * Ask Supabase for a fresh token after the server refused an expired one;
   * its refresh reaches onToken, which reconnects. At most once in 30 s, so a
   * login that can't be renewed is reported instead of retried forever.
   */
  let loginRenewedAt = 0;
  function renewLogin() {
    const auth = accountsUI().client?.auth;
    if (!auth || !accountsUI().session || Date.now() - loginRenewedAt < 30_000)
      return false;
    loginRenewedAt = Date.now();
    void auth.refreshSession().catch(() => {
      /* Signed out: the gate asks for a login. */
    });
    return true;
  }
  socket.on("access-revoked", ({ error }: { error: string }) => {
    sessionStorage.removeItem("arena-token");
    backToYourFighter(lobbySelection);
    setSavingRoomPick("");
    nextLockAttempt();
    setState(undefined);
    setMyId("");
    setLocal(undefined);
    setPending([]);
    setOwedSteps(0);
    setScreen("");
    renderMenu();
    toast(error);
    // Reconnects too (onSession); a refused expired token is then renewed.
    void accountsUI().refresh();
  });
}
