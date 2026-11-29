import type { PartyState } from "../../../packages/shared/src/accounts";
import { avatarImage } from "./portraits";
import { actions, avatar, button, esc, segmented, tag } from "./ui/components";

/**
 * The Party sheet (Lobby: a tap on the party bar). Who is in the party and
 * whether each is ready, who can join (the leader picks, as Fortnite's party
 * privacy) and the ready check (League of Legends, Valorant): the leader
 * asks, each member answers on their own screen, and the ticks show here
 * and on the Lobby's seats.
 */
export type PartyPrivacy = "open" | "ask" | "closed";
type Party = NonNullable<PartyState>;

export const PRIVACY: { id: PartyPrivacy; label: string; hint: string }[] = [
  {
    id: "open",
    label: "Open",
    hint: "Friends join straight from their Friends list.",
  },
  {
    id: "ask",
    label: "Ask first",
    hint: "Friends ask to join; anyone in the party can accept.",
  },
  {
    id: "closed",
    label: "Invite only",
    hint: "Only friends you invite can join.",
  },
];

/** A member's answer to the ready check: true, false, or waiting (null). */
export function readyOf(party: Party, id: string): boolean | null | undefined {
  const check = party.check;
  if (!check) return undefined;
  if (id in check.answers) return check.answers[id];
  return check.done ? false : null;
}
/** What a member's row says under their name. */
function memberStatus(party: Party, id: string, away?: boolean) {
  const ready = readyOf(party, id);
  const lead = id === party.leader ? "Leader" : "";
  const state = away
    ? "Reconnecting"
    : ready === true
      ? "Ready"
      : ready === false
        ? "Not ready"
        : ready === null
          ? "Waiting…"
          : "";
  return [lead, state].filter(Boolean).join(" · ") || "Member";
}
function readyTag(ready: boolean | null | undefined) {
  if (ready === true) return tag("✓ Ready", "ok");
  if (ready === false) return tag("✗ Not ready", "sale");
  if (ready === null) return tag("…");
  return "";
}
/** The sheet's markup for `me`; members see the setting but can't change it. */
export function partySheetMarkup(party: Party, me: string) {
  const leading = party.leader === me;
  const privacy = party.privacy ?? "ask";
  const checking = !!party.check && !party.check.done;
  const rows = party.members
    .map((m) => {
      const ready = readyOf(party, m.id);
      return `<li class="ui-row${m.away ? " is-away" : ""}" data-party-member="${esc(m.id)}">${avatar(avatarImage(m.avatar ?? null), { size: 34 })}<span class="ui-row-main"><b title="${esc(m.name)}">${m.id === party.leader ? '<i class="party-crown" aria-hidden="true">♛</i>' : ""}${esc(m.id === me ? `${m.name} (you)` : m.name)}</b><small>${esc(memberStatus(party, m.id, m.away))}</small></span><span class="ui-row-acts">${readyTag(ready)}</span></li>`;
    })
    .join("");
  const hint = PRIVACY.find((p) => p.id === privacy)!.hint;
  const choices = segmented(
    PRIVACY.map((p) => ({
      id: p.id,
      label: p.label,
      selected: p.id === privacy,
      attrs: leading ? {} : { disabled: true },
    })),
    "Who can join",
    "party-privacy",
  );
  // Leave party stays on the party bar beside this sheet (one control per job).
  const buttons = actions(
    button("Invite", {
      icon: "add-friend",
      disabled: party.members.length >= 4,
      attrs: { "data-party-sheet": "invite" },
    }),
    ...(leading
      ? [
          button(checking ? "Checking…" : "Ready check", {
            kind: "primary",
            icon: "check",
            disabled: checking,
            attrs: { "data-party-sheet": "ready-check" },
          }),
        ]
      : []),
  );
  return `<div class="party-sheet" id="party-sheet" data-dialog-size="s"><h2>Your party · ${party.members.length}/4</h2><ul class="party-invite-list party-members">${rows}</ul><h3 class="party-sheet-label">Who can join</h3>${choices}<p class="muted party-privacy-hint">${esc(leading ? hint : `${hint} The leader chooses.`)}</p>${buttons}</div>`;
}
