import { rankChipKey, rankChipMarkup, type RankChip } from "./rank-chip";
import { hostCrown } from "./host-crown";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  JOURNEY_ITEM_BY_ID,
  playerLevel,
  seasonReward,
  seasonRules,
  seasonTheme,
  sparkLeft,
  type Journey,
} from "../../../packages/shared/src/journey";
import { bountyFor, type Economy } from "../../../packages/shared/src/shop";
import type { RaidLoadout } from "../../../packages/shared/src/raid";
import { buttonIcon, iconLabel, menuIcon } from "./menu-icons";
import { fighterStageArt, groundShift, wornSkin } from "./fighter-selection";
import { lowGraphics } from "./graphics-quality";
import { reducedMotion } from "./reduced-motion";
import { wakeGlint, watchGlint } from "./glint";
import type { ShopPreviewHandle } from "./shop-preview";
import { QUIP_MOVE_MS, pickQuip } from "./lobby-quips";
import { elementIcon } from "./element-icons";
import { picksCountdown } from "./shop-ui";
import {
  GOLDEN_HOUR,
  goldenHour,
} from "../../../packages/shared/src/golden-hour";
import "./lobby.css";
import { DUR, EASE_OUT, fadeIn, uiMotion } from "./ui/motion";
import { setInner } from "./ui/patch";
import { avatarImage } from "./portraits";
import { openHubPanelNow } from "./ui/hub-panel";
import { guideCard, type GuideView } from "./getting-started";
import { spireLobbyIcon } from "./spire-art";
import type { SpireLobbyCard } from "./spire-nudge";
import { setPerfSource } from "./perf-hud";
import { setUiElementColour, UI_THEME_EVENT } from "./ui-theme";
import {
  featureLocked,
  lockBadge,
  lockedLabel,
  unlockOf,
  type Feature,
} from "./feature-unlocks";
import { t } from "./i18n";
import { rewardName, seasonLook } from "./cosmetic-names";
import { elementName } from "./ui/components";
import { aimDen, denCamera, placeGusts, showDen, stirDen } from "./lobby-dens";
import {
  lobbyPetSkin,
  mountLobbyPet,
  type LobbyPetHandle,
  type LobbyPetLook,
} from "./pets/lobby-pet";
import type { DenId } from "../../../packages/shared/src/lobby-dens";

/**
 * The Lobby: the one-screen hub after login (hub redesign phase 2). Your
 * fighter stands in the middle, party slots beside it (in a party the
 * leader stands in the middle on everyone's screen, the others beside), PLAY in the bottom
 * right with the mode next to it, the menu rail on the left and a few cards
 * on the right. The walkable world is the Plaza tab; see hub-scene.ts.
 * Plain DOM over a blurred painting of the plaza: no canvas, light on phones.
 */
export type LobbyMode =
  | "quick"
  | "duel"
  | "teams"
  | "ffa"
  | "roulette"
  | "raid"
  | "bot-easy"
  | "bot-normal"
  | "bot-hard"
  | "practice";
/**
 * The bot's three levels, each with its colour (green, amber, red: the
 * usual order, amber rather than gold, which marks what's selected) and
 * 1 to 3 pips, so the level reads without the colour too.
 */
export const AI_LEVELS = [
  { id: "easy", name: t("hub.ai.easy"), hint: t("hub.ai.easy.hint"), pips: 1 },
  {
    id: "normal",
    name: t("hub.ai.normal"),
    hint: t("hub.ai.normal.hint"),
    pips: 2,
  },
  { id: "hard", name: t("hub.ai.hard"), hint: t("hub.ai.hard.hint"), pips: 3 },
] as const;
export type AiLevel = (typeof AI_LEVELS)[number]["id"];
/** A level's name in its colour, with its pips (text: just the name). */
export const aiLevelMark = (id: AiLevel) => {
  const l = AI_LEVELS.find((x) => x.id === id)!;
  return `<span class="ai-level" data-ai-level="${l.id}">${l.name}<i class="ai-pips" aria-hidden="true">${[1, 2, 3].map((n) => `<i${n <= l.pips ? ' class="on"' : ""}></i>`).join("")}</i></span>`;
};
/** A bot mode's hint: its level's word, then how long the match is. */
function botHint(level: AiLevel, introRounds?: number) {
  const rounds = !introRounds
    ? t("hub.mode.bestOf5")
    : introRounds === 1
      ? t("hub.mode.oneRound")
      : t("hub.mode.bestOf", { n: introRounds * 2 - 1 });
  return t("hub.mode.botHint", {
    level: AI_LEVELS.find((l) => l.id === level)!.hint,
    rounds,
  });
}
export const LOBBY_MODES: readonly {
  id: LobbyMode;
  label: string;
  hint: string;
  icon: Parameters<typeof menuIcon>[0];
  /** A bot match's level: the label ends in it, coloured. */
  ai?: AiLevel;
}[] = [
  {
    id: "quick",
    label: t("hub.mode.quick"),
    hint: t("hub.mode.quick.hint"),
    icon: "battle",
  },
  {
    id: "duel",
    label: t("hub.mode.duel"),
    hint: t("hub.mode.room.hint"),
    icon: "battle",
  },
  {
    id: "teams",
    label: t("hub.mode.teams"),
    hint: t("hub.mode.room.hint"),
    icon: "friends",
  },
  {
    id: "ffa",
    label: t("hub.mode.ffa"),
    hint: t("hub.mode.ffa.hint"),
    icon: "target",
  },
  {
    id: "roulette",
    label: t("hub.modes.roulette"),
    hint: t("hub.modes.tag.random"),
    icon: "shuffle",
  },
  {
    id: "raid",
    label: t("hub.mode.raid"),
    hint: t("hub.mode.raid.hint"),
    icon: "bestiary",
  },
  {
    id: "bot-easy",
    label: t("hub.mode.vsAi", { level: t("hub.ai.easy") }),
    hint: botHint("easy"),
    icon: "bot",
    ai: "easy",
  },
  {
    id: "bot-normal",
    label: t("hub.mode.vsAi", { level: t("hub.ai.normal") }),
    hint: botHint("normal"),
    icon: "bot",
    ai: "normal",
  },
  {
    id: "bot-hard",
    label: t("hub.mode.vsAi", { level: t("hub.ai.hard") }),
    hint: botHint("hard"),
    icon: "bot",
    ai: "hard",
  },
  {
    id: "practice",
    label: t("hub.mode.practice"),
    hint: t("hub.mode.practice.hint"),
    icon: "target",
  },
];
const MODE_KEY = "arena-lobby-mode";
/**
 * The longest your fighter waits hidden for its live rig before the still
 * artwork shows (lobby-screen.ts arrive()). Measured 0.3 s back from a
 * battle on a desktop; a slow phone takes longer.
 */
export const ARRIVE_MS = 1200;
/** Your fighter's fade-in once it arrives (lobby-screen.ts reveal()): this
 *  long on a quick device, and never fewer than REVEAL_FRAMES frames. */
export const REVEAL_MS = 360;
export const REVEAL_FRAMES = 8;
/** The mode this device picked last, or null if it never picked one. */
export function chosenLobbyMode(): LobbyMode | null {
  try {
    const value = localStorage.getItem(MODE_KEY);
    if (LOBBY_MODES.some((m) => m.id === value)) return value as LobbyMode;
  } catch {
    /* Optional preference. */
  }
  return null;
}
/**
 * What PLAY starts: the mode picked last; for a new player, a coached match
 * against an Easy bot first, then Quick Match (a real player when one is
 * searching, else a labelled bot). A 1v1 Duel is a private room that waits
 * for a second player: PLAY never leaves anyone waiting alone by default.
 */
export function savedLobbyMode(firstMatchDone = false): LobbyMode {
  return chosenLobbyMode() ?? (firstMatchDone ? "quick" : "bot-easy");
}
/**
 * A party can't play a bot match: when nobody picked a mode, PLAY gives it
 * the room that fits its size instead of an error.
 */
export function partyLobbyMode(mode: LobbyMode, size: number): LobbyMode {
  if (size < 2 || chosenLobbyMode()) return mode;
  if (!mode.startsWith("bot-") && mode !== "practice" && mode !== "quick")
    return mode;
  return size === 2 ? "duel" : size === 3 ? "ffa" : "teams";
}
export function saveLobbyMode(mode: LobbyMode) {
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    /* Optional preference. */
  }
}

/**
 * Whether the mode menu lists a mode for this party (docs/pvp-plan.md,
 * item 5). Rooms nobody can fill are left out: 2v2 needs a party of four,
 * Free-for-all three; Quick Match is for one player. The mode PLAY has now
 * always shows, so nobody loses a choice they made.
 */
export function modeListed(
  mode: LobbyMode,
  partySize: number,
  current: LobbyMode,
): boolean {
  if (mode === current) return true;
  const size = Math.max(1, partySize);
  // Alone, 2v2 and Free-for-all are searches bots fill (docs/pvp-plan.md,
  // "Bots fill in"); a party needs its own full room.
  if (mode === "teams") return size < 2 || size >= 4;
  if (mode === "ffa") return size < 2 || size >= 3;
  if (mode === "quick") return size < 2;
  return true;
}
export type LobbyAction =
  | "fighters"
  | "wardrobe"
  | "shop"
  | "raids"
  | "journey"
  | "missions"
  | "ranks"
  | "friends"
  | "invite"
  | "leave-party"
  | "party"
  | "party-room"
  | "guide"
  | "spire"
  | "more-play";
/**
 * Six, so each is a finger (44 pt) tall on every phone. The Wardrobe is the
 * Shop's other tab (the same screen), and the Journey has its card on the
 * Lobby at every size.
 */
/** The Today cards' entrance, by keyframes name (themes/poster/lobby.css). */
const CARD_ENTRANCE = new Set([
  "poster-card-in",
  "poster-card-pop",
  "poster-card-fill",
]);
const RAIL: [LobbyAction, string, Parameters<typeof menuIcon>[0]][] = [
  ["fighters", t("hub.rail.fighters"), "user"],
  ["shop", t("hub.rail.shop"), "shop"],
  ["raids", t("hub.rail.raids"), "bestiary"],
  ["missions", t("hub.rail.missions"), "missions"],
  ["ranks", t("hub.rail.ranks"), "leaderboard"],
  ["friends", t("hub.rail.friends"), "friends"],
];

/** The rail buttons, cards and modes that open by level (feature-unlocks.ts). */
export const ACTION_FEATURE: Partial<Record<LobbyAction, Feature>> = {
  raids: "raids",
  missions: "missions",
  shop: "shop",
  ranks: "ranks",
};
const MODE_FEATURE: Partial<Record<LobbyMode, Feature>> = { raid: "raids" };
/**
 * A bot mode's hint for a new player's short first matches (INTRO_ROUNDS):
 * "one round", then "best of three", in "best of five"'s place.
 */
export function modeHint(
  m: (typeof LOBBY_MODES)[number],
  introRounds?: number,
  partySize = 0,
) {
  // Alone, 2v2 and Free-for-all search for players and bots fill the rest.
  if (partySize < 2 && m.id === "teams") return t("hub.mode.teams.solo");
  if (partySize < 2 && m.id === "ffa") return t("hub.mode.ffa.solo");
  if (!m.ai || !introRounds) return m.hint;
  return botHint(m.ai, introRounds);
}

/** Another party member, as they stand on your Lobby stage. */
export interface LobbyPartyMember {
  name: string;
  character: CharacterId;
  leader: boolean;
  /** The Shop skin saved on that champion (from their account). */
  skin?: { skin: string; stage: number } | null;
  /** Their equipped raid look: colours, aura, entrance, frame. */
  look?: RaidLoadout;
  /** Your own seat (in someone else's party): a tap changes your fighter. */
  you?: boolean;
  /** Their account id (for Kick). */
  id?: string;
  /** You lead: a tap on their seat offers Lead (Promote) and Kick. */
  kickable?: boolean;
  /** Their connection dropped; the party keeps their place a while. */
  away?: boolean;
  /** Their answer to a ready check: ready, not, or waiting (null). */
  ready?: boolean | null;
  /** The pet they take along: it stands beside them (lobby-pet.ts). */
  pet?: LobbyPetLook | null;
}
export interface LobbyView {
  character: CharacterId;
  /**
   * Your party's leader when it isn't you: they stand in the middle, as on
   * every member's screen, and you stand beside them (a `you` seat).
   */
  host?: LobbyPartyMember;
  /** The other members of your party (up to three), or none. */
  party: LobbyPartyMember[];
  /** Your party's room is open and you're not in it: Rejoin shows. */
  partyRoom?: boolean;
  /** That room's mode, named under Rejoin room in PLAY's place. */
  partyRoomMode?: "duel" | "teams" | "ffa" | "raid";
  /** You lead a party of two or more: "♛ You" under your fighter. */
  leading?: boolean;
  /** Party size including you (0: no party). */
  partySize: number;
  /** The party's members as themselves (avatars), for its bar. */
  partyFaces?: { name: string; avatar: string | null; leader: boolean }[];
  economy?: Economy;
  /** Today's daily gift is there to claim (on top of Missions). */
  giftWaiting?: boolean;
  /** Your equipped raid look (colours, aura...), shown on your fighter. */
  look?: RaidLoadout;
  /** Friend requests waiting for an answer. */
  friendRequests: number;
  /** Getting started, for a new player: in the Journey card's place. */
  guide?: GuideView;
  /** The Spire's card once it is open, and a dot on Raids while it's new (spire-nudge.ts). */
  spire?: SpireLobbyCard | null;
  /**
   * Your level, for the features that open by level (feature-unlocks.ts);
   * undefined while the account loads: nothing shows locked meanwhile.
   */
  level?: number;
  /** A new player's next bot match is this short (INTRO_ROUNDS), if it is. */
  introRounds?: number;
  /** Your rank, beside the element pill (rank-chip.ts); null: none yet. */
  rank?: RankChip | null;
  /** The den behind the party (lobby-dens.ts): the leader's in their party. */
  den?: DenId;
  /**
   * The pet you take along (docs/pets.md, "In the Lobby"): it stands beside
   * your fighter. None in someone else's party (their leader stands there).
   */
  pet?: LobbyPetLook | null;
}
export interface LobbyOptions {
  onAction(action: LobbyAction): void;
  onPlay(mode: LobbyMode): void;
  /** Step to the previous (-1) or next (1) fighter. */
  onStep(direction: -1 | 1): void;
  /** The leader confirmed Kick on a member's seat. */
  onKick?(id: string): void;
  /** The leader handed the lead to a member (Lead on their seat). */
  onPromote?(id: string): void;
  /** A tap on something still locked at your level: say when it opens. */
  onLocked?(feature: Feature): void;
  reduced: boolean;
  /** The coached first bot match is done: PLAY defaults to Quick Match. */
  firstMatchDone?: boolean;
}
export interface LobbyHandle {
  update(view: LobbyView): void;
  /** `park`: keep your fighter's live rig for the next Lobby (off to the
   *  Plaza, where the hub stays up), instead of letting it go. */
  close(options?: { park?: boolean }): void;
}

/**
 * Your fighter's live rig, kept asleep while the Lobby is closed for the
 * Plaza, with the look it shows. The Lobby is built again on the way back;
 * booting the renderer and painting the fighter's parts again took about
 * 0.2 s on a desktop and 1 s at a phone's speed, with the fighter hidden
 * meanwhile (owner, 24 Nov 2026). Adopted, it is on screen in the Lobby's
 * first frame, already moving, and fades in with the Lobby.
 */
let parked: { rig: ShopPreviewHandle; key: string } | undefined;
/** Let the parked rig go (out of the hub: a battle needs the memory). */
export function releaseParkedLobbyRig() {
  parked?.rig();
  parked = undefined;
}

/**
 * Who stands on your stage already greeted (account id, else name). A
 * friend who joins the party arrives with their entrance (owner, 5 Dec:
 * "mỗi lần ai vào party nếu có hiệu ứng xuất hiện thì cũng phải hiện
 * lên"), once: not again on every Lobby update, nor when the Lobby is
 * built again after a match or the Plaza. Someone who leaves and joins
 * again is greeted again.
 */
const greeted = new Set<string>();
const memberKey = (m: LobbyPartyMember) => m.id ?? `name:${m.name}`;
/**
 * The friends a party update brings onto your stage who are owed a
 * greeting: those wearing an entrance or a skin (a skin greets with its
 * own flourish), as the Plaza greets who arrives (plaza-scene.ts,
 * greetArrival). Never your own seat. Forgets who has left.
 */
export function arrivals(
  members: (LobbyPartyMember | undefined)[],
): LobbyPartyMember[] {
  const here = new Set<string>();
  const out: LobbyPartyMember[] = [];
  for (const m of members) {
    if (!m || m.you) continue;
    const k = memberKey(m);
    here.add(k);
    if (greeted.has(k)) continue;
    greeted.add(k);
    if (m.look?.entrance || m.skin?.skin) out.push(m);
  }
  for (const k of greeted) if (!here.has(k)) greeted.delete(k);
  return out;
}
/** How long a greeting plays: the Shop's Entrance preview's 3.5 s. */
export const ARRIVAL_GREET_MS = 3500;

const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const hex = (color: number) => `#${color.toString(16).padStart(6, "0")}`;
/**
 * A field colour of its own for a fighter whose colour is the game's gold:
 * under Poster's fixed chrome PLAY and the XP bar are that gold for
 * everyone, and with Voltkit they sat on a field of the very same gold
 * (owner, 27 Nov 2026). Voltkit's field is a lemon; its art, cards and
 * element chip keep its own colour.
 */
const POSTER_FIELD: Partial<Record<string, string>> = { voltkit: "#f3e53b" };

const lookData = (look: RaidLoadout | undefined) =>
  encodeURIComponent(JSON.stringify(look ?? {}));
/**
 * The one way to invite a friend from the stage (owner, 4 Dec): a single
 * INVITE beside the party's last member, on its own podium. Anyone in the
 * party may use it; it goes once the party is full.
 */
export function inviteMarkup() {
  return `<button type="button" class="lobby-slot" data-lobby-action="invite" aria-label="${t("hub.seat.invite.aria")}"><span aria-hidden="true">+</span><small>${t("hub.seat.invite")}</small></button><span class="lobby-podium is-open" aria-hidden="true"></span>`;
}
/**
 * Where everyone stands, left to right, for a party of `count` (1–4): the
 * middle of the stage holds you or your party's leader ("fighter"), the
 * other members (seats 0–2, in the order view.party lists them) fill right,
 * left, right, and the invite stands at the open end until the party is
 * full. One line, so nobody needs to circle round (owner, 4 Dec: "kiểu 1").
 */
export function lineup(count: number): ("fighter" | "invite" | 0 | 1 | 2)[] {
  if (count <= 1) return ["fighter", "invite"];
  if (count === 2) return ["invite", "fighter", 0];
  if (count === 3) return [1, "fighter", 0, "invite"];
  return [1, "fighter", 0, 2];
}
/**
 * A party seat: a friend's fighter in their saved skin and look (the same
 * live rig as yours, laid over still artwork), standing on a podium on the
 * stage's floor, like your fighter. An empty seat is hidden.
 */
export function slotMarkup(member: LobbyPartyMember | undefined, seat = 0) {
  if (!member) return "";
  const skin = member.skin ?? null;
  const who = member.you ? t("hub.seat.you") : escape(member.name);
  const leader = member.leader ? t("hub.seat.leaderLabel", { name: who }) : who;
  const label = member.away
    ? t("hub.seat.awayLabel", { name: leader })
    : leader;
  // Your own seat beside the leader: a tap opens Fighters to change it.
  // A member's seat on the leader's stage: a tap offers Lead (hand them
  // the lead, as "Promote" in most team games) and Kick; a tap on either
  // does it (lobby-screen.ts arms one seat at a time). Someone
  // reconnecting can't take the lead, so only Kick shows for them.
  const tap = member.you
    ? `<button type="button" class="lobby-member-tap" data-lobby-action="fighters" aria-label="${t("hub.seat.change")}" title="${t("hub.seat.change")}"></button>`
    : member.kickable && member.id
      ? `<button type="button" class="lobby-member-tap" data-lobby-member="${escape(member.id)}" aria-expanded="false" aria-label="${t("hub.seat.options", { name: escape(member.name) })}"></button><span class="lobby-seat-acts">${member.away ? "" : `<button type="button" class="lobby-promote" data-lobby-promote="${escape(member.id)}" aria-label="${t("hub.seat.promote.aria", { name: escape(member.name) })}"><b aria-hidden="true">♛</b>${t("hub.seat.promote")}</button>`}<button type="button" class="lobby-kick" data-lobby-kick="${escape(member.id)}" aria-label="${t("hub.seat.kick.aria", { name: escape(member.name) })}">${t("hub.seat.kick")}</button></span>`
      : "";
  return `<figure class="lobby-member${member.you ? " is-you" : ""}${member.away ? " is-away" : ""}" style="--element:${hex(CHARACTERS[member.character].color)};--ground-shift:${groundShift(member.character)}" aria-label="${label}"><div class="lobby-member-art fighter-rig-stage" data-preview-champion="${member.character}" data-preview-item="${escape(skin?.skin ?? "")}" data-preview-stage="${skin?.stage ?? 1}" data-preview-look="${lookData(member.look)}" data-preview-action="idle"><span class="lobby-seat-pet" aria-hidden="true"></span>${fighterStageArt(member.character, `lobby-seat-${seat}`, skin, member.look ?? {})}</div><span class="lobby-podium" aria-hidden="true"></span>${tap}<figcaption>${member.leader ? hostCrown({ cls: "lobby-crown" }) : ""}${member.you ? t("hub.seat.you") : escape(member.name)}${member.away ? `<small class="lobby-away">· ${t("hub.seat.reconnecting")}</small>` : ""}${readyMark(member.ready)}</figcaption></figure>`;
}
/** A ready check's answer beside a seat's name: ✓, ✗ or … (waiting). */
function readyMark(ready: boolean | null | undefined) {
  if (ready === undefined) return "";
  const [mark, word, cls] =
    ready === true
      ? ["✓", t("hub.ready.yes"), "is-ready"]
      : ready === false
        ? ["✗", t("hub.ready.no"), "is-not-ready"]
        : ["…", t("hub.ready.waiting"), "is-waiting"];
  return `<b class="lobby-ready ${cls}" role="img" aria-label="${word}">${mark}</b>`;
}
/** The Journey card: season tier, the next cosmetic, today's Daily Spark. */
export function journeyCard(j: Journey | undefined) {
  if (!j)
    return `<span class="lobby-card-kicker">${t("hub.journey")}</span><b>${t("hub.journey.empty")}</b><small>${t("hub.journey.emptyNote")}</small>`;
  const rules = seasonRules(j.season),
    sid = j.season.id,
    theme = seasonLook(seasonTheme(sid)),
    tier = Math.min(rules.tiers, Math.floor(j.season.xp / rules.tierXp)),
    into = tier >= rules.tiers ? rules.tierXp : j.season.xp % rules.tierXp,
    next = rules.itemTiers.find((t) => t > tier),
    item = next ? seasonReward(next, sid, rules).item : null,
    spark = sparkLeft(j);
  return `<span class="lobby-card-kicker">${t("hub.journey")}<span class="lobby-kicker-more"> · ${escape(theme.name)}</span></span><span class="lobby-card-row"><b>${t("hub.journey.tier", { tier, tiers: rules.tiers })}</b><small>${t("hub.journey.level", { level: playerLevel(j.xp).level })}</small></span><progress max="${rules.tierXp}" value="${into}" aria-label="${t("hub.journey.progress")}"></progress><small>${item ? t("hub.journey.next", { tier: next!, item: escape(JOURNEY_ITEM_BY_ID[item] ? rewardName(JOURNEY_ITEM_BY_ID[item]) : t("hub.journey.reward")) }) : t("hub.journey.allEarned")}</small>${j.spark ? `<small class="lobby-spark${spark ? "" : " is-spent"}">${spark ? t("hub.journey.spark", { xp: spark }) : t("hub.journey.sparkSpent")}</small>` : ""}`;
}
/** The Spire card's words (its tower art stays as it is). */
export function spireCard(
  n: Pick<SpireLobbyCard, "title" | "note" | "ladder">,
) {
  // The floors to the next title as a small ladder: cleared ones filled,
  // the title's floor marked. The words beside it say the same.
  const ladder = n.ladder
    ? `<span class="lobby-spire-ladder" aria-hidden="true" style="--steps:${Math.max(1, n.ladder.to - n.ladder.from)}">${Array.from(
        { length: n.ladder.to - n.ladder.from + 1 },
        (_, i) => {
          const floor = n.ladder!.from + i;
          return `<i class="${floor === n.ladder!.to ? "is-goal" : floor <= n.ladder!.cleared ? "is-done" : ""}" style="--n:${i}"></i>`;
        },
      ).join("")}</span>`
    : "";
  return `<span class="lobby-card-kicker">${t("spire.name")}</span><b>${escape(n.title)}</b>${ladder}<small>${escape(n.note)}</small>`;
}
/** Every mission of today done (Poster turns the card gold: the day's work
 * is over; rewards were paid as each was done, missions-view.ts). */
export const missionsComplete = (e: Economy | undefined, level?: number) =>
  !featureLocked("missions", level) &&
  !!e?.missions.length &&
  e.missions.every((m) => m.done);
/** The Missions card's kicker; "Daily" steps aside on a narrow card. */
const missionsKicker = () =>
  `<span class="lobby-card-kicker">${t("hub.missions.kicker", { more: `<span class="lobby-kicker-more">${t("hub.missions.daily")}</span>` })}</span>`;
/** The Missions card: how many are done and when new ones arrive. */
export function missionsCard(e: Economy | undefined, level?: number) {
  // Still locked at this level: when it opens, in the card's own place.
  if (featureLocked("missions", level))
    return `${missionsKicker()}<b>${menuIcon("lock")}${t("hub.missions.opensAt", { level: unlockOf("missions").level })}</b><small>${t("hub.missions.lockedNote")}</small>`;
  if (!e || !e.missions.length)
    return `${missionsKicker()}<b>${t("hub.missions.empty")}</b><small>${t("hub.missions.emptyNote")}</small>`;
  const done = e.missions.filter((m) => m.done).length,
    total = e.missions.length;
  return `${missionsKicker()}<span class="lobby-card-row"><b>${done === total ? t("hub.missions.allDone", { total }) : t("hub.missions.done", { done, total })}</b><small>${t("hub.missions.newIn", { time: picksCountdown() })}</small></span><progress max="${Math.max(1, total)}" value="${done}" aria-label="${t("hub.missions.progress")}"></progress>`;
}

export function openLobby(options: LobbyOptions): LobbyHandle {
  const layer = document.createElement("div");
  layer.className = "lobby-layer";
  // One screen that never scrolls; but overflow: hidden still lets
  // scrollIntoView move it (a card brought into view), which left the whole
  // Lobby up under the header. Put it back. (overflow: clip would stop it
  // too, but lazy pictures in a panel then never load.)
  layer.addEventListener(
    "scroll",
    () => {
      if (layer.scrollTop || layer.scrollLeft) layer.scrollTo(0, 0);
    },
    { passive: true },
  );
  let mode = savedLobbyMode(options.firstMatchDone);
  /** Your level and short first matches, as the last update had them. */
  let level: number | undefined;
  const lockedAction = (action: LobbyAction | undefined) => {
    const feature = action && ACTION_FEATURE[action];
    return feature && featureLocked(feature, level) ? feature : undefined;
  };
  const lockedMode = (m: LobbyMode | undefined) => {
    const feature = m && MODE_FEATURE[m];
    return feature && featureLocked(feature, level) ? feature : undefined;
  };
  /** Fighter + worn skin + stage now drawn on the stage. */
  let artKey: string | undefined;
  /** The rank chip as drawn (rankChipKey). */
  let rankKey = "";
  // The selected fighter moves with the same live rig as the Fighters roster
  // (shop-preview.ts, "selection" framing) over its still artwork. Low
  // graphics keeps the still artwork, as in the Plaza.
  let rig: ShopPreviewHandle | undefined;
  let rigLoading = false;
  let closed = false;
  /** Each seat's live rig, and what it shows. */
  const seatRigs: (ShopPreviewHandle | undefined)[] = [];
  /** Each seat's pet (pets/lobby-pet.ts), beside the friend there. */
  const seatPets: (LobbyPetHandle | undefined)[] = [];
  const seatKeys: (string | undefined)[] = [];
  layer.innerHTML = `<div class="lobby-backdrop" aria-hidden="true"><div class="den-art" id="lobby-den"></div></div>
<nav class="lobby-rail" aria-label="${t("hub.rail.aria")}">${RAIL.map(
    ([id, label, icon]) =>
      `<button type="button" data-lobby-action="${id}" title="${label}" aria-label="${label}"><i class="lobby-rail-icon">${menuIcon(icon)}<i class="lobby-badge" data-badge-for="${id}" hidden></i></i><span>${label}</span></button>`,
  ).join("")}</nav>
<section class="lobby-stage" aria-label="${t("hub.stage.aria")}">
  <div class="lobby-party-bar" id="lobby-party-bar" hidden><button type="button" class="lobby-party-chip" id="lobby-party-chip" aria-expanded="false">${buttonIcon("friends")}<span class="lobby-party-faces" id="lobby-party-chip-faces"></span><span class="lobby-party-chip-count" id="lobby-party-chip-count"></span></button><button type="button" class="lobby-party-open" data-lobby-action="party" aria-label="${t("hub.party.bar.aria")}"><span class="lobby-party-faces" id="lobby-party-faces"></span><span id="lobby-party-size"></span><span class="lobby-party-count" id="lobby-party-count" aria-hidden="true"></span><span class="lobby-party-more" aria-hidden="true">▾</span></button><button type="button" data-lobby-action="leave-party" aria-label="${t("hub.party.leave")}" title="${t("hub.party.leave")}">${iconLabel("leave", t("hub.party.leave"))}</button></div>
  <div class="lobby-party">
    <div class="lobby-slot-wrap" id="lobby-slot-0" hidden></div>
    <figure class="lobby-fighter" id="lobby-fighter"><div class="lobby-fighter-art fighter-rig-stage" id="lobby-fighter-art" data-preview-look="%7B%7D" data-preview-action="idle" data-preview-moves></div><span class="lobby-floor" aria-hidden="true"></span><figcaption class="lobby-fighter-tag" id="lobby-fighter-tag" aria-hidden="true"></figcaption><button type="button" class="lobby-fighter-tap" id="lobby-fighter-tap" aria-label="${t("hub.stage.poke")}" title="${t("hub.stage.poke")}"></button><output class="lobby-emote-bubble" id="lobby-emote-bubble" hidden></output></figure>
    <div class="lobby-slot-wrap" id="lobby-slot-1" hidden></div>
    <div class="lobby-slot-wrap" id="lobby-slot-2" hidden></div>
    <div class="lobby-slot-wrap lobby-invite" id="lobby-invite">${inviteMarkup()}</div>
  </div>
  <div class="lobby-nameplate">
    <button type="button" class="lobby-step" data-lobby-step="-1" aria-label="${t("hub.stage.previous")}">‹</button>
    <div class="lobby-name"><h2 id="lobby-fighter-name"></h2><span class="lobby-name-tags"><span class="element-pill" id="lobby-fighter-element"></span><small class="lobby-host-name" id="lobby-host-name"></small><span class="lobby-rank-chip" id="lobby-rank-chip" role="img" hidden></span><span class="lobby-streak-chip" id="lobby-streak-chip" hidden></span></span></div>
    <button type="button" class="lobby-step" data-lobby-step="1" aria-label="${t("hub.stage.next")}">›</button>
  </div>
</section>
<aside class="lobby-cards" aria-label="${t("hub.cards.aria")}">
  <button type="button" class="lobby-card" data-lobby-action="journey" id="lobby-journey-card"></button>
  <button type="button" class="lobby-card lobby-spire-card" data-lobby-action="spire" id="lobby-spire-card" hidden><span class="lobby-spire-art" aria-hidden="true">${spireLobbyIcon()}</span><span class="lobby-spire-text" id="lobby-spire-text"></span></button>
  <button type="button" class="lobby-card lobby-missions-card" data-lobby-action="missions" id="lobby-missions-card"></button>
</aside>
<nav class="lobby-tabs" id="lobby-tabs" aria-label="${t("hub.cards.aria")}">
  <button type="button" class="is-journey" data-lobby-unfold="cards" aria-label="${t("hub.journey")}">${menuIcon("star")}</button>
  <button type="button" class="is-spire" data-lobby-unfold="cards" id="lobby-spire-tab" aria-label="${t("spire.name")}" hidden><span class="lobby-tab-spire" aria-hidden="true">${spireLobbyIcon()}</span></button>
  <button type="button" class="is-missions" data-lobby-unfold="cards" aria-label="${t("hub.rail.missions")}">${menuIcon("target")}</button>
</nav>
<button type="button" class="lobby-fold-scrim" id="lobby-fold-scrim" aria-label="${t("hub.fold.close")}" tabindex="-1"></button>
<div class="lobby-play">
  <p class="lobby-golden" id="lobby-golden" role="status" title="${t("hub.golden.title")}" hidden></p>
  <button type="button" class="lobby-play-button" id="lobby-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.6v12.8a1.1 1.1 0 0 0 1.7.93l10-6.4a1.1 1.1 0 0 0 0-1.86l-10-6.4A1.1 1.1 0 0 0 8 5.6z"/></svg><span class="lobby-play-label"><b id="lobby-play-word">${t("hub.play")}</b><small class="lobby-play-sub" id="lobby-play-sub">${t("hub.play.sub")}</small></span></button><div class="lobby-play-status" id="lobby-play-status" role="status" hidden><b id="lobby-play-status-name"></b><small>${t("hub.play.picking")}</small></div>
</div>`;
  document.body.append(layer);
  // Each hub scene (Lobby, Plaza) fades in as you switch to it.
  fadeIn([layer], 260);
  // The Today cards' entrance (slide in, stickers pop, bars fill:
  // themes/poster/lobby.css) plays as the Lobby arrives: at login, and back
  // from the Plaza or a match, which build it anew. Not again when a screen
  // that hid the cards closes (a sheet on a phone takes them out of the
  // page, and a CSS animation starts over when its element comes back):
  // .lobby-arriving goes once the entrance has played (owner, 2 Dec 2026).
  layer.classList.add("lobby-arriving");
  const cardsColumn = layer.querySelector<HTMLElement>(".lobby-cards")!;
  const cardsArrived = () => {
    if (closed) return;
    if (typeof cardsColumn.getAnimations !== "function")
      return layer.classList.remove("lobby-arriving");
    // Still to finish (a card shown meanwhile, the Spire's, has its own).
    const playing = cardsColumn
      .getAnimations({ subtree: true })
      .filter(
        (a) =>
          a.playState !== "finished" &&
          CARD_ENTRANCE.has((a as CSSAnimation).animationName ?? ""),
      );
    if (!playing.length) return layer.classList.remove("lobby-arriving");
    void Promise.allSettled(playing.map((a) => a.finished)).then(cardsArrived);
  };
  // After the first update has filled the cards in.
  requestAnimationFrame(cardsArrived);
  document.body.classList.add("hub-screen");
  const $ = <T extends HTMLElement>(id: string) =>
    layer.querySelector<T>(`#${id}`)!;
  // The pet you take along, beside your fighter (pets/lobby-pet.ts).
  const pet = mountLobbyPet($("lobby-fighter"));
  // Golden Hour (golden-hour.ts): a sticker on PLAY from a few hours before
  // it starts to its end, with the time left. Text only, a few times a
  // minute.
  const goldenEl = $("lobby-golden");
  const showGolden = () => {
    const now = Date.now(),
      g = goldenHour(now),
      left = (g.on ? g.endsAt! : g.nextAt!) - now,
      show = g.on || left <= GOLDEN_HOUR.soonHours * 3_600_000;
    goldenEl.hidden = !show;
    // In a party the sticker takes a band of its own over PLAY (the
    // folded row has the party ticket beside PLAY: lobby-party.css).
    layer.classList.toggle("has-golden", show);
    goldenEl.classList.toggle("is-on", g.on);
    if (!show) return;
    const text = g.on
      ? t("hub.golden.on", {
          times: GOLDEN_HOUR.coins,
          time: goldenClock(left),
        })
      : t("hub.golden.soon", { time: goldenClock(left) });
    if (goldenEl.textContent !== text) goldenEl.textContent = text;
  };
  showGolden();
  const goldenTimer = setInterval(showGolden, 15_000);
  let bubbleTimer: ReturnType<typeof setTimeout> | undefined;
  let armTimer: ReturnType<typeof setTimeout> | undefined;
  /** Put away a seat's Kick. */
  const disarm = () => {
    clearTimeout(armTimer);
    for (const figure of Array.from(
      layer.querySelectorAll<HTMLElement>(".lobby-member.is-armed"),
    )) {
      figure.classList.remove("is-armed");
      figure
        .querySelector("[data-lobby-member]")
        ?.setAttribute("aria-expanded", "false");
    }
  };
  /** The rail and the cards are folded: a party stands on the stage. */
  const folded = () =>
    layer.classList.contains("is-folded") &&
    !layer.classList.contains("has-panel");
  /** Open one folded side panel over the stage, or fold both again. */
  const unfold = (side: "rail" | "cards" | null) => {
    layer.classList.toggle("is-rail-open", side === "rail");
    layer.classList.toggle("is-cards-open", side === "cards");
    // The tab that opened the cards hides with them: focus moves to the
    // first card, so the keyboard (and Escape) stays in the Lobby.
    if (side === "cards")
      cardsColumn
        .querySelector<HTMLElement>(".lobby-card:not([hidden])")
        ?.focus({ preventScroll: true });
  };
  /** How many stand on the stage (you or your leader, and the others). */
  let stageCount = 0;
  /** Each place on the stage, by the lineup()'s names. */
  const places = () => ({
    fighter: $("lobby-fighter"),
    invite: $("lobby-invite"),
    0: $("lobby-slot-0"),
    1: $("lobby-slot-1"),
    2: $("lobby-slot-2"),
  });
  /**
   * Where each shown place stands now (its bottom middle and height), to
   * glide it from there to its new place (FLIP) when someone joins or
   * leaves. Read only when the party changes, never per frame.
   */
  const standing = (withInvite = false) => {
    const at = new Map<HTMLElement, { x: number; y: number; h: number }>();
    for (const el of Object.values(places())) {
      // Before a change the invite isn't counted: it pops in at its new end
      // rather than crossing the row.
      if (el.hidden || (!withInvite && el.id === "lobby-invite")) continue;
      const r = el.getBoundingClientRect();
      if (r.width)
        at.set(el, { x: r.left + r.width / 2, y: r.bottom, h: r.height });
    }
    return at;
  };
  /**
   * Aim the den's camera at the party (lobby-dens/camera.ts): measured once
   * when the party changes size or the window does, never per frame, and
   * never while a battle runs or the Lobby is hidden (cameraDue: the next
   * update aims it).
   */
  let cameraDue = true;
  let cameraFrame = 0;
  const topOf = (el: HTMLElement) => {
    let y = 0;
    for (
      let e: Element | null = el;
      e instanceof HTMLElement;
      e = e.offsetParent
    )
      y += e.offsetTop;
    return y;
  };
  const aimCamera = () => {
    cameraFrame = 0;
    const denBox = $("lobby-den");
    // Alone the den stands as drawn: nothing to measure.
    if (stageCount < 2) {
      cameraDue = false;
      aimDen(denBox, denCamera(0, 0, null, stageCount));
      return;
    }
    if (document.body.classList.contains("battle-active")) return;
    const w = denBox.offsetWidth,
      h = denBox.offsetHeight;
    if (!w || !h) return;
    // The middle fighter's shadow: its centre is where the feet stand.
    // Read through offsets, so a glide still running (a transform) counts
    // where it ends.
    const floor = layer.querySelector<HTMLElement>(
      "#lobby-fighter > .lobby-floor",
    );
    if (!floor?.offsetHeight) return;
    const feet = topOf(floor) + floor.offsetHeight / 2 - topOf(denBox);
    cameraDue = false;
    aimDen(denBox, denCamera(w, h, feet, stageCount));
  };
  /** Glide everyone from where they stood; a newcomer pops in. */
  const glide = (
    before: Map<HTMLElement, { x: number; y: number; h: number }>,
  ) => {
    const after = standing(true);
    for (const [el, now] of after) {
      const was = before.get(el);
      if (!was) {
        el.animate(
          [
            { opacity: 0, transform: "translateY(8%) scale(0.7)" },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: DUR.glide + 80,
            easing: EASE_OUT,
            delay: 120,
            fill: "backwards",
          },
        );
        continue;
      }
      const dx = was.x - now.x,
        dy = was.y - now.y,
        k = now.h ? was.h / now.h : 1;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1 && Math.abs(k - 1) < 0.01)
        continue;
      el.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${k})` },
          { transform: "none" },
        ],
        { duration: DUR.glide + 40, easing: EASE_OUT },
      );
    }
  };
  /** The bubble over your fighter: a line it says. */
  const say = (text: string, ms: number) => {
    const bubble = $<HTMLOutputElement>("lobby-emote-bubble");
    bubble.textContent = text;
    bubble.classList.add("is-line");
    bubble.hidden = false;
    // Measured at its full size: a pop still playing scales it down.
    bubble.classList.remove("is-popping");
    const spot = linePlace(bubble);
    bubble.style.top = `${spot.top}px`;
    bubble.style.left = `${spot.left}px`;
    bubble.style.setProperty("--tail", `${spot.tail}px`);
    void bubble.offsetWidth;
    bubble.classList.add("is-popping");
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => (bubble.hidden = true), ms);
  };
  /**
   * Where a line's bubble goes (px from the figure's top): its tail just
   * above the fighter's head, which starts anywhere from the top of its
   * box (tall ears, flames) to a third of the way down (a round body). The
   * live rig says where its drawn pixels start; the still artwork (Low
   * graphics) puts the bubble over the whole box. Never above the top bar,
   * never out of the stage (its tail then still points at the head).
   * Returns px from the figure's top left.
   */
  const linePlace = (bubble: HTMLElement) => {
    const figure = $("lobby-fighter").getBoundingClientRect();
    const row = layer.querySelector(".lobby-party")!.getBoundingClientRect();
    const tail = 8;
    const head = rig?.inkTop() ?? figure.top;
    // Its exact width, not offsetWidth's whole pixels, and the left edge it
    // gets from the rounded `left` below: a bubble a fraction of a pixel
    // into the column of a top-bar box goes under that box, as it shows
    // (#584: 0.2 px over the profile's edge, it sat 2 px under it, not 6).
    const { width } = bubble.getBoundingClientRect(),
      height = bubble.offsetHeight;
    const middle = figure.left + figure.width / 2;
    const centre =
      figure.left +
      Math.round(
        Math.min(
          Math.max(middle, row.left + width / 2 + 4),
          row.right - width / 2 - 4,
        ) - figure.left,
      );
    const left = centre - width / 2;
    let limit =
      (parseFloat(
        getComputedStyle(document.documentElement).getPropertyValue(
          "--safe-top",
        ),
      ) || 0) + 6;
    for (const e of Array.from(
      document.querySelectorAll(
        // The party bar sits under the stage (themes/poster/lobby-party-bar.css).
        ".hub-scenes, #account-profile, #account-coins, #home-settings",
      ),
    )) {
      const r = e.getBoundingClientRect();
      if (r.width && r.left < left + width && r.right > left)
        limit = Math.max(limit, r.bottom + 6);
    }
    return {
      top: Math.round(Math.max(limit, head - tail - height) - figure.top),
      left: Math.round(centre - figure.left),
      // Within the bubble's straight edge (its corners are 14 px round).
      tail: Math.round(
        Math.min(Math.max(middle - centre, 20 - width / 2), width / 2 - 20),
      ),
    };
  };
  /** The champion on the stage now. */
  let champion: CharacterId | undefined;
  let lastQuip: string | undefined;
  /** Recent taps on the fighter: four within three seconds is a poke. */
  let taps: number[] = [];
  /** When the move a tap started ends; a tap before then only talks. */
  let movingUntil = 0;
  let hopTimer: ReturnType<typeof setTimeout> | undefined;
  /** A tap on your fighter: it moves and says something. */
  const poke = () => {
    if (!champion) return;
    const now = performance.now();
    taps = [...taps.filter((t) => now - t < 3000), now];
    const quip = pickQuip(champion, lastQuip, taps.length >= 4);
    lastQuip = quip.text;
    say(
      quip.text,
      Math.min(4200, Math.max(2600, 1600 + quip.text.length * 50)),
    );
    if (now < movingUntil || options.reduced) return;
    const ms = QUIP_MOVE_MS[quip.move];
    movingUntil = now + ms;
    // Its pet joins in: a hop, a cheer once you keep poking.
    pet.play(taps.length >= 4 ? "cheer" : "hop");
    // The live rig plays the move; the still artwork (Low graphics, or
    // before the rig is ready) hops.
    if (rig?.play(quip.move, ms)) return;
    const art = $("lobby-fighter-art");
    art.classList.remove("is-hopping");
    void art.offsetWidth;
    art.classList.add("is-hopping");
    clearTimeout(hopTimer);
    hopTimer = setTimeout(() => art.classList.remove("is-hopping"), 600);
  };
  // The party in the bottom-left corner: a chip (its icon, faces and
  // count) that unfolds into the ticket (Party, Rejoin room, Leave party)
  // and folds again on a second tap, a tap anywhere else or Esc (owner,
  // 6 Dec: a tidier Lobby). Folded when it first shows.
  let partyOpen = false;
  const setPartyOpen = (open: boolean) => {
    partyOpen = open;
    const bar = $("lobby-party-bar");
    bar.classList.toggle("is-open", open);
    const chip = $("lobby-party-chip");
    chip.setAttribute("aria-expanded", String(open));
    syncPartyChip();
  };
  const syncPartyChip = () => {
    const chip = $("lobby-party-chip");
    const label = partyOpen
      ? t("hub.party.chip.hide")
      : t("hub.party.chip.show", { n: partySizeNow });
    if (chip.getAttribute("aria-label") !== label) {
      chip.setAttribute("aria-label", label);
      chip.title = label;
    }
  };
  let partySizeNow = 0;
  const onPartyOutside = (event: PointerEvent) => {
    if (!partyOpen) return;
    const at = event.target as Element | null;
    if (at?.closest?.("#lobby-party-bar")) return;
    setPartyOpen(false);
  };
  document.addEventListener("pointerdown", onPartyOutside, true);
  layer.addEventListener("click", (event) => {
    const target = event.target as Element;
    // A party on the stage folds the rail and the cards (CSS: is-folded). A
    // tap on the folded strip opens the whole panel over the stage, with no
    // slide (owner, 4 Dec); the scrim, or using the panel, folds it again.
    if (folded()) {
      if (target.closest("#lobby-fold-scrim")) return unfold(null);
      if (target.closest("[data-lobby-unfold]")) return unfold("cards");
      if (
        target.closest(".lobby-rail") &&
        !layer.classList.contains("is-rail-open")
      )
        return unfold("rail");
      if (target.closest(".lobby-rail, .lobby-cards")) unfold(null);
    }
    // The party chip (owner, 6 Dec): a tap unfolds the party's ticket, a
    // second tap folds it; using any part of it folds it too.
    if (target.closest("#lobby-party-chip")) return setPartyOpen(!partyOpen);
    const action = target.closest<HTMLElement>("[data-lobby-action]")?.dataset
      .lobbyAction as LobbyAction | undefined;
    if (action && target.closest("#lobby-party-bar")) setPartyOpen(false);
    const step =
      target.closest<HTMLElement>("[data-lobby-step]")?.dataset.lobbyStep;
    // Kick, on the leader's stage: a tap on a member's seat shows it, a
    // tap on Kick removes them; any other tap puts it away.
    const kick = target.closest<HTMLElement>("[data-lobby-kick]");
    if (kick) {
      disarm();
      return options.onKick?.(kick.dataset.lobbyKick!);
    }
    const promote = target.closest<HTMLElement>("[data-lobby-promote]");
    if (promote) {
      disarm();
      return options.onPromote?.(promote.dataset.lobbyPromote!);
    }
    const seat = target.closest<HTMLElement>("[data-lobby-member]");
    if (seat) {
      const figure = seat.closest<HTMLElement>(".lobby-member")!;
      const open = !figure.classList.contains("is-armed");
      disarm();
      if (open) {
        figure.classList.add("is-armed");
        seat.setAttribute("aria-expanded", "true");
        armTimer = setTimeout(disarm, 4000);
      }
      return;
    }
    disarm();
    if (target.closest("#lobby-fighter-tap")) return poke();
    if (step) return options.onStep(step === "-1" ? -1 : 1);
    if (target.closest("#lobby-play")) {
      const locked = lockedMode(mode);
      return locked ? options.onLocked?.(locked) : options.onPlay(mode);
    }
    const lockedBy = lockedAction(action);
    if (lockedBy) return options.onLocked?.(lockedBy);
    // The rail button of the screen that is open (lit, aria-current) closes
    // it: a second tap on the same icon. Only the rail: a card that opens a
    // screen never closes one.
    const open = openHubPanelNow();
    if (open && target.closest('.lobby-rail [aria-current="page"]')) {
      open.close();
      return;
    }
    if (action) options.onAction(action);
  });
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape" && partyOpen) {
      event.preventDefault();
      setPartyOpen(false);
      return;
    }
    if (
      event.key === "Escape" &&
      layer.matches(".is-rail-open, .is-cards-open")
    ) {
      event.preventDefault();
      unfold(null);
      return;
    }
  };
  layer.addEventListener("keydown", onKey);
  // A dialog, a full-screen drawer or a full hub panel covers the Lobby: its
  // animations pause (the fighter's idle and aura) so the screen on top gets
  // the device, and resume when it closes. A sheet leaves the Lobby showing.
  const syncCovered = () => {
    const covered = !!document.querySelector(
      // PLAY's mode screen too: it hides the Lobby, which rests meanwhile
      // (play-modes.ts).
      "dialog[open], .home-drawer:not([hidden]), .ui-panel:not(.ui-sheet, [data-ui-leaving]), .play-modes, .rooms-screen",
    );
    layer.classList.toggle("is-covered", covered);
    // A sheet (Missions, Friends) opens over the stage, which keeps moving
    // under it, den included (owner, 5 Dec): the den rests only through
    // the sheet's opening (SHEET_SETTLE_MS), and for a few seconds once a
    // covered Lobby shows again (denSettle). Not for the den picker: that
    // is where you look at it (owner, 5 Dec: a den chosen there stood
    // still a while), nor once its purchase confirmation closes over it.
    const picking = !!document.querySelector(
      `#${DEN_PICKER}:not([data-ui-leaving])`,
    );
    const top = document.querySelector(
      `.ui-panel:not([data-ui-leaving], #${DEN_PICKER})`,
    );
    const panel = !!top;
    layer.classList.toggle("has-panel", panel);
    // A sheet that just opened, or took another's place (Missions to
    // Friends): by its host, which stays the same while it redraws.
    const sheet = panel && !covered ? top.parentElement : null;
    if (sheet && sheet !== sheetOpen) denSettle(SHEET_SETTLE_MS);
    sheetOpen = sheet;
    if (denAway && !covered && !picking) denSettle();
    denAway = covered;
    // A screen opened while the Today cards were still coming in (a tap on
    // the rail right after a match) hides them: their entrance ends there,
    // so it doesn't play out when the screen closes.
    if (cardsColumn.hasAttribute("data-ui-covered"))
      layer.classList.remove("lobby-arriving");
    rig?.suspend(covered);
    pet.suspend(covered);
    for (const seatPet of seatPets) seatPet?.suspend(covered);
    for (const seat of seatRigs) seat?.suspend(covered);
    // PLAY's glint rests while the Lobby is covered (glint.ts).
    if (!covered) wakeGlint();
  };
  /** A friend in a seat moves like your fighter (not on Low graphics). */
  const mountSeatRig = (seat: number) => {
    if (closed || lowGraphics()) return;
    const key = seatKeys[seat];
    void import("./shop-preview")
      .then(({ mountShopPreview }) => {
        const figure = $(`lobby-slot-${seat}`).querySelector<HTMLElement>(
          ".lobby-member",
        );
        // Closed, or the seat changed again while the renderer loaded.
        if (closed || !figure || seatKeys[seat] !== key || seatRigs[seat])
          return;
        seatRigs[seat] = mountShopPreview(figure, "lobby");
        seatRigs[seat]!.suspend(layer.classList.contains("is-covered"));
      })
      .catch(() => {
        // The still artwork stays when the renderer can't load.
      });
  };
  /**
   * A friend's entrance as they arrive: their rig plays the greeting
   * ("wave"), which bursts their equipped entrance and their skin's
   * flourish (animation/rig.ts), once. Their rig loads after the seat is
   * drawn, so this waits for it (up to 20 s: a slow phone loads three
   * friends at once). Low graphics
   * (still artwork, no rig) and Reduce motion (a still rig) skip it, as
   * they keep every other Lobby effect still.
   */
  const greetTimers = new Set<ReturnType<typeof setTimeout>>();
  const greetArrival = (handle: () => ShopPreviewHandle | undefined) => {
    const started = performance.now();
    const attempt = () => {
      if (closed || lowGraphics() || options.reduced || reducedMotion()) return;
      const live = handle();
      if (live?.play("wave", ARRIVAL_GREET_MS)) return;
      if (performance.now() - started > 20_000) return;
      const timer = setTimeout(() => {
        greetTimers.delete(timer);
        attempt();
      }, 150);
      greetTimers.add(timer);
    };
    attempt();
  };
  /**
   * Your fighter appears once, already moving: while the live rig is on its
   * way (back from a battle, the Lobby is built again) the still artwork
   * stays hidden instead of showing and then being swapped for the rig in
   * a slightly different pose (docs/loading-screens.md). Never for long:
   * past ARRIVE_MS the still artwork shows, as on Low graphics.
   */
  let arriveTimer: ReturnType<typeof setTimeout> | undefined;
  let arriveWatch: MutationObserver | undefined;
  let revealFrame = 0;
  const arrived = () => {
    clearTimeout(arriveTimer);
    arriveWatch?.disconnect();
    arriveWatch = undefined;
    const art = layer.querySelector<HTMLElement>("#lobby-fighter-art");
    if (!art?.classList.contains("is-arriving")) return;
    art.classList.remove("is-arriving");
    if (closed || !uiMotion()) return;
    reveal(art);
  };
  /**
   * The fade-in, paced by frames drawn rather than by the clock: the live
   * rig is ready in the Lobby's busiest moment (the renderer booting, its
   * first poses painted), and a phone then draws a frame every 100–250 ms,
   * so a 0.22 s CSS transition was over in one or two frames and the
   * fighter seemed to blink in (owner, back from the Plaza, 24 Nov 2026).
   * Each frame moves at most 1/REVEAL_FRAMES of the way, so the fade always
   * shows; on a quick device it takes REVEAL_MS. Opacity only (the
   * compositor's work), no layout read.
   */
  const reveal = (art: HTMLElement) => {
    cancelAnimationFrame(revealFrame);
    let shown = 0;
    let last: number | undefined;
    art.style.opacity = "0";
    const step = (now: number) => {
      if (closed || !art.isConnected) return;
      // The first frame only starts the clock: it is often the long one.
      if (last !== undefined)
        shown = Math.min(
          1,
          shown + Math.min((now - last) / REVEAL_MS, 1 / REVEAL_FRAMES),
        );
      last = now;
      if (shown >= 1) {
        art.style.removeProperty("opacity");
        return;
      }
      // Ease out: quick to show, soft to land.
      art.style.opacity = (1 - (1 - shown) ** 3).toFixed(3);
      revealFrame = requestAnimationFrame(step);
    };
    revealFrame = requestAnimationFrame(step);
  };
  const arrive = () => {
    const art = $("lobby-fighter-art");
    if (art.classList.contains("is-ready")) return;
    art.classList.add("is-arriving");
    clearTimeout(arriveTimer);
    arriveTimer = setTimeout(arrived, ARRIVE_MS);
    arriveWatch?.disconnect();
    arriveWatch = new MutationObserver(() => {
      if (art.classList.contains("is-ready")) arrived();
    });
    arriveWatch.observe(art, { attributes: true, attributeFilter: ["class"] });
  };
  /** Why your fighter is still artwork, for the frame-rate read-out. */
  let stillWhy = "";
  const mountRig = () => {
    if (rig || rigLoading || closed) return;
    if (lowGraphics()) {
      releaseParkedLobbyRig();
      stillWhy = "Low graphics";
      return;
    }
    if (parked) {
      // Back from the Plaza: the rig from the last Lobby, on screen at once
      // when it shows the same look (else posed afresh, as a new look is).
      const kept = parked;
      parked = undefined;
      rig = kept.rig;
      stillWhy = "";
      rig.update($("lobby-fighter"), "lobby", kept.key === artKey);
      rig.suspend(layer.classList.contains("is-covered"));
      arrive();
      return;
    }
    rigLoading = true;
    stillWhy = "loading";
    arrive();
    void import("./shop-preview")
      .then(({ mountShopPreview }) => {
        rigLoading = false;
        if (closed || rig || lowGraphics()) return arrived();
        rig = mountShopPreview($("lobby-fighter"), "lobby");
        rig.suspend(layer.classList.contains("is-covered"));
      })
      .catch((error: unknown) => {
        // The still artwork stays when the renderer can't load (the
        // read-out says why).
        rigLoading = false;
        stillWhy = `failed: ${error instanceof Error ? error.message : String(error)}`;
        arrived();
      });
  };
  /**
   * Graphics changed (Settings, or Auto settling on Low after a slow
   * Plaza): the fighters follow at once. They were only set up when the
   * Lobby opened or the fighter changed, so a Lobby opened on Low stayed
   * still artwork after picking High (owner, iPad Pro 13" M4, 17 Nov 2026).
   */
  const syncGraphics = () => {
    if (closed) return;
    if (lowGraphics()) {
      rig?.();
      rig = undefined;
      stillWhy = "Low graphics";
      for (const [i, seat] of seatRigs.entries()) {
        seat?.();
        seatRigs[i] = undefined;
      }
      return;
    }
    if (!rig) mountRig();
    for (let i = 0; i < 3; i++)
      if (!seatRigs[i] && seatKeys[i] && seatKeys[i] !== "null")
        mountSeatRig(i);
  };
  document.addEventListener("ea-graphics-change", syncGraphics);
  /**
   * The cards' column ends 8px above the mode button. Where the cards don't
   * all fit (short phones, a safe area, the Spire card shown), the least
   * urgent one steps aside: Missions (the rail's badge still counts them). Where only one card fits, a new zone keeps the Spire card
   * over the Journey or guide card; otherwise the Journey stays (the Spire
   * is still a tap away on Raids).
   * On a narrow phone the cards' lines take two lines
   * (lobby.css); before any card steps aside they go back to one, cut
   * with "…" (lobby-cards-tight): a whole line is worth
   * less than Missions. Once the cards that must step aside have, each
   * takes its two lines back if they fit.
   * Measured once after an update or a resize, never per frame.
   */
  let fitFrame = 0;
  const fitCards = () => {
    fitFrame = 0;
    if (closed) return;
    const spireCardEl = $("lobby-spire-card");
    const spireShown = !spireCardEl.hidden;
    const order = [
      $("lobby-missions-card"),
      ...(spireShown
        ? spireCardEl.classList.contains("is-new")
          ? [$("lobby-journey-card")]
          : [spireCardEl]
        : []),
    ];
    for (const card of [
      $("lobby-missions-card"),
      $("lobby-journey-card"),
      spireCardEl,
    ])
      card.classList.remove("is-squeezed");
    layer.classList.remove("lobby-cards-tight", "lobby-spire-tight");
    // The mode button's height moves PLAY's block, so read it each time.
    const limit = () =>
      layer.querySelector(".lobby-play")!.getBoundingClientRect().top - 8;
    const bottom = () =>
      Math.max(
        0,
        ...Array.from(
          layer.querySelectorAll<HTMLElement>(".lobby-cards > .lobby-card"),
          (c) => c.getBoundingClientRect().bottom,
        ),
      );
    const over = () => bottom() > limit();
    if (over()) layer.classList.add("lobby-cards-tight");
    // The Spire's card gives up its ladder and caption before any card
    // steps aside (its headline and tower still say it).
    if (over()) layer.classList.add("lobby-spire-tight");
    for (const card of order) {
      if (!over()) break;
      card.classList.add("is-squeezed");
    }
    // With a card aside there may be room again: for the Spire card whole,
    // then for the cards' lines.
    for (const tight of ["lobby-spire-tight", "lobby-cards-tight"]) {
      if (!layer.classList.contains(tight)) continue;
      layer.classList.remove(tight);
      if (over()) layer.classList.add(tight);
    }
  };
  const fitSoon = () => {
    if (!fitFrame) fitFrame = requestAnimationFrame(fitCards);
    cameraDue = true;
    if (!cameraFrame) cameraFrame = requestAnimationFrame(aimCamera);
  };
  addEventListener("resize", fitSoon);
  // A look may show or hide cards (the Raid card) and change their heights.
  document.addEventListener(UI_THEME_EVENT, fitSoon);
  void document.fonts?.ready.then(fitSoon);
  // The den's moving SVG pieces lay out every frame they move (cheap, held
  // inside the den, but one each frame): three times the layouts of a
  // screen's opening (missions 5 to 23, panel-open-budget.spec.ts). So the
  // den moves while you linger and rests while you are busy: from a tap on
  // a control off the stage (the rail, a card, the top bar), which mostly
  // opens a screen that loads a moment before syncCovered sees it, and for
  // DEN_SETTLE_MS once the Lobby shows again, when the next tap often
  // comes. Taps on the stage (the arrows, the fighter) leave it moving, and
  // the sofa icon and the den picker's tiles wake it: you came to see the
  // den, so it moves at once (owner, 5 Dec).
  let denTimer = 0;
  let denAway = false;
  let sheetOpen: Element | null = null;
  function denSettle(ms = DEN_SETTLE_MS) {
    layer.classList.add("is-settling");
    clearTimeout(denTimer);
    denTimer = window.setTimeout(
      () => layer.classList.remove("is-settling"),
      ms,
    );
  }
  function denWake() {
    clearTimeout(denTimer);
    layer.classList.remove("is-settling");
  }
  const onTapDown = (event: PointerEvent) => {
    const at = event.target as Element | null;
    if (!at?.closest?.("button, a, [role='button']")) return;
    if (at.closest(".lobby-stage")) return;
    // The sofa, and any tap while the picker is up (its tiles, a purchase's
    // confirmation over it).
    if (at.closest("[data-hub-den]") || document.getElementById(DEN_PICKER))
      return denWake();
    denSettle();
  };
  document.addEventListener("pointerdown", onTapDown, true);
  const coverWatch = new MutationObserver(syncCovered);
  coverWatch.observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["open", "hidden", "data-ui-leaving"],
  });
  syncCovered();
  // A bar of light crosses PLAY now and then while it shows (glint.ts).
  const unwatchGlint = watchGlint(
    $("lobby-play"),
    () => !layer.classList.contains("is-covered"),
  );
  // The Spire's card glints too, only while it carries news.
  const spireNews = $("lobby-spire-card");
  const unwatchSpireGlint = watchGlint(
    spireNews,
    () =>
      spireNews.classList.contains("is-new") &&
      !spireNews.hidden &&
      !spireNews.classList.contains("is-squeezed") &&
      !layer.classList.contains("is-covered"),
  );
  // The frame-rate read-out (perf-hud.ts): your fighter's frames, our own
  // drawing time (median and slowest) and its canvas, while the Lobby shows.
  const perfSource = () => {
    if (layer.classList.contains("is-covered")) return undefined;
    if (!rig) return `fighter: still art (${stillWhy || "no live rig"})`;
    const p = rig.perf();
    if (p.failed) return `fighter: still art (${p.failed})`;
    return (
      `fighter ${p.fps} fps  late ${Math.round(p.late * 100)}%\n` +
      `ours ${p.stepMs} ms (max ${p.stepMaxMs})\n` +
      `canvas ${p.canvas} @${p.resolution}x tex ${p.textures}x`
    );
  };
  setPerfSource("lobby", perfSource);
  /**
   * The padlocks (feature-unlocks.ts): a rail button or a mode still locked
   * at your level wears a pill with the level that opens it, and says so to
   * a screen reader. Written only when the level (or the short first
   * matches) changed: the Lobby updates often.
   */
  let lockKey = "";
  const syncLocks = (view: LobbyView) => {
    const key = `${view.level}|${view.introRounds}|${view.partySize}`;
    if (key === lockKey) return;
    lockKey = key;
    level = view.level;
    const mark = (
      b: HTMLElement,
      feature: Feature,
      label: string,
      pillHost: HTMLElement,
    ) => {
      const locked = featureLocked(feature, level);
      b.classList.toggle("is-locked", locked);
      const name = locked ? lockedLabel(label, feature) : label;
      b.setAttribute("aria-label", name);
      if (b.title) b.title = name;
      const pill = pillHost.querySelector(":scope > .feature-lock");
      if (locked && !pill)
        pillHost.insertAdjacentHTML("beforeend", lockBadge(feature));
      else if (!locked) pill?.remove();
    };
    for (const [id, label] of RAIL) {
      const feature = ACTION_FEATURE[id];
      const b = layer.querySelector<HTMLElement>(
        `.lobby-rail [data-lobby-action="${id}"]`,
      );
      if (feature && b)
        mark(
          b,
          feature,
          label,
          b.querySelector<HTMLElement>(".lobby-rail-icon")!,
        );
    }
  };
  return {
    update(view) {
      // PLAY's place (owner, 6 Dec): in someone else's party it isn't
      // yours to press. While the leader picks, a status card says so; once
      // their room is open, PLAY is Rejoin room, the room's mode under it.
      const play = $("lobby-play");
      const member = !!view.host;
      const rejoin = member && !!view.partyRoom;
      play.hidden = member && !rejoin;
      play.classList.toggle("is-rejoin", rejoin);
      $("lobby-play-status").hidden = !play.hidden;
      if (play.hidden)
        setInner($("lobby-play-status-name"), escape(view.host!.name));
      setInner(
        $("lobby-play-word"),
        rejoin ? t("hub.party.rejoin") : t("hub.play"),
      );
      const mode = rejoin ? (view.partyRoomMode ?? null) : null;
      play.dataset.roomMode = mode ?? "";
      setInner(
        $("lobby-play-sub"),
        mode ? t(`hub.mode.${mode}`) : t("hub.play.sub"),
      );
      // "Choose a mode" under PLAY, unless PLAY goes straight in: a new
      // player's coached bot match. Rejoin's line names the room's mode.
      $("lobby-play-sub").hidden = rejoin
        ? !mode
        : member || (!!view.guide?.active && !view.guide.done.bot);
      pet.set(view.pet);
      // The middle of the stage: your fighter, or your party's leader.
      const host = view.host;
      const character = host?.character ?? view.character;
      const skin = host ? (host.skin ?? null) : wornSkin(view.character);
      const centreLook = host ? host.look : view.look;
      const look = lookData(centreLook);
      const key = `${host ? `host:${host.name}` : "me"}|${character}|${skin?.skin ?? ""}|${skin?.stage ?? 1}|${look}`;
      // Only your own fighter steps through the roster from here. The
      // arrows keep their place (not [hidden], which style.css takes out of
      // the nameplate's grid, pulling the name off the fighter's axis).
      for (const step of Array.from(
        layer.querySelectorAll<HTMLButtonElement>(".lobby-step"),
      )) {
        step.classList.toggle("is-waiting", !!host);
        step.disabled = !!host;
        if (host) step.setAttribute("aria-hidden", "true");
        else step.removeAttribute("aria-hidden");
      }
      // The leader's name takes the element pill's place (same height, so
      // the stage doesn't move on a short phone).
      // You lead: the same crown under your own fighter, "♛ You".
      const crown = host ? host.name : view.leading ? t("hub.seat.you") : "";
      const hostName = crown
        ? `${hostCrown({ cls: "lobby-crown" })}${escape(crown)}`
        : "";
      const hostEl = $("lobby-host-name");
      if (hostEl.innerHTML !== hostName) hostEl.innerHTML = hostName;
      // Your rank: not under a leader's fighter, where it would read as theirs.
      const rank = host ? null : (view.rank ?? null);
      const chipKey = rankChipKey(rank);
      if (chipKey !== rankKey) {
        rankKey = chipKey;
        const chip = $("lobby-rank-chip");
        chip.hidden = !rank;
        chip.innerHTML = rank ? rankChipMarkup(rank) : "";
        chip.style.setProperty("--rank", rank?.color ?? "");
        if (rank) chip.setAttribute("aria-label", rank.label);
        else chip.removeAttribute("aria-label");
      }
      // Your win streak against people (BOUNTY): from 2 in a row, and the
      // bounty on you from 3. Not under a leader's fighter.
      const streak = host ? 0 : (view.economy?.pvpStreak?.now ?? 0);
      const streakChip = $("lobby-streak-chip");
      streakChip.hidden = streak < 2;
      if (streak >= 2) {
        const text = t("hub.streak", { n: streak });
        if (streakChip.textContent !== text) streakChip.textContent = text;
        const b = bountyFor(streak);
        streakChip.classList.toggle("is-wanted", b.coins > 0);
        streakChip.title = b.coins
          ? t("hub.streak.bounty", {
              n: streak,
              coins: b.coins,
              shards: b.shards,
            })
          : t("hub.streak.soon", { n: streak });
      }
      layer.querySelector(".lobby-name")!.classList.toggle("is-host", !!crown);
      $("lobby-fighter").classList.toggle("is-host", !!host);
      $("lobby-fighter").classList.toggle("is-away", !!host?.away);
      $("lobby-fighter-tap").setAttribute(
        "aria-label",
        host
          ? t("hub.stage.pokeHost", { name: host.name })
          : t("hub.stage.poke"),
      );
      if (key !== artKey) {
        // A new fighter in the middle stirs the den (not the first one).
        if (artKey) stirDen($("lobby-den"));
        artKey = key;
        if (champion !== character) {
          champion = character;
          lastQuip = undefined;
          taps = [];
        }
        const fighter = CHARACTERS[character];
        const art = $("lobby-fighter-art");
        $("lobby-fighter").style.setProperty("--element", hex(fighter.color));
        // Its shadow lies where its feet stand (lobby.css .lobby-floor).
        $("lobby-fighter").style.setProperty(
          "--ground-shift",
          String(groundShift(character)),
        );
        // The look underneath draws with it on every screen; Poster on
        // the fighter's own things (ui-theme.ts).
        setUiElementColour(
          hex(fighter.color),
          POSTER_FIELD[character] ?? hex(fighter.color),
        );
        art.innerHTML = fighterStageArt(
          character,
          "lobby",
          host ? skin : undefined,
          centreLook ?? {},
        );
        art.dataset.previewChampion = character;
        art.dataset.previewItem = skin?.skin ?? "";
        art.dataset.previewStage = String(skin?.stage ?? 1);
        art.dataset.previewLook = look;
        $("lobby-fighter-name").textContent = fighter.name;
        $("lobby-fighter-element").innerHTML =
          `${elementIcon(fighter.element)}${elementName(fighter.element)}`;
        // Its element's own colour (ui/tokens.css --el-*), for the look
        // that marks the element (Poster: an element square for the icon).
        $("lobby-fighter-element").style.setProperty(
          "--el",
          `var(--el-${fighter.element.toLowerCase()})`,
        );
        art.classList.toggle("is-still", options.reduced);
        // New artwork: the rig re-attaches its canvas and poses the new look.
        if (rig) rig.update($("lobby-fighter"), "lobby");
        else mountRig();
      }
      // The party changed size: everyone glides to their new place.
      const count = 1 + Math.min(3, view.party.length);
      const before =
        stageCount && count !== stageCount && uiMotion() && !options.reduced
          ? standing()
          : undefined;
      // Only a seat whose friend (or look) changed is drawn again.
      for (let i = 0; i < 3; i++) {
        const member = view.party[i];
        const seatKey = JSON.stringify(member ?? null);
        if (seatKey === seatKeys[i]) continue;
        seatKeys[i] = seatKey;
        seatRigs[i]?.();
        seatRigs[i] = undefined;
        seatPets[i]?.destroy();
        seatPets[i] = undefined;
        const wrap = $(`lobby-slot-${i}`);
        wrap.innerHTML = slotMarkup(member, i);
        if (member) mountSeatRig(i);
        // Their pet beside them, as yours stands beside you.
        const petHost = wrap.querySelector<HTMLElement>(".lobby-seat-pet");
        if (petHost && lobbyPetSkin(member?.pet)) {
          seatPets[i] = mountLobbyPet(petHost);
          seatPets[i]!.set(member!.pet);
          seatPets[i]!.suspend(layer.classList.contains("is-covered"));
        }
        wrap.classList.toggle("has-pet", !!seatPets[i]);
      }
      // With friends the row makes room for each pet: a little more of it
      // on the left of everyone who has one (themes/poster/lobby-pet.css).
      const pets = (pet.shown ? 1 : 0) + seatPets.filter(Boolean).length;
      const row = layer.querySelector<HTMLElement>(".lobby-party")!;
      row.classList.toggle("has-pet", pets > 0);
      row.style.setProperty("--pets", String(pets));
      // Graphics may have changed since (Auto settling on Low elsewhere).
      syncGraphics();
      // Who just joined greets with their entrance: a friend in a seat, or
      // the leader in the middle when you join their party.
      for (const m of arrivals([host, ...view.party.slice(0, 3)])) {
        if (m === host) greetArrival(() => rig);
        else {
          const seat = view.party.indexOf(m);
          greetArrival(() =>
            seatKeys[seat] === JSON.stringify(m) ? seatRigs[seat] : undefined,
          );
        }
      }
      // One line (lineup()): you alone in the middle with the invite beside
      // you; with friends, everyone the same size, the invite at the open
      // end until the party is full. Friends can also invite from Friends.
      if (count !== stageCount) {
        const at = places();
        const order = lineup(count);
        for (const [name, el] of Object.entries(at)) {
          const i = order.indexOf(
            (/^\d$/.test(name) ? Number(name) : name) as (typeof order)[number],
          );
          el.hidden = i < 0;
          el.style.order = i < 0 ? "" : String(i);
        }
        layer.querySelector<HTMLElement>(".lobby-party")!.dataset.count =
          String(count);
        // The rail and the cards fold while friends share the stage.
        layer.classList.toggle("is-folded", count > 1);
        if (count < 2) unfold(null);
        // A friend joining stirs the den.
        if (stageCount && count > stageCount) stirDen($("lobby-den"));
        stageCount = count;
        // The camera dollies with the glide, measured before it starts.
        aimCamera();
        if (before) glide(before);
      }
      // In a party the nameplate folds away: the crown and name stand under
      // the middle fighter, as each friend's name stands under theirs.
      setInner(
        $("lobby-fighter-tag"),
        count > 1 && crown
          ? `${hostCrown({ cls: "lobby-crown" })}${escape(crown)}`
          : "",
      );
      // Low graphics: PLAY keeps its glow but stops its light sweep.
      layer.dataset.graphics = lowGraphics() ? "low" : "auto";
      // The den behind the party: its drawing loads the first time it shows
      // (lobby-dens/), and stands still on Low graphics. In a party it is
      // the leader's. (You change yours from the top bar: hub-scene.ts.)
      const denBox = $("lobby-den");
      denBox.classList.toggle("is-still", lowGraphics() || options.reduced);
      void showDen(denBox, view.den);
      // A den drawn while hidden learns where its pieces stand once seen.
      if (denBox.dataset.gusts !== denBox.dataset.den) placeGusts(denBox);
      // A camera that couldn't be measured (hidden, a battle) aims now.
      if (cameraDue && !layer.classList.contains("is-covered")) aimCamera();
      $("lobby-party-bar").hidden = view.partySize < 2;
      // A party that ends folds its ticket: the next one starts as a chip.
      if (view.partySize < 2 && partyOpen) setPartyOpen(false);
      $("lobby-party-size").textContent = t("hub.party.size", {
        n: view.partySize,
      });
      const faces = (view.partyFaces ?? [])
        .map(
          (f) =>
            `<span class="lobby-party-face${f.leader ? " is-leader" : ""}" title="${f.leader ? t("hub.party.faceLeader", { name: escape(f.name) }) : escape(f.name)}">${avatarImage(f.avatar)}</span>`,
        )
        .join("");
      setInner($("lobby-party-faces"), faces);
      setInner($("lobby-party-chip-faces"), faces);
      setInner($("lobby-party-chip-count"), `${view.partySize}/4`);
      partySizeNow = view.partySize;
      syncPartyChip();
      setInner($("lobby-party-count"), `${view.partySize}/4`);
      // In place (ui/patch.ts): updates come often (friends online, the
      // economy) and the cards' pictures and progress bars stay as they are.
      // A new player's guide takes the Journey card's place until it's done
      // or hidden (getting-started.ts); there is no room for a fourth card.
      const first = $("lobby-journey-card"),
        guide = view.guide?.active ? view.guide : undefined;
      first.dataset.lobbyAction = guide ? "guide" : "journey";
      first.classList.toggle("is-guide", !!guide);
      setInner(
        first,
        guide ? guideCard(guide) : journeyCard(view.economy?.journey),
      );
      setInner(
        $("lobby-missions-card"),
        missionsCard(view.economy, view.level),
      );
      $("lobby-missions-card").classList.toggle(
        "is-complete",
        missionsComplete(view.economy, view.level),
      );
      $("lobby-missions-card").classList.toggle(
        "is-locked",
        featureLocked("missions", view.level),
      );
      syncLocks(view);
      const badge = layer.querySelector<HTMLElement>(
        '[data-badge-for="friends"]',
      )!;
      badge.hidden = !view.friendRequests;
      badge.textContent = String(Math.min(99, view.friendRequests));
      const missions = view.economy?.missions ?? [];
      const left = missions.filter((m) => !m.done).length;
      const missionBadge = layer.querySelector<HTMLElement>(
        '[data-badge-for="missions"]',
      )!;
      // A plain red dot, no count: missions come back every day, so a
      // number would sit there all day and teach players to skip red. It
      // also says today's gift is waiting on top of Missions.
      missionBadge.hidden =
        ((!missions.length || !left) && !view.giftWaiting) ||
        featureLocked("missions", view.level);
      missionBadge.classList.add("is-dot");
      // The Spire, once open: its card above Missions (a shortcut past the
      // Raid Hub), glowing with a dot on Raids while something is new.
      const spire = view.spire ?? null;
      const spireCardEl = $("lobby-spire-card");
      spireCardEl.hidden = !spire;
      $("lobby-spire-tab").hidden = !spire;
      spireCardEl.classList.toggle("is-new", !!spire?.fresh);
      layer.classList.toggle("has-spire", !!spire);
      if (spire) setInner($("lobby-spire-text"), spireCard(spire));
      fitSoon();
      const raidBadge = layer.querySelector<HTMLElement>(
        '[data-badge-for="raids"]',
      )!;
      raidBadge.hidden = !spire?.fresh || featureLocked("raids", view.level);
      raidBadge.classList.add("is-new");
    },
    close(options = {}) {
      closed = true;
      clearInterval(goldenTimer);
      for (const timer of greetTimers) clearTimeout(timer);
      greetTimers.clear();
      arrived();
      cancelAnimationFrame(revealFrame);
      releaseParkedLobbyRig();
      // Only a rig already drawn: one still loading would go on painting
      // the fighter's parts while the Plaza starts, for nothing.
      if (
        rig &&
        options.park &&
        artKey &&
        !lowGraphics() &&
        $("lobby-fighter-art").classList.contains("is-ready")
      ) {
        rig.suspend(true);
        parked = { rig, key: artKey };
      } else rig?.();
      rig = undefined;
      pet.destroy();
      for (const seatPet of seatPets.splice(0)) seatPet?.destroy();
      for (const seat of seatRigs.splice(0)) seat?.();
      clearTimeout(bubbleTimer);
      clearTimeout(hopTimer);
      clearTimeout(armTimer);
      coverWatch.disconnect();
      document.removeEventListener("pointerdown", onTapDown, true);
      document.removeEventListener("pointerdown", onPartyOutside, true);
      clearTimeout(denTimer);
      unwatchGlint();
      unwatchSpireGlint();
      setPerfSource("lobby", undefined);
      document.removeEventListener("ea-graphics-change", syncGraphics);
      document.removeEventListener(UI_THEME_EVENT, fitSoon);
      cancelAnimationFrame(fitFrame);
      removeEventListener("resize", fitSoon);
      layer.removeEventListener("keydown", onKey);
      layer.remove();
      document.body.classList.remove("hub-screen");
    },
  };
}

/**
 * How long the den rests after a tap off the stage or a screen closing: it
 * moves for a player who lingers in the Lobby (waiting for a party, looking
 * around), not between the taps of one going from screen to screen.
 */
const DEN_SETTLE_MS = 10_000;
/**
 * How long the den rests as a sheet opens over it: its entrance and first
 * fill (panel-open-budget.spec.ts counts the 1.5 s after the tap), then it
 * moves under the sheet like the fighter.
 */
const SHEET_SETTLE_MS = 2_000;
/** The den picker's sheet (lobby-den-picker.ts): the den never rests under it. */
const DEN_PICKER = "den-picker";
/** Time left as h:mm (whole minutes, rounded up). */
export function goldenClock(ms: number) {
  const minutes = Math.max(1, Math.ceil(ms / 60_000));
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}
