import {
  partyAskSchema,
  roomInviteSchema,
  type PartyAsk,
  type RoomInvite,
} from "../../../packages/shared/src/accounts";
import { iconLabel } from "./menu-icons";
import "./room-invites.css";
import { t, type MessageKey } from "./i18n";

const escape = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const modeName: Record<RoomInvite["mode"], MessageKey> = {
  duel: "hub.mode.duel",
  teams: "hub.mode.teams",
  ffa: "hub.mode.ffa",
  raid: "hub.room.mode.raid",
  party: "hub.party.kicker",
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
    this.root.setAttribute("aria-label", t("misc.invite.room"));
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
      joinLabel = t(party ? "misc.invite.joinParty" : "misc.invite.joinRoom");
    const name = `<b>${escape(invite.name)}</b>`;
    const said = !party
      ? t("misc.invite.play", { name })
      : invite.leader
        ? t("misc.invite.partyOf", {
            name,
            leader: `<b>${escape(invite.leader)}</b>`,
          })
        : t("misc.invite.party", { name });
    this.root.innerHTML = `<div class="room-invite-heading">${iconLabel("friends", t(party ? "misc.invite.partyTitle" : "misc.invite.room"))}${this.waiting()}</div><p>${said}</p><span class="room-invite-mode">${party ? t("misc.invite.partyNote") : `${t(modeName[invite.mode])} · ${invite.code}`}</span><div class="room-invite-actions"><button type="button" class="quiet" data-invite-decline>${iconLabel("cancel", t("players.friends.decline"))}</button><button type="button" class="primary btn-primary" data-invite-join>${iconLabel("enter", joinLabel)}</button></div><small class="room-invite-status" role="status" aria-live="polite"></small>`;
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
          status.textContent = t("misc.invite.leaveFirst");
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
        button.textContent = t("misc.invite.joining");
        try {
          if (await this.hooks.join(invite.code, invite.mode)) {
            this.queue = [];
            this.render();
          } else
            status.textContent = t(
              party ? "misc.invite.partyGone" : "misc.invite.roomGone",
            );
        } catch {
          status.textContent = t("misc.invite.joinFailed");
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
    this.root.innerHTML = `<div class="room-invite-heading">${iconLabel("check", t("misc.invite.readyTitle"))}<small class="room-invite-clock">${t("misc.invite.seconds", { n: seconds() })}</small></div><p>${t("misc.invite.readyAsk", { name: `<b>${escape(check.name)}</b>` })}</p><span class="room-invite-mode">${t("misc.invite.readyNote")}</span><div class="room-invite-actions"><button type="button" class="quiet" data-invite-decline>${iconLabel("cancel", t("misc.invite.notReady"))}</button><button type="button" class="primary btn-primary" data-invite-join>${iconLabel("check", t("misc.invite.ready"))}</button></div><small class="room-invite-status" role="status" aria-live="polite"></small>`;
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
      clock.textContent = t("misc.invite.seconds", { n: seconds() });
      this.expiry = setTimeout(tick, 250);
    };
    this.expiry = setTimeout(tick, 250);
  }
  /** "3 waiting" by the heading, when more than this one wait. */
  private waiting() {
    const n = this.queue.length;
    return n > 1 ? `<small>${t("misc.invite.waiting", { n })}</small>` : "";
  }
  /** A friend's request to join your party: Decline or Accept. */
  private renderAsk(ask: AskNotice) {
    this.root.innerHTML = `<div class="room-invite-heading">${iconLabel("friends", t("misc.invite.askTitle"))}${this.waiting()}</div><p>${t("misc.invite.ask", { name: `<b>${escape(ask.name)}</b>` })}</p><span class="room-invite-mode">${t("misc.invite.askNote")}</span><div class="room-invite-actions"><button type="button" class="quiet" data-invite-decline>${iconLabel("cancel", t("players.friends.decline"))}</button><button type="button" class="primary btn-primary" data-invite-join>${iconLabel("check", t("players.friends.accept"))}</button></div><small class="room-invite-status" role="status" aria-live="polite"></small>`;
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
      accept.textContent = t("misc.invite.accepting");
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
