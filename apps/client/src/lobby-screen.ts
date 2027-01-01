import { rankChipKey, rankChipMarkup, type RankChip } from "./rank-chip";
import { setSpireBadge } from "./spire/badge";
import { hostCrown } from "./host-crown";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  seasonRules,
  sparkLeft,
  type Journey,
} from "../../../packages/shared/src/journey";
import { bountyFor, type Economy } from "../../../packages/shared/src/shop";
import type { RaidLoadout } from "../../../packages/shared/src/raid";
import { buttonIcon, iconLabel, menuIcon } from "./menu-icons";
import { fighterStageArt, wornSkin } from "./fighter-selection";
import { LOBBY_FLOOR_Y } from "./ground";
import { lowGraphics } from "./graphics-quality";
import { reducedMotion, reducedMotionQuery } from "./reduced-motion";
import { wakeGlint, watchGlint } from "./glint";
import type { PreparedLook, ShopPreviewHandle } from "./shop-preview";
import { rosterStep } from "./lobby-selection";
import { setHudAttribute, setHudHidden, setHudText } from "./hud-dom";
import { landing } from "./animation/move-rise";
import {
  fighterMoveMs,
  playedEffect,
  playedScenes,
  playedSlot,
} from "./lobby/fighter-move";
import { mountSpeechBubble } from "./lobby/speech-bubble";
import { pickQuip, type QuipMove } from "./lobby-quips";
import { elementIcon } from "./element-icons";
import {
  GOLDEN_HOUR,
  goldenHour,
} from "../../../packages/shared/src/golden-hour";
import "./lobby.css";
import { DUR, EASE_OUT, fadeIn, uiMotion } from "./ui/motion";
import { setInner } from "./ui/patch";
import { syncStoryCard } from "./story/intro/lobby-card";
import type { StoryNow } from "./story/intro/story-now";
import { avatarImage } from "./portraits";
import { openHubPanelNow } from "./ui/hub-panel";
import { guideCard, guideStar, type GuideView } from "./getting-started";
import { setPerfSource } from "./perf-hud";
import { setUiElementColour } from "./ui-theme";
import {
  featureLocked,
  lockBadge,
  lockedLabel,
  type Feature,
} from "./feature-unlocks";
import { t } from "./i18n";
import { elementName } from "./ui/components";
import { aimDen, placeGusts, showDen, stirDen } from "./lobby-dens";
import { fadeInByFrames } from "./lobby/frame-fade";
import { mountStageAside } from "./lobby/stage-aside";
import { frameScene, stepBack } from "./lobby/scene-framing";
import { mountStillStage, stageIsStill } from "./lobby/still-stage";
import { ownScene } from "./skins/own-scene";
import { viewportSize } from "./viewport-size";
import { STILL_PIECE_S } from "./skins/still-piece";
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
 * right, the menu rail on the left and the Journey's star in the top-right
 * corner (a new player's Getting started card in its place). The walkable world is the Plaza tab; see hub-scene.ts.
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
 * The picked mode is this device's, not the account's: a new account on a
 * phone that played before still gets its Easy bot first (owner, 20 Dec
 * 2026: a new account's PLAY went to Quick Match's countdown).
 */
export function savedLobbyMode(firstMatchDone = false): LobbyMode {
  if (!firstMatchDone) return "bot-easy";
  return chosenLobbyMode() ?? "quick";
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
 * item 5). Rooms nobody can fill are left out: Free-for-all needs three;
 * Quick Match is for one player. The mode PLAY has now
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
  // "Bots fill in"). A party of two or more plays 2v2 in its own room, bots
  // on the other side (6 Dec 2026); Free-for-all needs three.
  if (mode === "teams") return true;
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
  | "story"
  | "more-play";
/** The corner's entrance (the star, the guide card), by keyframes name
 * (themes/poster/lobby.css). */
const CARD_ENTRANCE = new Set([
  "poster-card-in",
  "poster-card-pop",
  "poster-card-fill",
]);
/**
 * Six at most, so each is a finger (44 pt) tall on every phone. The
 * Wardrobe sits under the Shop (owner, 16 Dec): the Shop sells, the
 * Wardrobe holds what you own (your outfit and My Pets). The Journey has
 * its star in the Lobby's top-right corner at every size.
 */
export const RAIL: [LobbyAction, string, Parameters<typeof menuIcon>[0]][] = [
  ["fighters", t("hub.rail.fighters"), "user"],
  ["shop", t("hub.rail.shop"), "shop"],
  ["wardrobe", t("hub.rail.wardrobe"), "wardrobe"],
  ["missions", t("hub.rail.missions"), "missions"],
  ["ranks", t("hub.rail.ranks"), "leaderboard"],
  ["friends", t("hub.rail.friends"), "friends"],
];

/** The rail buttons and modes that open by level (feature-unlocks.ts). */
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
  /** No stepping through the roster yet (the training match is due). */
  oneFighter?: boolean;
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
  /**
   * The party is open to everyone in Rooms (docs/rooms.md): its bar shows
   * even while you are alone in it, and says so.
   */
  partyListed?: boolean;
  /** The party's members as themselves (avatars), for its bar. */
  partyFaces?: { name: string; avatar: string | null; leader: boolean }[];
  economy?: Economy;
  /** Today's daily gift is there to claim (on top of Missions). */
  giftWaiting?: boolean;
  /** Your equipped raid look (colours, aura...), shown on your fighter. */
  look?: RaidLoadout;
  /** Friend requests waiting for an answer. */
  friendRequests: number;
  /** The Wardrobe holds something not looked at yet (new-marks/new-items.ts). */
  wardrobeNew?: boolean;
  /** Getting started, for a new player: in the Journey star's place. */
  guide?: GuideView;
  /** Where you are in the story: its card under the star. None while story
   *  mode doesn't show to you (story/intro/my-moment.ts). */
  story?: StoryNow;
  /**
   * Your level, for the features that open by level (feature-unlocks.ts);
   * undefined while the account loads: nothing shows locked meanwhile.
   */
  level?: number;
  /** A new player's next bot match is this short (INTRO_ROUNDS), if it is. */
  introRounds?: number;
  /** Your rank, beside the element pill (rank-chip.ts); null: none yet. */
  rank?: RankChip | null;
  /** Your highest Spire floor, beside the rank (spire/badge.ts); 0: none. */
  spireFloor?: number;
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
  /** Something your fighter says once, on the next tap, in a quip's place. */
  newsLine?(): string | undefined;
  /** Whether this champion is your friend in the story: it says more. */
  isFriend?(champion: CharacterId): boolean;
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
/** The still fighter of a seat, in its friend's skin and look. */
const seatArt = (member: LobbyPartyMember, seat: number) =>
  fighterStageArt(
    member.character,
    `lobby-seat-${seat}`,
    member.skin ?? null,
    member.look ?? {},
    LOBBY_FLOOR_Y,
  );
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
  return `<figure class="lobby-member${member.you ? " is-you" : ""}${member.away ? " is-away" : ""}" style="--element:${hex(CHARACTERS[member.character].color)}" aria-label="${label}"><div class="lobby-member-art fighter-rig-stage" data-preview-champion="${member.character}" data-preview-item="${escape(skin?.skin ?? "")}" data-preview-stage="${skin?.stage ?? 1}" data-preview-look="${lookData(member.look)}" data-preview-action="idle"><span class="lobby-seat-pet" aria-hidden="true"></span>${seatArt(member, seat)}</div><span class="lobby-podium" aria-hidden="true"></span>${tap}<figcaption>${member.leader ? hostCrown({ cls: "lobby-crown" }) : ""}${member.you ? t("hub.seat.you") : escape(member.name)}${member.away ? `<small class="lobby-away">· ${t("hub.seat.reconnecting")}</small>` : ""}${readyMark(member.ready)}</figcaption></figure>`;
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
/**
 * The Journey's star in the top-right corner (owner, 9 Dec: the Journey
 * card folded into a small button, so the den shows behind the stage):
 * the season tier as "12/20" over a thin bar, and "×2" on its corner while
 * today's Daily Spark still doubles XP. Its label says it all in words.
 */
export function journeyStar(j: Journey | undefined) {
  if (!j)
    return {
      html: `<i class="lobby-star-icon" aria-hidden="true"></i>`,
      label: t("hub.journey"),
      spark: 0,
    };
  const rules = seasonRules(j.season),
    tier = Math.min(rules.tiers, Math.floor(j.season.xp / rules.tierXp)),
    into = tier >= rules.tiers ? rules.tierXp : j.season.xp % rules.tierXp,
    spark = sparkLeft(j);
  return {
    html: `<i class="lobby-star-icon" aria-hidden="true"></i><b class="lobby-star-tier">${tier}/${rules.tiers}</b><progress max="${rules.tierXp}" value="${into}" aria-hidden="true"></progress>${spark ? `<i class="lobby-star-spark" aria-hidden="true">×2</i>` : ""}`,
    label: `${t("hub.journey")} · ${t("hub.journey.tier", { tier, tiers: rules.tiers })}${spark ? ` · ${t("hub.journey.spark", { xp: spark })}` : ""}`,
    spark,
  };
}

export function openLobby(options: LobbyOptions): LobbyHandle {
  const layer = document.createElement("div");
  layer.className = "lobby-layer";
  // One screen that never scrolls; but overflow: hidden still lets
  // scrollIntoView move it (a card brought into view), which left the whole
  // Lobby up under the header. Put it back. (overflow: clip would stop it
  // too, but lazy pictures in a panel then never load.) This runs a frame
  // after the scroll, so it is only the net: nothing may reach past the
  // layer in the first place (the fighter's canvas did: lobby.css,
  // `contain: layout`; tests/visual/lobby-no-scroll.spec.ts).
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
  /** Draws the centre's still fighter, for the graphics level as it is. */
  let drawStill: (() => void) | undefined;
  /** The rank chip as drawn (rankChipKey). */
  let rankKey = "";
  // The selected fighter moves with the same live rig as the Fighters roster
  // (shop-preview.ts, "selection" framing) over its still artwork. Low
  // graphics keeps the still artwork, as in the Plaza.
  let rig: ShopPreviewHandle | undefined;
  /** The looks one arrow away from your fighter, made ahead by the rig
   *  (shop-preview.ts prepare); none under a leader's fighter. */
  let neighbours: PreparedLook[] = [];
  let rigLoading = false;
  let closed = false;
  /** Each seat's live rig, and what it shows. */
  const seatRigs: (ShopPreviewHandle | undefined)[] = [];
  /** Each seat's pet (pets/lobby-pet.ts), beside the friend there. */
  const seatPets: (LobbyPetHandle | undefined)[] = [];
  const seatKeys: (string | undefined)[] = [];
  /** Who sits there, from what the seat was drawn for. */
  const seatMember = (seat: number) =>
    JSON.parse(seatKeys[seat] ?? "null") as LobbyPartyMember | null;
  layer.innerHTML = `<div class="lobby-backdrop" aria-hidden="true"><div class="den-art" id="lobby-den"></div></div>
<nav class="lobby-rail" aria-label="${t("hub.rail.aria")}">${RAIL.map(
    ([id, label, icon]) =>
      `<button type="button" data-lobby-action="${id}" title="${label}" aria-label="${label}"><i class="lobby-rail-icon">${menuIcon(icon)}<i class="lobby-badge" data-badge-for="${id}" hidden></i></i><span>${label}</span></button>`,
  ).join("")}</nav>
<i class="lobby-menu-edge" aria-hidden="true"></i>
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
    <div class="lobby-name"><h2 id="lobby-fighter-name"></h2><span class="lobby-name-tags"><span class="element-pill" id="lobby-fighter-element"></span><small class="lobby-host-name" id="lobby-host-name"></small><span class="lobby-rank-chip" id="lobby-rank-chip" role="img" hidden></span><span class="spire-badge" id="lobby-spire-badge" role="img" hidden></span><span class="lobby-streak-chip" id="lobby-streak-chip" hidden></span></span></div>
    <button type="button" class="lobby-step" data-lobby-step="1" aria-label="${t("hub.stage.next")}">›</button>
  </div>
</section>
<aside class="lobby-cards" aria-label="${t("hub.cards.aria")}">
  <button type="button" class="lobby-star" data-lobby-action="journey" id="lobby-journey"></button>
  <button type="button" class="lobby-card is-guide" data-lobby-action="guide" id="lobby-guide" hidden></button>
</aside>
<button type="button" class="lobby-fold-scrim" id="lobby-fold-scrim" aria-label="${t("hub.fold.close")}" tabindex="-1"></button>
<div class="lobby-play">
  <p class="lobby-golden" id="lobby-golden" role="status" title="${t("hub.golden.title")}" hidden></p>
  <button type="button" class="lobby-play-button" id="lobby-play"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.6v12.8a1.1 1.1 0 0 0 1.7.93l10-6.4a1.1 1.1 0 0 0 0-1.86l-10-6.4A1.1 1.1 0 0 0 8 5.6z"/></svg><span class="lobby-play-label"><b id="lobby-play-word">${t("hub.play")}</b><small class="lobby-play-sub" id="lobby-play-sub">${t("hub.play.sub")}</small></span></button><div class="lobby-play-status" id="lobby-play-status" role="status" hidden><b id="lobby-play-status-name"></b><small>${t("hub.play.picking")}</small></div>
</div>`;
  document.body.append(layer);
  // Each hub scene (Lobby, Plaza) fades in as you switch to it.
  fadeIn([layer], 260);
  // The corner's entrance (slide in, stickers pop, bars fill:
  // themes/poster/lobby.css) plays as the Lobby arrives: at login, and back
  // from the Plaza or a match, which build it anew. Not again when a screen
  // that hid the corner closes (a sheet on a phone takes them out of the
  // page, and a CSS animation starts over when its element comes back):
  // .lobby-arriving goes once the entrance has played (owner, 2 Dec 2026).
  layer.classList.add("lobby-arriving");
  const cardsColumn = layer.querySelector<HTMLElement>(".lobby-cards")!;
  const cardsArrived = () => {
    if (closed) return;
    if (typeof cardsColumn.getAnimations !== "function")
      return layer.classList.remove("lobby-arriving");
    // Still to finish (a card shown meanwhile has its own).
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
  // After the first update has filled the corner in.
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
  /** Whether the sticker shows (unknown until the first look). */
  let goldenShown: boolean | undefined;
  const showGolden = () => {
    const now = Date.now(),
      g = goldenHour(now),
      left = (g.on ? g.endsAt! : g.nextAt!) - now,
      show = g.on || left <= GOLDEN_HOUR.soonHours * 3_600_000;
    goldenEl.hidden = !show;
    // In a party the sticker takes a band of its own over PLAY (the
    // folded row has the party ticket beside PLAY: lobby-party.css).
    layer.classList.toggle("has-golden", show);
    // The band moves the party's row: the den's camera follows the feet.
    if (goldenShown !== undefined && goldenShown !== show) aimSoon();
    goldenShown = show;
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
  /** The rail is folded: a party stands on the stage. */
  const folded = () =>
    layer.classList.contains("is-folded") &&
    !layer.classList.contains("has-panel");
  /** Open the folded rail over the stage, or fold it again. */
  const unfold = (side: "rail" | null) => {
    layer.classList.toggle("is-rail-open", side === "rail");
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
        // Its middle, which the glide scales about.
        at.set(el, {
          x: r.left + r.width / 2,
          y: r.top + r.height / 2,
          h: r.height,
        });
    }
    return at;
  };
  /**
   * Aim the den's camera at the party (lobby-dens/camera.ts): measured once
   * when the stage changes (its party, its size, what lifts it), never per
   * frame, and never while a battle runs or the Lobby is hidden (cameraDue:
   * the next update aims it).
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
  const leftOf = (el: HTMLElement) => {
    let x = 0;
    for (
      let e: Element | null = el;
      e instanceof HTMLElement;
      e = e.offsetParent
    )
      x += e.offsetLeft;
    return x;
  };
  /**
   * Where the party stands across the den's box, px from its left: its
   * bodies (a fighter's frame less 12% each side: the dojo's petals keep
   * clear of them, camera.ts denView) and the middle between the outermost
   * feet. Read through offsets, so a glide still running (a transform)
   * counts where it ends.
   */
  const partyAcross = (denBox: HTMLElement) => {
    const at = leftOf(denBox);
    const bodies: number[] = [],
      feet: number[] = [];
    for (const el of Array.from(
      layer.querySelectorAll<HTMLElement>(
        ".lobby-party > :is(.lobby-fighter, .lobby-slot-wrap:not(.lobby-invite)):not([hidden])",
      ),
    )) {
      const shadow = el.querySelector<HTMLElement>(
        ".lobby-floor, .lobby-podium",
      );
      if (!el.offsetWidth || !shadow) continue;
      const x = leftOf(el) - at;
      bodies.push(x + el.offsetWidth * 0.12, x + el.offsetWidth * 0.88);
      // Its `left` is its middle: a transform centres it (lobby.css).
      feet.push(leftOf(shadow) - at);
    }
    if (!feet.length) return null;
    return {
      feet: (Math.min(...feet) + Math.max(...feet)) / 2,
      party: { l: Math.min(...bodies), r: Math.max(...bodies) },
    };
  };
  /** `glide`: the fighters glide to their new places, and the room too. */
  const aimCamera = (glide = false) => {
    cancelAnimationFrame(cameraFrame);
    cameraFrame = 0;
    cameraDue = true;
    // Never a layout read in a battle: the next update after it aims.
    if (document.body.classList.contains("battle-active")) return;
    const denBox = $("lobby-den");
    const w = denBox.offsetWidth,
      h = denBox.offsetHeight;
    // The middle fighter's shadow: its centre is how deep everyone stands.
    const floor = layer.querySelector<HTMLElement>(
      "#lobby-fighter > .lobby-floor",
    );
    if (!w || !h || !floor?.offsetHeight) return;
    const across = partyAcross(denBox);
    if (!across) return;
    cameraDue = false;
    aimDen(
      denBox,
      {
        w,
        h,
        count: stageCount,
        feet: {
          x: across.feet,
          y: topOf(floor) + floor.offsetHeight / 2 - topOf(denBox),
        },
        party: across.party,
      },
      glide,
    );
  };
  /** Settles when everyone stands still again after the last glide. */
  let gliding: Promise<unknown> = Promise.resolve();
  /** Glide everyone from where they stood; a newcomer pops in. */
  const glide = (
    before: Map<HTMLElement, { x: number; y: number; h: number }>,
  ) => {
    const after = standing(true);
    const moves: Animation[] = [];
    const move = (el: HTMLElement, ...how: Parameters<Element["animate"]>) =>
      moves.push(el.animate(...how));
    for (const [el, now] of after) {
      const was = before.get(el);
      if (!was) {
        move(
          el,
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
      move(
        el,
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${k})` },
          { transform: "none" },
        ],
        { duration: DUR.glide + 40, easing: EASE_OUT },
      );
    }
    gliding = Promise.allSettled(moves.map((one) => one.finished));
  };
  const speech = mountSpeechBubble(layer, () => rig?.inkTop());
  /** The champion on the stage now. */
  let champion: CharacterId | undefined;
  /** What it wears: your look, or your leader's while they stand there. */
  let centreWears: RaidLoadout | undefined;
  let centreSkin: string | undefined;
  const stageAside = mountStageAside(
    layer,
    document.getElementById("hub-scenes"),
  );
  const stillStage = mountStillStage();
  /** The middle fighter's still scenes, for its look and the settings now. */
  const dressStill = () => {
    if (champion)
      stillStage.dress($("lobby-fighter"), champion, centreWears, centreSkin);
  };
  reducedMotionQuery.addEventListener("change", dressStill);
  let lastQuip: string | undefined;
  /** Recent taps on the fighter: four within three seconds is a poke. */
  let taps: number[] = [];
  /** When the move a tap started ends; a tap before then only talks. */
  let movingUntil = 0;
  let hopTimer: ReturnType<typeof setTimeout> | undefined;
  /** What the middle fighter plays as it makes this move. */
  const middleScenes = (move: QuipMove) => {
    const slot = playedSlot(move);
    return slot
      ? playedScenes(slot, playedEffect(move, centreWears), centreSkin)
      : [];
  };
  /** A tapped fighter's entrance or victory where nothing moves: its still
   *  version. False when this move brings none. */
  const showStill = (move: QuipMove, now: number) => {
    const slot = playedSlot(move);
    if (!slot || !stageIsStill()) return false;
    const plays = stillStage.play(slot, (at, { tabsGo }) => {
      for (const { id, held } of middleScenes(move))
        stageAside.makeWay(id, at, { held });
      if (tabsGo) stageAside.tabsGo(STILL_PIECE_S[slot]);
    });
    if (plays) movingUntil = now + STILL_PIECE_S[slot] * 1000;
    return plays;
  };
  /** A tap on your fighter: it moves and says something. */
  const poke = () => {
    if (!champion) return;
    stageAside.tapped();
    const now = performance.now();
    taps = [...taps.filter((t) => now - t < 3000), now];
    const quip = pickQuip(
      champion,
      lastQuip,
      taps.length >= 4,
      Math.random,
      options.isFriend?.(champion),
    );
    lastQuip = quip.text;
    const line = options.newsLine?.() ?? quip.text;
    const say = () =>
      speech.say(line, Math.min(4200, Math.max(2600, 1600 + line.length * 50)));
    if (now < movingUntil) return say();
    const still = showStill(quip.move, now);
    if (options.reduced || reducedMotion()) return say();
    const effect = playedEffect(quip.move, centreWears),
      slot = playedSlot(quip.move),
      own = slot && ownScene(slot, centreSkin, effect),
      ms = fighterMoveMs(quip.move, effect, own),
      // Where it stands at rest, before the camera moves.
      at = rig?.stagePoint(),
      framing =
        own &&
        at &&
        frameScene(own, at, {
          screen: viewportSize().width,
          yours: true,
          camera: true,
        });
    if (!still) movingUntil = now + ms;
    // Its pet joins in: a hop, a cheer once you keep poking.
    pet.play(taps.length >= 4 ? "cheer" : "hop");
    // The live rig plays the move; the still artwork (Low graphics, or
    // before the rig is ready) hops.
    if (rig?.play(quip.move, ms, framing?.size)) {
      const down = landing(
        quip.move,
        champion,
        centreWears?.victory,
        ms / 1000,
      );
      speech.leap({
        // A scene of its skin's own plays to its end before the line comes:
        // the bubble hung over its best moment.
        lands: (own?.length ?? down.at) * 1000,
        ends: ms,
        rise: down.rise * (at?.unit ?? 0),
        clock: rig.clock,
      });
      if (at) {
        for (const { id } of middleScenes(quip.move))
          stageAside.makeWay(id, at, { clock: rig.clock });
        if (own && framing) {
          stepBack($("lobby-fighter"), at, framing, own.length, rig.clock);
          if (framing.tabsGo) stageAside.tabsGo(own.length, rig.clock);
        }
      }
      return say();
    }
    say();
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
    // A party on the stage folds the rail (CSS: is-folded). A tap on the
    // folded strip opens the whole rail over the stage, with no slide
    // (owner, 4 Dec); the scrim, or using the rail, folds it again.
    if (folded()) {
      if (target.closest("#lobby-fold-scrim")) return unfold(null);
      if (
        target.closest(".lobby-rail") &&
        !layer.classList.contains("is-rail-open")
      )
        return unfold("rail");
      if (target.closest(".lobby-rail")) unfold(null);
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
    if (event.key === "Escape" && layer.classList.contains("is-rail-open")) {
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
      // A story comic too (story/comic/), over the whole screen.
      "dialog[open], .home-drawer:not([hidden]), .ui-panel:not(.ui-sheet, [data-ui-leaving]), .play-modes, .rooms-screen, .story-comic",
    );
    layer.classList.toggle("is-covered", covered);
    // The den (lobby-dens.css): it moves whenever any of it can be seen,
    // under sheets, panels and dialogs, and while they open and close, and
    // pauses only where the Lobby is hidden whole, under a full-screen
    // layer (LOBBY_HIDERS). From the frame that layer starts to leave, it
    // moves again (owner, 10 Dec: "cứ cho animation chạy nền trừ khi qua
    // plaza hoặc vô toàn màn hình như mode ... lúc ra khỏi toàn màn hình
    // thì animation phải được hoạt động tiếp ngay lập tức"). It used to
    // rest 10 s after every screen and every tap off the stage, which
    // read as broken.
    layer.classList.toggle("is-away", !!document.querySelector(AWAY));
    layer.classList.toggle(
      "has-panel",
      !!document.querySelector(
        `.ui-panel:not([data-ui-leaving], #${DEN_PICKER})`,
      ),
    );
    // A screen over or beside the stage: the menu and INVITE are back for it.
    if (covered || layer.classList.contains("has-panel")) stageAside.back();
    // A screen opened while the corner was still coming in (a tap on
    // the rail right after a match) hides them: their entrance ends there,
    // so it doesn't play out when the screen closes.
    if (cardsColumn.hasAttribute("data-ui-covered"))
      layer.classList.remove("lobby-arriving");
    rig?.suspend(covered);
    stillStage.suspend(covered);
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
   * A friend's entrance as they arrive, once the row has made room: their rig
   * plays the greeting ("wave"), which bursts their equipped entrance and
   * their skin's flourish (animation/rig.ts), once. Their rig loads after the
   * seat is drawn, so this waits for it (up to 20 s: a slow phone loads three
   * friends at once). Low graphics (still artwork, no rig) and Reduce motion
   * (a still rig) show the still version of both (lobby/still-stage.ts).
   * INVITE makes way for either.
   */
  const greetTimers = new Set<ReturnType<typeof setTimeout>>();
  const greetArrival = (
    m: LobbyPartyMember,
    seat: number,
    inMiddle: boolean,
  ) => {
    const entrance = m.look?.entrance,
      scenes = playedScenes("entrance", entrance, m.skin?.skin);
    if (stageIsStill()) {
      stillStage.arrive(
        inMiddle ? $("lobby-fighter") : $(`lobby-slot-${seat}`),
        m.character,
        { id: entrance, skin: m.skin?.skin },
        gliding,
        (at) => {
          for (const { id, held } of scenes)
            stageAside.friendArrives(id, at, { held });
        },
      );
      return;
    }
    const key = JSON.stringify(m),
      started = performance.now();
    const attempt = () => {
      if (closed || lowGraphics() || options.reduced || reducedMotion()) return;
      const live = inMiddle
        ? rig
        : seatKeys[seat] === key
          ? seatRigs[seat]
          : undefined;
      const own = ownScene("entrance", m.skin?.skin, entrance),
        at = live?.stagePoint(),
        size =
          own &&
          at &&
          frameScene(own, at, {
            screen: viewportSize().width,
            yours: false,
            camera: false,
          }).size;
      if (live?.play("wave", ARRIVAL_GREET_MS, size)) {
        if (at)
          for (const { id } of scenes)
            stageAside.friendArrives(id, at, { clock: live.clock });
        return;
      }
      if (performance.now() - started > 20_000) return;
      const timer = setTimeout(() => {
        greetTimers.delete(timer);
        attempt();
      }, 150);
      greetTimers.add(timer);
    };
    void gliding.then(attempt);
  };
  /**
   * Your fighter appears once, already moving: while the live rig is on its
   * way (back from a battle, the Lobby is built again) the still artwork
   * stays hidden instead of showing and then being swapped for the rig in
   * a slightly different pose (docs/loading-screens.md). Never for long:
   * past ARRIVE_MS the still artwork shows, as on Low graphics, and the
   * rig fades in over it when it is ready (swapToRig), never popping in.
   */
  let arriveTimer: ReturnType<typeof setTimeout> | undefined;
  let arriveWatch: MutationObserver | undefined;
  let stopReveal = () => {};
  let stopSwap = () => {};
  const arrived = () => {
    clearTimeout(arriveTimer);
    arriveWatch?.disconnect();
    arriveWatch = undefined;
    const art = layer.querySelector<HTMLElement>("#lobby-fighter-art");
    if (!art?.classList.contains("is-arriving")) return;
    art.classList.remove("is-arriving");
    // The still artwork shows: the rig, still on its way, swaps in softly.
    if (!closed && !art.classList.contains("is-ready")) watchForRig(art);
    if (closed || !uiMotion()) return;
    reveal(art);
  };
  /** Once the live rig is ready over the still artwork, fade it in. */
  const watchForRig = (art: HTMLElement) => {
    arriveWatch = new MutationObserver(() => {
      if (!art.classList.contains("is-ready")) return;
      arriveWatch?.disconnect();
      arriveWatch = undefined;
      if (!closed && uiMotion()) swapToRig(art);
    });
    arriveWatch.observe(art, { attributes: true, attributeFilter: ["class"] });
  };
  /**
   * The rig fades in over the still artwork (owner, 16 Dec 2026: effects
   * fade, never blink): the still stays drawn under it (.is-swapping) while
   * the rig's canvas comes up, paced by frames as reveal() is, then steps
   * aside as it does once the rig is ready.
   */
  const swapToRig = (art: HTMLElement) => {
    const canvas = art.querySelector<HTMLCanvasElement>(":scope > canvas");
    if (!canvas) return;
    stopSwap();
    art.classList.add("is-swapping");
    stopSwap = fadeInByFrames({
      ms: REVEAL_MS,
      frames: REVEAL_FRAMES,
      apply: (opacity) => (canvas.style.opacity = opacity),
      live: () =>
        !closed && art.isConnected && art.classList.contains("is-ready"),
      done: () => {
        art.classList.remove("is-swapping");
        canvas.style.removeProperty("opacity");
      },
    });
  };
  /**
   * The fade-in, paced by frames drawn (fadeInByFrames): the live rig is
   * ready in the Lobby's busiest moment (the renderer booting, its first
   * poses painted), when a phone draws a frame every 100–250 ms.
   */
  const reveal = (art: HTMLElement) => {
    stopReveal();
    stopReveal = fadeInByFrames({
      ms: REVEAL_MS,
      frames: REVEAL_FRAMES,
      apply: (opacity) => (art.style.opacity = opacity),
      live: () => !closed && art.isConnected,
      done: () => art.style.removeProperty("opacity"),
    });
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
      rig.prepare(neighbours);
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
        // Dev builds: the visual tests play its moves (lobby-pet-layer.spec.ts).
        if (import.meta.env.DEV)
          (window as unknown as { __lobbyPreview?: unknown }).__lobbyPreview =
            rig;
        rig.suspend(layer.classList.contains("is-covered"));
        rig.prepare(neighbours);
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
    dressStill();
    if (lowGraphics()) {
      rig?.();
      rig = undefined;
      stillWhy = "Low graphics";
      // The stills now wear what the rigs drew (art/still-cosmetics.ts).
      drawStill?.();
      for (const [i, seat] of seatRigs.entries()) {
        seat?.();
        seatRigs[i] = undefined;
        const member = seatMember(i);
        const art = $(`lobby-slot-${i}`).querySelector(
          ".lobby-member-art > svg",
        );
        if (member && art) art.outerHTML = seatArt(member, i);
      }
      return;
    }
    if (!rig) mountRig();
    for (let i = 0; i < 3; i++)
      if (!seatRigs[i] && seatKeys[i] && seatKeys[i] !== "null")
        mountSeatRig(i);
  };
  document.addEventListener("ea-graphics-change", syncGraphics);
  /** A resize aims the den's camera again (measured once, next frame). */
  const aimSoon = () => {
    cameraDue = true;
    if (!cameraFrame) cameraFrame = requestAnimationFrame(() => aimCamera());
  };
  addEventListener("resize", aimSoon);
  // The Journey's star at its real size, for the party's row, which stands
  // beside the star or under it (themes/poster/lobby-party.css, "The
  // Journey's star"): its width follows the tier's digits and the text
  // size, so the stylesheet's own figures are only where it starts. Told
  // when the star's box changes, never measured per frame. A star out of
  // the page (a sheet over the Lobby on a phone) keeps its last size, so
  // the row doesn't move under the sheet.
  let starW = 0,
    starH = 0;
  const watchStar =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(([entry]) => {
          const box = entry?.borderBoxSize?.[0];
          const w = Math.ceil(box?.inlineSize ?? 0),
            h = Math.ceil(box?.blockSize ?? 0);
          if (!w || !h) return;
          // To the hundredth: the story's card is the star's very size
          // (themes/poster/story-card.css).
          layer.style.setProperty("--star-box-w", `${box!.inlineSize}px`);
          layer.style.setProperty("--star-box-h", `${box!.blockSize}px`);
          if (w === starW && h === starH) return;
          starW = w;
          starH = h;
          layer.style.setProperty("--star-w", `${w}px`);
          layer.style.setProperty("--star-h", `${h}px`);
          // The row may stand elsewhere now: the camera follows the feet.
          aimSoon();
        })
      : undefined;
  watchStar?.observe($("lobby-journey"));
  // Whatever else moves the feet (the text's size, a pet beside them, the
  // name plate's height) also resizes your fighter's frame. Told after the
  // page is laid out and before it is painted: measuring there costs no
  // layout of its own, and the room never shows a frame behind.
  const watchStage =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(() => {
          // (Before the first update nobody stands there yet.)
          if (stageCount) aimCamera();
        })
      : undefined;
  watchStage?.observe($("lobby-fighter"));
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
      setHudHidden(play, member && !rejoin);
      play.classList.toggle("is-rejoin", rejoin);
      setHudHidden($("lobby-play-status"), !play.hidden);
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
      setHudHidden(
        $("lobby-play-sub"),
        rejoin
          ? !mode
          : member || (!!view.guide?.active && !view.guide.done.bot),
      );
      pet.set(view.pet);
      // The middle of the stage: your fighter, or your party's leader.
      const host = view.host;
      const character = host?.character ?? view.character;
      const skin = host ? (host.skin ?? null) : wornSkin(view.character);
      const centreLook = host ? host.look : view.look;
      centreWears = centreLook;
      centreSkin = skin?.skin;
      const look = lookData(centreLook);
      const key = `${host ? `host:${host.name}` : "me"}|${character}|${skin?.skin ?? ""}|${skin?.stage ?? 1}|${look}`;
      // Only your own fighter steps through the roster from here. The
      // arrows keep their place (not [hidden], which style.css takes out of
      // the nameplate's grid, pulling the name off the fighter's axis).
      for (const step of Array.from(
        layer.querySelectorAll<HTMLButtonElement>(".lobby-step"),
      )) {
        const still = !!host || !!view.oneFighter;
        step.classList.toggle("is-waiting", still);
        step.disabled = still;
        if (still) step.setAttribute("aria-hidden", "true");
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
      // Your highest Spire floor, as the rank: yours, never the leader's.
      setSpireBadge($("lobby-spire-badge"), host ? 0 : (view.spireFloor ?? 0));
      // Your win streak against people (BOUNTY): from 2 in a row, and the
      // bounty on you from 3. Not under a leader's fighter.
      const streak = host ? 0 : (view.economy?.pvpStreak?.now ?? 0);
      const streakChip = $("lobby-streak-chip");
      setHudHidden(streakChip, streak < 2);
      // Four marks in a row: a small phone keeps the element's icon alone.
      streakChip.parentElement!.classList.toggle(
        "is-full",
        streak >= 2 && !!view.spireFloor,
      );
      if (streak >= 2) {
        setHudText(streakChip, t("hub.streak", { n: streak }));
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
        // The look underneath draws with it on every screen; Poster on
        // the fighter's own things (ui-theme.ts).
        setUiElementColour(
          hex(fighter.color),
          POSTER_FIELD[character] ?? hex(fighter.color),
        );
        // On the Lobby's floor line, where every shadow lies (ground.ts).
        drawStill = () => {
          art.innerHTML = fighterStageArt(
            character,
            "lobby",
            host ? skin : undefined,
            centreLook ?? {},
            LOBBY_FLOOR_Y,
          );
        };
        drawStill();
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
        // The arrows' next steps, made ahead so a switch only shows them.
        neighbours = host
          ? []
          : ([-1, 1] as const).map((d) => {
              const id = rosterStep(character, d);
              return { champion: id, skin: wornSkin(id) ?? null };
            });
        // New artwork: the rig re-attaches its canvas and poses the new look.
        if (rig) {
          rig.update($("lobby-fighter"), "lobby");
          rig.prepare(neighbours);
        } else mountRig();
      }
      // The party changed size, or the middle's aura came or went (it lifts
      // the stage clear of the name plate: themes/poster/lobby.css): everyone
      // glides to their new place.
      const count = 1 + Math.min(3, view.party.length);
      const resized = count !== stageCount;
      const row = layer.querySelector<HTMLElement>(".lobby-party")!;
      const aura = !!centreLook?.aura;
      const lifts = aura !== row.classList.contains("has-aura");
      const before =
        stageCount && (resized || lifts) && uiMotion() && !options.reduced
          ? standing(!resized)
          : undefined;
      row.classList.toggle("has-aura", aura);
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
      row.classList.toggle("has-pet", pets > 0);
      row.style.setProperty("--pets", String(pets));
      // Graphics may have changed since (Auto settling on Low elsewhere).
      syncGraphics();
      // One line (lineup()): you alone in the middle with the invite beside
      // you; with friends, everyone the same size, the invite at the open
      // end until the party is full. Friends can also invite from Friends.
      if (resized) {
        const at = places();
        const order = lineup(count);
        for (const [name, el] of Object.entries(at)) {
          const i = order.indexOf(
            (/^\d$/.test(name) ? Number(name) : name) as (typeof order)[number],
          );
          el.hidden = i < 0;
          el.style.order = i < 0 ? "" : String(i);
        }
        row.dataset.count = String(count);
        // The rail folds while friends share the stage (and
        // while your party waits in Rooms: below).
        layer.classList.toggle("is-folded", count > 1 || !!view.partyListed);
        if (count < 2 && !view.partyListed) unfold(null);
        // A friend joining stirs the den.
        if (stageCount && count > stageCount) stirDen($("lobby-den"));
        stageCount = count;
      }
      // The camera moves with the glide, measured before it starts.
      if (resized || lifts) aimCamera(!!before);
      if (before) glide(before);
      // Who just joined greets with their entrance: a friend in a seat, or
      // the leader in the middle when you join their party.
      for (const m of arrivals([host, ...view.party.slice(0, 3)]))
        greetArrival(m, view.party.indexOf(m), m === host);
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
      // A camera that couldn't be measured (hidden, a battle) aims now,
      // unless a frame is already on its way to aim it (aimSoon): measuring
      // here too made a fighter switch lay the page out inside the tap
      // (about 70 ms on a 4× slowed CPU, 15 Dec 2026).
      if (cameraDue && !cameraFrame && !layer.classList.contains("is-covered"))
        aimCamera();
      const partyShown = view.partySize > 1 || !!view.partyListed;
      // A party of one open to everyone has the party's bar, so the Lobby
      // folds as for any party: the bar's corner is the folded slab's. Two
      // or more fold with the stage (above), whose glide and camera wait for
      // the friends' seats: turning it here as well re-aimed the camera in
      // the middle of a friend's entrance and cut it at its canvas's edge.
      if (
        view.partySize < 2 &&
        layer.classList.contains("is-folded") !== partyShown
      ) {
        layer.classList.toggle("is-folded", partyShown);
        if (!partyShown) unfold(null);
        aimCamera();
      }
      setHudHidden($("lobby-party-bar"), !partyShown);
      $("lobby-party-bar").classList.toggle("is-listed", !!view.partyListed);
      // A party that ends folds its ticket: the next one starts as a chip.
      if (!partyShown && partyOpen) setPartyOpen(false);
      const sizeLine = t("hub.party.size", { n: view.partySize });
      setHudText(
        $("lobby-party-size"),
        view.partyListed ? `${sizeLine} · ${t("hub.party.listed")}` : sizeLine,
      );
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
      // economy) and the corner's bar stays as it is.
      // A new player's guide (getting-started.ts) takes the Journey's place
      // until it's done or hidden: a card that says the next step, and in
      // a party, where the stage needs the room, the corner button with
      // its flag and steps. The Journey's star otherwise.
      const guide = view.guide?.active ? view.guide : undefined;
      const corner = $("lobby-journey");
      const star = guide
        ? guideStar(guide)
        : journeyStar(view.economy?.journey);
      setHudAttribute(corner, "data-lobby-action", guide ? "guide" : "journey");
      corner.classList.toggle("is-guide", !!guide);
      corner.classList.toggle("has-spark", !!star.spark);
      if (corner.getAttribute("aria-label") !== star.label) {
        corner.setAttribute("aria-label", star.label);
        corner.title = star.label;
      }
      setInner(corner, star.html);
      const guideEl = $("lobby-guide");
      setHudHidden(guideEl, !guide);
      cardsColumn.classList.toggle("has-guide", !!guide);
      if (guide) setInner(guideEl, guideCard(guide));
      if (syncStoryCard(layer, cardsColumn, view.story)) aimSoon();
      syncLocks(view);
      const badge = layer.querySelector<HTMLElement>(
        '[data-badge-for="friends"]',
      )!;
      setHudHidden(badge, !view.friendRequests);
      setHudText(badge, String(Math.min(99, view.friendRequests)));
      const missions = view.economy?.missions ?? [];
      const left = missions.filter((m) => !m.done).length;
      const missionBadge = layer.querySelector<HTMLElement>(
        '[data-badge-for="missions"]',
      )!;
      // A plain red dot, no count: missions come back every day, so a
      // number would sit there all day and teach players to skip red. It
      // also says today's gift is waiting on top of Missions.
      setHudHidden(
        missionBadge,
        ((!missions.length || !left) && !view.giftWaiting) ||
          featureLocked("missions", view.level),
      );
      missionBadge.classList.add("is-dot");
      // The Wardrobe's quiet NEW mark (docs/new-marks.md). Once
      // shown it stays in place, unseen, so it fades out when it goes.
      const wardrobe = layer.querySelector<HTMLElement>(
        '.lobby-rail [data-lobby-action="wardrobe"]',
      )!;
      const news = wardrobe.querySelector<HTMLElement>(".lobby-badge")!;
      if (view.wardrobeNew) setHudHidden(news, false);
      news.classList.add("is-new", "way-new");
      news.classList.toggle("is-gone", !view.wardrobeNew);
      const name = t("hub.rail.wardrobe");
      setHudAttribute(
        wardrobe,
        "aria-label",
        view.wardrobeNew ? `${name}, ${t("fighters.new")}` : name,
      );
      aimSoon();
    },
    close(options = {}) {
      closed = true;
      clearInterval(goldenTimer);
      for (const timer of greetTimers) clearTimeout(timer);
      greetTimers.clear();
      arrived();
      stopReveal();
      stopSwap();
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
      speech.destroy();
      clearTimeout(hopTimer);
      stageAside.destroy();
      stillStage.destroy();
      reducedMotionQuery.removeEventListener("change", dressStill);
      clearTimeout(armTimer);
      coverWatch.disconnect();
      watchStar?.disconnect();
      watchStage?.disconnect();
      document.removeEventListener("pointerdown", onPartyOutside, true);
      unwatchGlint();
      setPerfSource("lobby", undefined);
      document.removeEventListener("ea-graphics-change", syncGraphics);
      removeEventListener("resize", aimSoon);
      layer.removeEventListener("keydown", onKey);
      layer.remove();
      document.body.classList.remove("hub-screen");
    },
  };
}

/**
 * The full-screen layers that hide the Lobby whole (PLAY's mode screen,
 * Rooms, Raids and the Spire, a story comic): the den pauses under them and nowhere else while the Lobby is
 * up. A new full-screen layer adds its selector here, and sets
 * `data-ui-leaving` on itself in the task it starts to leave in:
 * syncCovered hears of that attribute, and the den moves from that frame.
 */
export const LOBBY_HIDERS = [
  ".play-modes",
  ".rooms-screen",
  ".raid-screen",
  ".story-comic",
];
const AWAY = LOBBY_HIDERS.map(
  (layer) => `${layer}:not([data-ui-leaving])`,
).join(", ");
/** The den picker's sheet (lobby-den-picker.ts): no "has-panel" under it. */
const DEN_PICKER = "den-picker";
/** Time left as h:mm (whole minutes, rounded up). */
export function goldenClock(ms: number) {
  const minutes = Math.max(1, Math.ceil(ms / 60_000));
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}
