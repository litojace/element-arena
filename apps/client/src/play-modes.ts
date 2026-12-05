/**
 * PLAY's mode screen (owner, 5 Dec 2026): a tap on PLAY covers the Lobby
 * with every way to play, big and easy to tap, over the Lobby blurred.
 * The four PvP modes are the big cards; bots, practice, raids, the Spire,
 * the Plaza and a private room are the row under them. A tap on a mode
 * starts it: Quick Match, 2v2 and Free-for-all go on to the pick room,
 * Roulette goes straight into the match with a random fighter.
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
import { AI_LEVELS, aiLevelMark, type LobbyMode } from "./lobby-screen";

/** What a tap on the mode screen asks for. */
export type PlayChoice = LobbyMode | "spire" | "plaza" | "room";

export interface PlayModesOptions {
  /** Your fighter, on the cards that show you. */
  fighter: CharacterId;
  /** Players in your party (0 or 1: alone). */
  partySize: number;
  /** The mode you played last: its card says so. */
  last?: LobbyMode;
  /** Low graphics: no blur behind the screen, only a darker tint. */
  still?: boolean;
  /** Why a choice can't be picked now ("Lv 5"…), or undefined. */
  blocked(choice: PlayChoice): string | undefined;
  onPick(choice: PlayChoice): void;
  onClose?(): void;
}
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

/** The PvP cards, alone or in a party (a party plays rooms, not searches). */
function bigCards(partySize: number): BigCard[] {
  const party = partySize > 1;
  return [
    party
      ? {
          id: "duel",
          name: t("hub.modes.duel"),
          line: t("hub.modes.duel.line"),
          tags: [t("hub.modes.tag.1v1"), t("hub.modes.tag.pick")],
          field: "#7cc6ff",
        }
      : {
          id: "quick",
          name: t("hub.modes.quick"),
          line: t("hub.modes.quick.line"),
          tags: [t("hub.modes.tag.1v1"), t("hub.modes.tag.pick")],
          field: "#7cc6ff",
        },
    {
      id: "teams",
      name: t("hub.modes.teams"),
      line: party ? t("hub.modes.teams.party") : t("hub.modes.teams.line"),
      tags: [t("hub.modes.tag.2v2"), t("hub.modes.tag.pick")],
      field: "#ff8a73",
    },
    {
      id: "ffa",
      name: t("hub.modes.ffa"),
      line: party ? t("hub.modes.ffa.party") : t("hub.modes.ffa.line"),
      tags: [t("hub.modes.tag.4"), t("hub.modes.tag.pick")],
      field: "#b99bff",
    },
    {
      id: "roulette",
      name: t("hub.modes.roulette"),
      line: party
        ? t("hub.modes.roulette.party")
        : t("hub.modes.roulette.line"),
      tags: [t("hub.modes.tag.4"), t("hub.modes.tag.random")],
      field: "#f3e53b",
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

function bigCard(c: BigCard, o: PlayModesOptions) {
  const why = o.blocked(c.id);
  const last = o.last === c.id;
  return `<button type="button" class="pm-card is-${c.id}" data-play="${c.id}" style="--pm:${c.field}"${why ? ' aria-disabled="true"' : ""} aria-describedby="pm-line-${c.id}">${art(c.id, o.fighter)}<span class="pm-card-text">${c.isNew ? `<i class="pm-new">${t("hub.modes.new")}</i>` : ""}${last ? `<i class="pm-last">${t("hub.modes.last")}</i>` : ""}<b class="pm-name">${esc(c.name)}</b><span class="pm-tags">${c.tags.map((x) => `<i>${esc(x)}</i>`).join("")}</span><small class="pm-line" id="pm-line-${c.id}">${esc(why ?? c.line)}</small></span></button>`;
}

/** A small tile in the row under the cards. */
/**
 * Each tile its own colour (owner, 5 Dec 2026: lively colours, never a
 * row in one colour), as each big card has its own field.
 */
const TILE_FIELD: Partial<Record<PlayChoice, string>> = {
  "bot-easy": "#4fe08a",
  practice: "#ffa94d",
  raid: "#ff7a7a",
  spire: "#5eead4",
  plaza: "#f9a8d4",
  room: "#a5b4fc",
};
function tile(
  id: PlayChoice,
  icon: Parameters<typeof menuIcon>[0],
  name: string,
  line: string,
  o: PlayModesOptions,
) {
  const why = o.blocked(id);
  return `<button type="button" class="pm-tile" data-play="${id}" style="--tile:${TILE_FIELD[id]}"${why ? ' aria-disabled="true"' : ""}><span class="pm-tile-icon">${menuIcon(icon)}</span><span class="pm-tile-text"><b>${esc(name)}</b><small>${esc(why ?? line)}</small></span></button>`;
}
/** Vs AI: one tile, its three levels as three buttons. */
function botsTile(o: PlayModesOptions) {
  const why = o.blocked("bot-easy");
  return `<div class="pm-tile pm-bots" style="--tile:${TILE_FIELD["bot-easy"]}" role="group" aria-label="${esc(t("hub.modes.bots"))}"${why ? ' aria-disabled="true"' : ""}><span class="pm-tile-icon">${menuIcon("bot")}</span><span class="pm-tile-text"><b>${t("hub.modes.bots")}</b>${why ? `<small>${esc(why)}</small>` : ""}</span><span class="pm-levels">${AI_LEVELS.map(
    (l) =>
      `<button type="button" class="pm-level" data-play="bot-${l.id}" aria-label="${esc(t("hub.mode.vsAi", { level: l.name }))}"${why ? ' aria-disabled="true"' : ""}${o.last === `bot-${l.id}` ? ' aria-current="true"' : ""}>${aiLevelMark(l.id)}</button>`,
  ).join("")}</span></div>`;
}

export function playModesMarkup(o: PlayModesOptions) {
  const cards = bigCards(o.partySize)
    .map((c) => bigCard(c, o))
    .join("");
  const more = [
    botsTile(o),
    tile(
      "practice",
      "target",
      t("hub.modes.practice"),
      t("hub.modes.practice.line"),
      o,
    ),
    tile("raid", "bestiary", t("hub.modes.raid"), t("hub.modes.raid.line"), o),
    tile(
      "spire",
      "leaderboard",
      t("hub.modes.spire"),
      t("hub.modes.spire.line"),
      o,
    ),
    tile("plaza", "sofa", t("hub.modes.plaza"), t("hub.modes.plaza.line"), o),
    tile("room", "enter", t("hub.modes.room"), t("hub.modes.room.line"), o),
  ].join("");
  return `<div class="pm-sheet"><header class="pm-head"><div class="pm-heading"><span class="pm-kicker">${t("hub.play")}</span><h2 class="pm-title" id="pm-title">${t("hub.modes.title")}</h2></div><button type="button" class="pm-close" data-play-close aria-label="${t("hub.modes.close")}">${menuIcon("cancel")}</button></header><div class="pm-body"><section class="pm-cards" aria-label="${esc(t("hub.modes.pvp"))}">${cards}</section><section class="pm-more" aria-label="${esc(t("hub.modes.more"))}">${more}</section></div></div>`;
}

let current: PlayModesHandle | undefined;

/** Open the mode screen over the Lobby (one at a time). */
export function openPlayModes(o: PlayModesOptions): PlayModesHandle {
  current?.close();
  const back = document.activeElement as HTMLElement | null;
  const layer = document.createElement("div");
  // The backdrop: the Lobby blurred, or (for the owner to compare, until
  // one is chosen) Poster's colour burst with `?backdrop=poster`.
  const poster =
    typeof location !== "undefined" &&
    new URLSearchParams(location.search).get("backdrop") === "poster";
  layer.className = `play-modes${o.still ? " is-still" : poster ? " is-poster" : ""}`;
  layer.setAttribute("role", "dialog");
  layer.setAttribute("aria-modal", "true");
  layer.setAttribute("aria-labelledby", "pm-title");
  layer.innerHTML = playModesMarkup(o);
  let open = true;
  const close = (picked = false) => {
    if (!open) return;
    open = false;
    document.removeEventListener("keydown", onKey, true);
    if (reducedMotion()) layer.remove();
    else {
      layer.classList.add("is-leaving");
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
    const pick = target.closest<HTMLElement>("[data-play]");
    if (!pick) return;
    const choice = pick.dataset.play as PlayChoice;
    const why = o.blocked(choice);
    // A choice that can't be played now says why where it stands.
    if (why) {
      pick.classList.remove("is-nope");
      void pick.offsetWidth;
      pick.classList.add("is-nope");
      return;
    }
    close(true);
    o.onPick(choice);
  });
  document.addEventListener("keydown", onKey, true);
  document.body.append(layer);
  layer
    .querySelector<HTMLElement>(".pm-card:not([aria-disabled])")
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
