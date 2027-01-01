import type { PartyState } from "../../../packages/shared/src/accounts";
import { hostCrown } from "./host-crown";
import { avatarImage } from "./portraits";
import { actions, avatar, button, esc, segmented, tag } from "./ui/components";
import { t } from "./i18n";

/**
 * The Party sheet (Lobby: a tap on the party bar). Who is in the party and
 * whether each is ready, who can join (the leader picks, as Fortnite's party
 * privacy) and the ready check (League of Legends, Valorant): the leader
 * asks, each member answers on their own screen, and the ticks show here
 * and on the Lobby's seats.
 */
export type PartyPrivacy = "open" | "ask" | "closed";
type Party = NonNullable<PartyState>;

export const PRIVACY: readonly PartyPrivacy[] = ["open", "ask", "closed"];

/** A listed party's plan, in the words PLAY's tiles use. */
const planWord = (plan: NonNullable<Party["listing"]>["plan"]) =>
  t(`hub.modes.${plan}`);

/** A member's answer to the ready check: true, false, or waiting (null). */
export function readyOf(party: Party, id: string): boolean | null | undefined {
  const check = party.check;
  if (!check) return undefined;
  if (id in check.answers) return check.answers[id];
  return check.done ? false : null;
}
/** What a member's row says under their name. */
function memberStatus(
  party: Party,
  { id, away, plaza }: Party["members"][number],
) {
  const ready = readyOf(party, id);
  const lead = id === party.leader ? t("lobby.party.leader") : "";
  const state = away
    ? t("lobby.party.reconnecting")
    : ready === true
      ? t("lobby.party.ready")
      : ready === false
        ? t("lobby.party.notReady")
        : ready === null
          ? t("lobby.party.waiting")
          : plaza
            ? t("lobby.party.atPlaza")
            : "";
  return [lead, state].filter(Boolean).join(" · ") || t("lobby.party.member");
}
function readyTag(ready: boolean | null | undefined) {
  if (ready === true) return tag(t("lobby.party.tagReady"), "ok");
  if (ready === false) return tag(t("lobby.party.tagNotReady"), "sale");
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
      return `<li class="ui-row${m.away ? " is-away" : ""}" data-party-member="${esc(m.id)}">${avatar(avatarImage(m.avatar ?? null), { size: 34 })}<span class="ui-row-main"><b title="${esc(m.name)}">${m.id === party.leader ? hostCrown({ cls: "party-crown" }) : ""}${esc(m.id === me ? t("lobby.party.you", { name: m.name }) : m.name)}</b><small>${esc(memberStatus(party, m))}</small></span><span class="ui-row-acts">${readyTag(ready)}</span></li>`;
    })
    .join("");
  const hint = t(`lobby.party.${privacy}.hint`);
  const choices = segmented(
    PRIVACY.map((p) => ({
      id: p,
      label: t(`lobby.party.${p}`),
      selected: p === privacy,
      attrs: leading ? {} : { disabled: true },
    })),
    t("lobby.party.who"),
    "party-privacy",
  );
  // Open to everyone (docs/rooms.md): what it is listed with; the leader's
  // Hide from Rooms is with the buttons (a party of one then ends).
  const plan = party.listing?.plan;
  const listed = plan
    ? `<p class="party-listed">${esc(t("lobby.party.listed", { plan: planWord(plan) }))}</p>`
    : "";
  // Leave party stays on the party bar beside this sheet (one control per job).
  const buttons = actions(
    button(t("hub.seat.invite"), {
      icon: "add-friend",
      disabled: party.members.length >= 4,
      attrs: { "data-party-sheet": "invite" },
    }),
    // One set with Invite (one size): the leader's way out of Rooms.
    ...(leading && plan
      ? [
          button(t("lobby.party.unlist"), {
            icon: "cancel",
            attrs: { "data-party-sheet": "unlist" },
          }),
        ]
      : []),
    ...(leading && party.members.length > 1
      ? [
          button(
            checking ? t("lobby.party.checking") : t("lobby.party.readyCheck"),
            {
              kind: "primary",
              icon: "check",
              disabled: checking,
              attrs: { "data-party-sheet": "ready-check" },
            },
          ),
        ]
      : []),
  );
  return `<div class="party-sheet" id="party-sheet" data-dialog-size="s"><h2>${t("lobby.party.title", { n: party.members.length })}</h2><ul class="party-invite-list party-members">${rows}</ul><h3 class="party-sheet-label">${t("lobby.party.who")}</h3>${choices}<p class="muted party-privacy-hint">${esc(leading ? hint : `${hint} ${t("lobby.party.leaderChooses")}`)}</p>${listed}${buttons}</div>`;
}
