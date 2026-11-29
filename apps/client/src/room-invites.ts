import {
  partyAskSchema,
  roomInviteSchema,
  type PartyAsk,
  type RoomInvite,
} from "../../../packages/shared/src/accounts";
import { iconLabel } from "./menu-icons";
import "./room-invites.css";

const escape = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const modeName = {
  duel: "1v1 duel",
  teams: "2v2 teams",
  ffa: "Free-for-all",
  raid: "Boss raid",
  party: "Party",
};

/** A friend asking to join your party, waiting in the same queue. */
type AskNotice = PartyAsk & { mode: "ask"; code: "" };
/** Your leader's ready check, waiting for your answer. */
type ReadyNotice = {
  mode: "ready";
  code: "";
  fromId: "";
  name: string;
  expiresAt: number;
};
type Notice = RoomInvite | AskNotice | ReadyNotice;

/** Invitations never interrupt a battle or replace an open social/settings screen. */
export class RoomInvites {
  private queue: Notice[] = [];
  private root = document.createElement("aside");
  private expiry?: ReturnType<typeof setTimeout>;
  private joining = false;
  clear() {
    this.queue = [];
    this.render();
  }
  constructor(
    private hooks: {
      accountId: () => string | undefined;
      canJoin: () => boolean;
      /** Declined: the sender's Invite button can be used again. */
      decline?: (invite: RoomInvite) => void;
      join: (code: string, mode: RoomInvite["mode"]) => Promise<boolean>;
      /** Answer a friend's request to join your party; true once done. */
      answerAsk?: (ask: PartyAsk, accept: boolean) => Promise<boolean>;
      /** Answer your leader's ready check; true once sent. */
      answerReady?: (ready: boolean) => Promise<boolean>;
    },
  ) {
    this.root.className = "room-invite-notice";
    this.root.setAttribute("role", "region");
    this.root.setAttribute("aria-label", "Room invitation");
    this.root.hidden = true;
    if ("showPopover" in this.root) this.root.popover = "manual";
    const dialog = document.querySelector<HTMLDialogElement>("#dialog")!;
    new MutationObserver(() => this.mount()).observe(dialog, {
      attributes: true,
      attributeFilter: ["open"],
      childList: true,
    });
  }
  receive(data: unknown) {
    const parsed = roomInviteSchema.safeParse(data),
      now = Date.now();
    if (
      !parsed.success ||
      !this.hooks.accountId() ||
      parsed.data.fromId === this.hooks.accountId() ||
      parsed.data.expiresAt <= now ||
      parsed.data.expiresAt > now + 120000
    )
      return;
    this.add(parsed.data);
  }
  /** A friend asks to join your party (party-ask). */
  receiveAsk(data: unknown) {
    const parsed = partyAskSchema.safeParse(data),
      now = Date.now();
    if (
      !parsed.success ||
      !this.hooks.accountId() ||
      parsed.data.fromId === this.hooks.accountId() ||
      parsed.data.expiresAt <= now ||
      parsed.data.expiresAt > now + 120000
    )
      return;
    this.add({ ...parsed.data, mode: "ask", code: "" });
  }
  /**
   * Your leader's ready check: it goes first in the queue (it is over in
   * seconds) and replaces an earlier one.
   */
  receiveReady(check: { name: string; expiresAt: number }) {
    const open = this.queue.find((n) => n.mode === "ready");
    if (open && open.expiresAt === check.expiresAt) return;
    this.queue = [
      { mode: "ready", code: "", fromId: "", ...check },
      ...this.queue.filter((n) => n.mode !== "ready"),
    ];
    this.render();
  }
  /** The ready check ended, or you answered it. */
  withdrawReady() {
    if (!this.queue.some((n) => n.mode === "ready")) return;
    this.queue = this.queue.filter((n) => n.mode !== "ready");
    if (!this.joining) this.render();
  }
  /** An invitation nobody can take any more (its party filled or ended). */
  withdraw(code: string) {
    const before = this.queue.length;
    this.queue = this.queue.filter(
      (item) =>
        item.mode === "ask" || item.mode === "ready" || item.code !== code,
    );
    // The notice on screen stays put while its Join is on its way.
    if (this.queue.length !== before && !this.joining) this.render();
  }
  private add(notice: Notice) {
    const now = Date.now();
    this.queue = this.queue.filter(
      (item) => item.expiresAt > now && item.fromId !== notice.fromId,
    );
    this.queue.push(notice);
    this.queue = this.queue.slice(0, 4);
    this.render();
  }
  private mount() {
    if (this.root.hidden) return;
    const dialog = document.querySelector<HTMLDialogElement>("#dialog")!;
    const parent = dialog.open ? dialog : document.body;
    if (this.root.parentElement !== parent) parent.append(this.root);
    if (this.root.showPopover && !this.root.matches(":popover-open"))
      this.root.showPopover();
  }
  private render() {
    clearTimeout(this.expiry);
    this.queue = this.queue.filter((invite) => invite.expiresAt > Date.now());
    const invite = this.queue[0];
    if (!invite) {
      if (this.root.hidePopover && this.root.matches(":popover-open"))
        this.root.hidePopover();
      this.root.hidden = true;
      return;
    }
    this.root.hidden = false;
    if (invite.mode === "ask") return this.renderAsk(invite);
    if (invite.mode === "ready") return this.renderReady(invite);
    const party = invite.mode === "party",
      joinLabel = party ? "Join party" : "Join room";
    this.root.innerHTML = `<div class="room-invite-heading">${iconLabel("friends", party ? "Party invitation" : "Room invitation")}${this.queue.length > 1 ? `<small>${this.queue.length} waiting</small>` : ""}</div><p><b>${escape(invite.name)}</b> ${party ? (invite.leader ? `invited you to <b>${escape(invite.leader)}</b>'s party` : "invited you to their party") : "invited you to play"}</p><span class="room-invite-mode">${party ? "Stand together in the Lobby, then play" : `${modeName[invite.mode]} · ${invite.code}`}</span><div class="room-invite-actions"><button type="button" class="quiet" data-invite-decline>${iconLabel("cancel", "Decline")}</button><button type="button" class="primary btn-primary" data-invite-join>${iconLabel("enter", joinLabel)}</button></div><small class="room-invite-status" role="status" aria-live="polite"></small>`;
    this.root.querySelector<HTMLButtonElement>(
      "[data-invite-decline]",
    )!.onclick = () => {
      if (this.joining) return;
      this.queue.shift();
      this.hooks.decline?.(invite);
      this.render();
    };
    this.root.querySelector<HTMLButtonElement>("[data-invite-join]")!.onclick =
      async () => {
        if (this.joining) return;
        const status = this.root.querySelector<HTMLElement>(
          ".room-invite-status",
        )!;
        if (!this.hooks.canJoin()) {
          status.textContent = "Leave your current room before joining.";
          return;
        }
        if (invite.expiresAt <= Date.now()) return this.render();
        this.joining = true;
        const button =
          this.root.querySelector<HTMLButtonElement>("[data-invite-join]")!;
        const decline = this.root.querySelector<HTMLButtonElement>(
          "[data-invite-decline]",
        )!;
        decline.disabled = true;
        button.disabled = true;
        button.textContent = "Joining…";
        try {
          if (await this.hooks.join(invite.code, invite.mode)) {
            this.queue = [];
            this.render();
          } else
            status.textContent = party
              ? "That party is full or no longer open."
              : "Room unavailable. It may be full or already started.";
        } catch {
          status.textContent =
            "Couldn't join. Check your connection and try again.";
        } finally {
          this.joining = false;
          decline.disabled = false;
          button.disabled = false;
          button.innerHTML = iconLabel("enter", joinLabel);
        }
      };
    this.mount();
    this.expiry = setTimeout(
      () => this.render(),
      Math.max(1, invite.expiresAt - Date.now()),
    );
  }
  /** Your leader's ready check: Not ready or Ready, with the seconds left. */
  private renderReady(check: ReadyNotice) {
    const seconds = () =>
      Math.max(0, Math.ceil((check.expiresAt - Date.now()) / 1000));
    this.root.innerHTML = `<div class="room-invite-heading">${iconLabel("check", "Ready check")}<small class="room-invite-clock">${seconds()} s</small></div><p><b>${escape(check.name)}</b> asks if you're ready to play</p><span class="room-invite-mode">Answer before the time runs out</span><div class="room-invite-actions"><button type="button" class="quiet" data-invite-decline>${iconLabel("cancel", "Not ready")}</button><button type="button" class="primary btn-primary" data-invite-join>${iconLabel("check", "Ready")}</button></div><small class="room-invite-status" role="status" aria-live="polite"></small>`;
    const clock = this.root.querySelector<HTMLElement>(".room-invite-clock")!;
    const answer = async (ready: boolean) => {
      if (this.joining) return;
      this.joining = true;
      this.root
        .querySelectorAll<HTMLButtonElement>("button")
        .forEach((b) => (b.disabled = true));
      try {
        await this.hooks.answerReady?.(ready);
      } finally {
        this.joining = false;
        this.queue = this.queue.filter((n) => n !== check);
        this.render();
      }
    };
    this.root.querySelector<HTMLButtonElement>(
      "[data-invite-decline]",
    )!.onclick = () => void answer(false);
    this.root.querySelector<HTMLButtonElement>("[data-invite-join]")!.onclick =
      () => void answer(true);
    this.mount();
    // The seconds count down; at zero the notice goes (time ran out).
    const tick = () => {
      if (this.queue[0] !== check) return;
      if (check.expiresAt <= Date.now()) return this.render();
      clock.textContent = `${seconds()} s`;
      this.expiry = setTimeout(tick, 250);
    };
    this.expiry = setTimeout(tick, 250);
  }
  /** A friend's request to join your party: Decline or Accept. */
  private renderAsk(ask: AskNotice) {
    this.root.innerHTML = `<div class="room-invite-heading">${iconLabel("friends", "Join request")}${this.queue.length > 1 ? `<small>${this.queue.length} waiting</small>` : ""}</div><p><b>${escape(ask.name)}</b> wants to join your party</p><span class="room-invite-mode">They'll stand with you in the Lobby</span><div class="room-invite-actions"><button type="button" class="quiet" data-invite-decline>${iconLabel("cancel", "Decline")}</button><button type="button" class="primary btn-primary" data-invite-join>${iconLabel("check", "Accept")}</button></div><small class="room-invite-status" role="status" aria-live="polite"></small>`;
    const accept =
        this.root.querySelector<HTMLButtonElement>("[data-invite-join]")!,
      decline = this.root.querySelector<HTMLButtonElement>(
        "[data-invite-decline]",
      )!;
    decline.onclick = () => {
      if (this.joining) return;
      this.queue.shift();
      void this.hooks.answerAsk?.(ask, false);
      this.render();
    };
    accept.onclick = async () => {
      if (this.joining) return;
      if (ask.expiresAt <= Date.now()) return this.render();
      this.joining = true;
      accept.disabled = decline.disabled = true;
      accept.textContent = "Accepting…";
      try {
        // Done, or no longer open (a toast says why): either way gone.
        await this.hooks.answerAsk?.(ask, true);
        this.queue = this.queue.filter((item) => item !== ask);
      } finally {
        this.joining = false;
        this.render();
      }
    };
    this.mount();
    this.expiry = setTimeout(
      () => this.render(),
      Math.max(1, ask.expiresAt - Date.now()),
    );
  }
}
