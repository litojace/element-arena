/**
 * PLAY's mode screen (owner, 5 Dec 2026): a tap on PLAY covers the Lobby
 * with every way to play, big and easy to tap, on a burst of colour rays.
 * The four PvP modes are the big cards, after the story's on Solo while
 * story mode is on; bots, practice, raids, the Spire and the rooms are the
 * row under them. A tap on a mode starts it: Quick
 * Match, 2v2 and Free-for-all go on to the pick room, Roulette goes
 * straight into the match with a random fighter.
 *
 * Solo | Party (owner, 6 Dec 2026, docs/play-modes.md): a switch at the
 * top, built like the Lobby's LOBBY | PLAZA, lists what you play alone or
 * with your party. It opens on Party when you are in one, Solo otherwise;
 * no question first. Alone on Party: invite friends. In a party on Solo:
 * one line and a red Leave, not a wall of greyed tiles.
 *
 * Markup and its few events only: main.ts says what each choice does
 * (lobbyPlay). Styles: themes/poster/play-modes.css.
 */
import { CHARACTERS, FIGHTER_IDS, type CharacterId } from "@arena/shared";
import { fighterPortrait } from "./fighter-art";
import { t } from "./i18n";
import { menuIcon } from "./menu-icons";
import { reducedMotion } from "./reduced-motion";
import { esc } from "./ui/components";
import { storyPlayCard } from "./story/intro/play-card";
import type { StoryNow } from "./story/intro/story-now";
import { rankChipMarkup, type RankChip } from "./rank-chip";
import { AI_LEVELS, aiLevelMark, type LobbyMode } from "./lobby-screen";

/** What a tap on the mode screen asks for. */
export type PlayChoice = LobbyMode | "spire" | "story" | "room";
/** The switch at the top: what you play alone, or with your party. */
export type PlayTab = "solo" | "party";
/**
 * Roulette with a party of two or three, or Free-for-all with three (owner,
 * 9 Dec 2026): just the friends (Roulette: two play a 1v1, three a
 * Free-for-all of three), or bots in the seats left for a Free-for-all of
 * four.
 */
export type RouletteSeats = "us" | "bots";
/** The modes that ask "Just us, or bots?". */
type SeatsMode = "roulette" | "ffa";

export interface PlayModesOptions {
  /** Your fighter, on the cards that show you. */
  fighter: CharacterId;
  /** Players in your party (0 or 1: alone). */
  partySize: number;
  /** The tab it opens on (default: Party in a party, Solo alone). */
  tab?: PlayTab;
  /** The mode you played last: its card says so. */
  last?: LobbyMode;
  /** Your rank, or how far your placement is: on Quick Match, which counts
   *  for it. None while Ranks says nothing about you yet. */
  rank?: RankChip | null;
  /** Wins in a row against people (BOUNTY): said from two. */
  streak?: number;
  /** A Spire zone you haven't opened yet (spire-nudge.ts): New on its tile. */
  spireNew?: boolean;
  /**
   * The story mode's card on Solo, first, and where you are in
   * it (story/intro/play-card.ts): only while story screens are allowed
   * (story/world/story-entry.ts storyShown()), so no player sees it while
   * the mode is off.
   */
  story?: StoryNow;
  /** Why a choice can't be picked now ("Lv 5"…), or undefined. */
  blocked(choice: PlayChoice, tab: PlayTab): string | undefined;
  /** `seats`: Roulette in a party of two or three, as its leader chose. */
  onPick(choice: PlayChoice, tab: PlayTab, seats?: RouletteSeats): void;
  /** Alone on Party: the invite list. */
  onInvite(): void;
  /** Alone on Party: open your party to everyone (Rooms, Your party). */
  onFindPlayers(): void;
  /** In a party on Solo: leave it (the caller asks first). */
  onLeaveParty(): void;
  onClose?(): void;
}
/** The tab PLAY opens on: your party's when you are in one. */
export const defaultPlayTab = (partySize: number): PlayTab =>
  partySize > 1 ? "party" : "solo";
export interface PlayModesHandle {
  close(): void;
  readonly open: boolean;
}

interface BigCard {
  id: LobbyMode;
  name: string;
  line: string;
  tags: string[];
  /** The card's field (each mode its own colour, ink words on it). */
  field: string;
  isNew?: boolean;
}

/**
 * Whether a tap on this card asks "Just us, or bots?" first: Roulette with
 * a party of two or three; Free-for-all with three (two can only play it
 * with bots, so their tap goes straight in: just two is the Duel card).
 */
export const asksSeats = (choice: PlayChoice, partySize: number) =>
  choice === "roulette"
    ? partySize === 2 || partySize === 3
    : choice === "ffa" && partySize === 3;

/** The PvP cards, alone or in a party (a party plays rooms, not searches). */
function bigCards(tab: PlayTab, partySize: number): BigCard[] {
  const party = tab === "party";
  return [
    party
      ? {
          id: "duel",
          name: t("hub.modes.duel"),
          line: t("hub.modes.duel.line"),
          tags: [t("hub.modes.tag.1v1"), t("hub.modes.tag.pick")],
          field: "var(--mode-duel)",
        }
      : {
          id: "quick",
          name: t("hub.modes.quick"),
          line: t("hub.modes.quick.line"),
          tags: [t("hub.modes.tag.1v1"), t("hub.modes.tag.pick")],
          field: "var(--mode-duel)",
        },
    {
      id: "teams",
      name: t("hub.modes.teams"),
      line: party ? t("hub.modes.teams.party") : t("hub.modes.teams.line"),
      tags: [t("hub.modes.tag.2v2"), t("hub.modes.tag.pick")],
      field: "var(--mode-teams)",
    },
    {
      id: "ffa",
      name: t("hub.modes.ffa"),
      line: !party
        ? t("hub.modes.ffa.line")
        : partySize === 2
          ? t("hub.modes.ffa.party2")
          : t("hub.modes.ffa.party"),
      tags: [t("hub.modes.tag.4"), t("hub.modes.tag.pick")],
      field: "var(--mode-ffa)",
    },
    {
      id: "roulette",
      name: t("hub.modes.roulette"),
      line: !party
        ? t("hub.modes.roulette.line")
        : partySize >= 4
          ? t("hub.modes.roulette.party4")
          : t("hub.modes.roulette.party"),
      // A party of two or three plays it with or without bots: 2–4.
      tags: [
        party && partySize < 4 ? t("hub.modes.tag.2to4") : t("hub.modes.tag.4"),
        t("hub.modes.tag.random"),
      ],
      field: "var(--mode-roulette)",
      isNew: true,
    },
  ];
}

/** Fighters for a card's picture: yours first, then others in a fixed order. */
function cast(you: CharacterId, n: number, offset: number) {
  const others = FIGHTER_IDS.filter((f) => f !== you);
  return [
    you,
    ...Array.from(
      { length: n - 1 },
      (_, i) => others[(offset + i * 5) % others.length],
    ),
  ];
}
const face = (c: CharacterId, cls = "") =>
  `<span class="pm-face${cls ? ` ${cls}` : ""}" style="--el:var(--el-${CHARACTERS[c].element.toLowerCase()})">${fighterPortrait(c)}</span>`;
const mystery = (cls = "") =>
  `<span class="pm-face is-mystery${cls ? ` ${cls}` : ""}"><b aria-hidden="true">?</b></span>`;

/** Each card's picture: who you meet, drawn with the game's fighters. */
function art(id: LobbyMode, you: CharacterId) {
  if (id === "quick" || id === "duel")
    return `<span class="pm-art is-duel">${face(you, "is-you")}<i class="pm-vs" aria-hidden="true">VS</i>${mystery()}</span>`;
  if (id === "teams") {
    const [a, b, c, d] = cast(you, 4, 2);
    return `<span class="pm-art is-teams"><span class="pm-side">${face(a, "is-you")}${face(b)}</span><i class="pm-vs" aria-hidden="true">VS</i><span class="pm-side">${face(c)}${face(d)}</span></span>`;
  }
  if (id === "ffa") {
    const all = cast(you, 4, 7);
    return `<span class="pm-art is-ffa"><span class="pm-corners">${all.map((c, i) => face(c, i === 0 ? "is-you" : "")).join("")}</span></span>`;
  }
  // Roulette: a reel of fighters behind a big "?": whoever it lands on.
  const reel = cast(FIGHTER_IDS[3], 6, 4)
    .map((c) => face(c))
    .join("");
  return `<span class="pm-art is-roulette"><span class="pm-reel" aria-hidden="true">${reel}${reel}</span><b class="pm-dice" aria-hidden="true">?</b></span>`;
}

/** Where you stand, on the one card whose matches count for it. */
function standing(c: BigCard, o: PlayModesOptions) {
  if (c.id !== "quick") return "";
  const streak = o.streak ?? 0;
  return `${o.rank ? `<i class="pm-rank" role="img" aria-label="${esc(o.rank.label)}"${o.rank.color ? ` style="--rank:${o.rank.color}"` : ""}>${rankChipMarkup(o.rank)}</i>` : ""}${streak >= 2 ? `<i class="pm-streak">${esc(t("hub.streak", { n: streak }))}</i>` : ""}`;
}
function bigCard(c: BigCard, o: PlayModesOptions, tab: PlayTab) {
  const why = o.blocked(c.id, tab);
  const last = o.last === c.id;
  return `<button type="button" class="pm-card is-${c.id}" data-play="${c.id}" style="--pm:${c.field}"${why ? ' aria-disabled="true"' : ""} aria-describedby="pm-line-${c.id}">${art(c.id, o.fighter)}<span class="pm-card-text">${c.isNew ? `<i class="pm-new">${t("hub.modes.new")}</i>` : ""}${last ? `<i class="pm-last">${t("hub.modes.last")}</i>` : ""}<b class="pm-name">${esc(c.name)}</b><span class="pm-tags${c.id === "quick" && o.rank ? " has-rank" : ""}">${c.tags.map((x) => `<i>${esc(x)}</i>`).join("")}${standing(c, o)}</span><small class="pm-line" id="pm-line-${c.id}">${esc(why ?? c.line)}</small></span></button>`;
}

/** A small tile in the row under the cards. */
/**
 * Each tile's mode colour (tokens.css --mode-*, one colour per mode,
 * everywhere: owner, 5 Dec 2026). The tiles share one ink style and carry
 * the colour on their icon only, as the cards above carry it whole: a calm
 * row, not a rainbow.
 */
const TILE_FIELD: Partial<Record<PlayChoice, string>> = {
  "bot-easy": "var(--mode-bots)",
  // Raids keep the Raid Hub's red (tokens.css): one colour per mode.
  practice: "var(--mode-practice)",
  raid: "var(--mode-raids)",
  spire: "var(--mode-spire)",
  room: "var(--mode-room)",
};
function tile(
  id: PlayChoice,
  icon: Parameters<typeof menuIcon>[0],
  name: string,
  line: string,
  o: PlayModesOptions,
  tab: PlayTab,
) {
  const why = o.blocked(id, tab);
  const fresh = id === "spire" && o.spireNew && !why;
  return `<button type="button" class="pm-tile" data-play="${id}" style="--tile:${TILE_FIELD[id]}"${why ? ' aria-disabled="true"' : ""}>${fresh ? `<i class="pm-new">${t("hub.modes.new")}</i>` : ""}<span class="pm-tile-icon">${menuIcon(icon)}</span><span class="pm-tile-text"><b>${esc(name)}</b><small>${esc(why ?? line)}</small></span></button>`;
}
/** Vs AI: one tile, its three levels as three buttons. */
function botsTile(o: PlayModesOptions) {
  const why = o.blocked("bot-easy", "solo");
  return `<div class="pm-tile pm-bots" style="--tile:${TILE_FIELD["bot-easy"]}" role="group" aria-label="${esc(t("hub.modes.bots"))}"${why ? ' aria-disabled="true"' : ""}><span class="pm-tile-icon">${menuIcon("bot")}</span><span class="pm-tile-text"><b>${t("hub.modes.bots")}</b>${why ? `<small>${esc(why)}</small>` : ""}</span><span class="pm-levels">${AI_LEVELS.map(
    (l) =>
      `<button type="button" class="pm-level" data-play="bot-${l.id}" aria-label="${esc(t("hub.mode.vsAi", { level: l.name }))}"${why ? ' aria-disabled="true"' : ""}${o.last === `bot-${l.id}` ? ' aria-current="true"' : ""}>${aiLevelMark(l.id)}</button>`,
  ).join("")}</span></div>`;
}

/** The Solo | Party switch, built as the Lobby's LOBBY | PLAZA is. */
function tabsMarkup(tab: PlayTab, partySize: number) {
  return `<div class="pm-tabs" role="group" aria-label="${esc(t("hub.modes.tabs"))}">${(
    ["solo", "party"] as const
  )
    .map(
      (id) =>
        `<button type="button" data-play-tab="${id}" aria-pressed="${id === tab}">${esc(t(`hub.modes.tab.${id}`))}${id === "party" && partySize > 1 ? `<i class="pm-tab-count">${partySize}</i>` : ""}</button>`,
    )
    .join("")}</div>`;
}
/** A wide panel in the cards' place: one line, one button. */
const note = (
  kind: string,
  title: string,
  line: string,
  action: string,
  kicker = "",
  field = "",
) =>
  `<section class="pm-note" data-note="${kind}"${field ? ` style="--pm-mode:${field}"` : ""}>${kicker ? `<span class="pm-note-kicker">${esc(kicker)}</span>` : ""}<b class="pm-note-title">${esc(title)}</b><p class="pm-note-line">${esc(line)}</p>${action}</section>`;

/** Beside the story's card the others are narrower: a "·" stays with the word
 *  before it, so it never starts a line. */
const dotsKept = (line: string) => line.replaceAll(" · ", "\u00a0· ");
/** What one tab lists: the cards, then the row under them. */
export function playModesBody(o: PlayModesOptions, tab: PlayTab) {
  const party = o.partySize > 1;
  const raid = (line: string) =>
    tile("raid", "bestiary", t("hub.modes.raid"), line, o, tab);
  const spire = (line: string) =>
    tile("spire", "spire", t("hub.modes.spire"), line, o, tab);
  const room = tile(
    "room",
    "enter",
    t("hub.modes.room"),
    t("hub.modes.room.line"),
    o,
    tab,
  );
  const story =
    tab === "solo" && o.story
      ? storyPlayCard(o.story, o.blocked("story", tab))
      : "";
  const cards = () =>
    `<section class="pm-cards${story ? " has-story" : ""}" aria-label="${esc(t("hub.modes.pvp"))}">${story}${bigCards(
      tab,
      o.partySize,
    )
      .map((c) => bigCard(story ? { ...c, line: dotsKept(c.line) } : c, o, tab))
      .join("")}</section>`;
  // The row: Vs AI first takes the width its three levels need.
  const more = (tiles: string[], bots = false) =>
    `<section class="pm-more${bots ? " has-bots" : ""}${tiles.length === 1 ? " is-single" : ""}" aria-label="${esc(t("hub.modes.more"))}" style="--tiles:${tiles.length - Number(bots)}">${tiles.join("")}</section>`;
  if (tab === "solo") {
    // In a party: leave it first (red: leaving), not a row of "Solo only".
    if (party)
      return note(
        "leave",
        t("hub.modes.inParty.title", { n: o.partySize }),
        t("hub.modes.inParty.line"),
        `<button type="button" class="pm-note-act is-leave" data-play-leave>${menuIcon("leave")}<span>${esc(t("hub.party.leave"))}</span></button>`,
      );
    return `${cards()}${more(
      [
        botsTile(o),
        tile(
          "practice",
          "target",
          t("hub.modes.practice"),
          t("hub.modes.practice.line"),
          o,
          tab,
        ),
        raid(t("hub.modes.raid.solo")),
        spire(t("hub.modes.spire.line")),
      ],
      true,
    )}`;
  }
  // Party, alone: invite friends (gold: the thing to press); others' rooms
  // still open to you.
  if (!party)
    return `${note(
      "invite",
      t("hub.modes.alone.title"),
      t("hub.modes.alone.line"),
      `<span class="pm-note-acts"><button type="button" class="pm-note-act is-invite" data-play-invite>${menuIcon("add-friend")}<span>${esc(t("hub.modes.invite"))}</span></button><button type="button" class="pm-note-act is-find" data-play-find>${menuIcon("friends")}<span>${esc(t("hub.modes.findPlayers"))}</span></button></span>`,
    )}${more([room])}`;
  return `${cards()}${more([
    raid(t("hub.modes.raid.line")),
    spire(t("hub.modes.spire.party")),
    room,
  ])}`;
}

/**
 * "Just us, or bots?" in the cards' place (built as the Party tab's Invite
 * note), for Roulette with two or three and Free-for-all with three. Just
 * us is gold, the main action and the default (what friends ask for); Fill
 * with bots wears the bots' colour (--mode-bots, as Vs AI's tile). The
 * panel's kicker and top edge carry the mode's own colour. The × closes, as
 * anywhere.
 */
export function seatsMarkup(mode: SeatsMode, partySize: number) {
  return note(
    mode,
    t("hub.modes.roulette.ask.title"),
    t(
      mode === "ffa"
        ? "hub.modes.ffa.ask.three"
        : partySize === 2
          ? "hub.modes.roulette.ask.two"
          : "hub.modes.roulette.ask.three",
    ),
    `<span class="pm-note-acts"><button type="button" class="pm-note-act is-us" data-play-seats="us">${menuIcon("friends")}<span>${esc(t("hub.modes.roulette.us"))}</span></button><button type="button" class="pm-note-act is-bots" data-play-seats="bots">${menuIcon("bot")}<span>${esc(t("hub.modes.roulette.bots"))}</span></button></span>`,
    t(mode === "ffa" ? "hub.modes.ffa" : "hub.modes.roulette"),
    `var(--mode-${mode})`,
  );
}

export function playModesMarkup(o: PlayModesOptions, tab: PlayTab) {
  return `<div class="pm-sheet"><header class="pm-head"><div class="pm-heading"><span class="pm-kicker">${t("hub.play")}</span><h2 class="pm-title" id="pm-title">${t("hub.modes.title")}</h2></div>${tabsMarkup(tab, o.partySize)}<button type="button" class="pm-close" data-play-close aria-label="${t("hub.modes.close")}">${menuIcon("cancel")}</button></header><div class="pm-body" data-play-body="${tab}">${playModesBody(o, tab)}</div></div>`;
}

let current: PlayModesHandle | undefined;

/** Open the mode screen over the Lobby (one at a time). */
export function openPlayModes(o: PlayModesOptions): PlayModesHandle {
  current?.close();
  const back = document.activeElement as HTMLElement | null;
  const layer = document.createElement("div");
  layer.className = "play-modes";
  layer.setAttribute("role", "dialog");
  layer.setAttribute("aria-modal", "true");
  layer.setAttribute("aria-labelledby", "pm-title");
  let tab = o.tab ?? defaultPlayTab(o.partySize);
  layer.innerHTML = playModesMarkup(o, tab);
  let open = true;
  const close = (picked = false) => {
    if (!open) return;
    open = false;
    document.removeEventListener("keydown", onKey, true);
    if (reducedMotion()) layer.remove();
    else {
      layer.classList.add("is-leaving");
      // The Lobby is on its way back: its den moves from this frame
      // (lobby-screen.ts LOBBY_HIDERS).
      layer.setAttribute("data-ui-leaving", "");
      setTimeout(() => layer.remove(), 160);
    }
    if (current === handle) current = undefined;
    if (!picked) back?.focus?.({ preventScroll: true });
    o.onClose?.();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
    }
  };
  layer.addEventListener("click", (e) => {
    const target = e.target as Element;
    if (target === layer || target.closest("[data-play-close]")) return close();
    const switchTo = target.closest<HTMLElement>("[data-play-tab]");
    if (switchTo) return showTab(switchTo.dataset.playTab as PlayTab);
    if (target.closest("[data-play-invite]")) return o.onInvite();
    if (target.closest("[data-play-find]")) {
      close(true);
      return o.onFindPlayers();
    }
    if (target.closest("[data-play-leave]")) return o.onLeaveParty();
    const seats = target.closest<HTMLElement>("[data-play-seats]");
    if (seats) {
      close(true);
      const mode = seats.closest<HTMLElement>("[data-note]")!.dataset
        .note as SeatsMode;
      return o.onPick(mode, tab, seats.dataset.playSeats as RouletteSeats);
    }
    const pick = target.closest<HTMLElement>("[data-play]");
    if (!pick) return;
    const choice = pick.dataset.play as PlayChoice;
    const why = o.blocked(choice, tab);
    // A choice that can't be played now says why where it stands.
    if (why) {
      pick.classList.remove("is-nope");
      void pick.offsetWidth;
      pick.classList.add("is-nope");
      return;
    }
    // Roulette with two or three friends, Free-for-all with three: just
    // them, or bots? Asked in the cards' place, Just us first under the
    // finger.
    if (tab === "party" && asksSeats(choice, o.partySize)) {
      const body = layer.querySelector<HTMLElement>(".pm-body")!;
      body.innerHTML = seatsMarkup(choice as SeatsMode, o.partySize);
      body
        .querySelector<HTMLElement>("[data-play-seats='us']")
        ?.focus({ preventScroll: true });
      return;
    }
    close(true);
    o.onPick(choice, tab);
  });
  /** The other tab: its list in place, the switch pressed on it. */
  const showTab = (next: PlayTab) => {
    if (next === tab) return;
    tab = next;
    layer.querySelectorAll<HTMLElement>("[data-play-tab]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.playTab === tab));
    });
    const body = layer.querySelector<HTMLElement>(".pm-body")!;
    body.dataset.playBody = tab;
    body.innerHTML = playModesBody(o, tab);
  };
  document.addEventListener("keydown", onKey, true);
  document.body.append(layer);
  layer
    .querySelector<HTMLElement>(
      ".pm-card:not([aria-disabled]), .pm-note-act, [data-play-tab][aria-pressed='true']",
    )
    ?.focus({ preventScroll: true });
  const handle: PlayModesHandle = {
    close: () => close(),
    get open() {
      return open;
    },
  };
  current = handle;
  return handle;
}
/** The mode screen, if it is open. */
export const playModesOpen = () => current;
