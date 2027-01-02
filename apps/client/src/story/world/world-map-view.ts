/**
 * The world map's markup (docs/story/04-systems.md on claude/story-design,
 * sections 6 and 7; mock 3): a screen of the Raids and Spire family, with
 * their masthead's classes (raid-screen.css, play-modes.css), its red Back
 * and the Map | Notebook switch in the middle.
 *
 * - Map, the world: the painted world (world-painting.ts) and the eight
 *   regions round the Spire, each a medallion in its Keeper's roster colour with its note, and the
 *   picked region's card (Continue in gold).
 * - Map, a chapter's trail: its comic and its stages as stops in order,
 *   each with its three stars, and the picked stop's card (Play in gold).
 * - Notebook: what happened so far (so-far.ts), and the picked region's
 *   spread: its stamp and its comics to read again, its star chests, and its
 *   friendships (friends-view.ts).
 *
 * Words through t(); colour only through tokens (--mode-story, --el-*,
 * --gold, --tx-ok, the roster's colours). Styles:
 * themes/poster/story-map.css. Behaviour: world-map.ts.
 */
import {
  CHARACTERS,
  type CharacterId,
} from "../../../../../packages/shared/src/index";
import { RAID_BOSSES } from "../../../../../packages/shared/src/raid-roster";
import type { StoryState } from "../../../../../packages/shared/src/story/progress";
import type {
  StoryCatalog,
  StoryChapter,
} from "../../../../../packages/shared/src/story/types";
import { fighterAvatar } from "../../fighter-art";
import { locale, t } from "../../i18n";
import { menuIcon } from "../../menu-icons";
import { RAID_SPLASH } from "../../raid-splash-art";
import { esc } from "../../ui/components";
import { elementToken } from "../../ui/element-token";
import { comicById } from "../comic/comics";
import { goalText } from "../story-goal-words";
import {
  stampLine,
  stampLook,
  stampMark,
  type StampLook,
} from "../chapter-stamp";
import { stageLabel } from "../stage-label";
import { stageRuleLines } from "../story-rules";
import { stageWhy } from "../stage-why";
import { secretPicture } from "../stickers/pack-view";
import {
  allStars,
  nextStop,
  restingStop,
  stopId,
  trailStops,
  type RegionCard,
  type TrailStop,
  type WorldView,
  startsStory,
} from "./world-model";
import { keeperToken, regionColor } from "./region-look";
import {
  markSpot,
  regionSpot,
  worldPainting,
  type LandState,
} from "./world-painting";
import {
  encoreBlock,
  encoreMark,
  encorePlayable,
  encoreStatus,
  goalsHeading,
  stageButtons,
  withEncore,
} from "./encore";
import { chapterLabel, chapterName } from "./chapter-label";
import { chestBarMarkup, chestCard, pickedChest } from "./chest-bar";
import { friendsBlock } from "./friends-view";
import { noteChip } from "../notes/prize";
import { noteOf, regionName } from "./region-words";
import { rewardBits, rewardBlock } from "./reward-view";
import { soFar, soFarChip, soFarPage } from "./so-far";
import { stopSpot, trailMarkup } from "./trail/trail-view";

/** What the screen is drawn from: the server's state and the chapters. */
export interface WorldData {
  state: StoryState;
  catalog: StoryCatalog;
}

/** Where leaving goes: PLAY when the map was opened from there. */
export type WorldLeave = "play" | "lobby";

/* ----------------------------------------------------------- small parts */

const star = (lit: boolean) =>
  `<i class="wm-star${lit ? " is-lit" : ""}" aria-hidden="true"></i>`;
/** Three star pips: each goal met lit; `after` them, the Encore's mark. */
const pips = (bits: number, after = "") =>
  `<span class="wm-pips">${[1, 2, 4].map((b) => star((bits & b) !== 0)).join("")}${after}</span>`;
const count = (n: number, of: number) =>
  `<span class="wm-count">${star(true)}<span>${n} / ${of}</span></span>`;

/** Whether this player has finished the region's chapter. */
const isWon = (c: RegionCard) =>
  c.status.kind === "open" && c.status.state.done;
const colorOf = (c: RegionCard) => regionColor(c.region.order, isWon(c));
const nameOf = (c: RegionCard) => regionName(c.region.order, isWon(c));

/** A server date ("2026-12-26", US Pacific) as the player's language says a day. */
function day(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  if (!y || !m || !d) return date;
  try {
    return new Intl.DateTimeFormat(locale(), {
      month: "short",
      day: "numeric",
    }).format(new Date(y, m - 1, d, 12));
  } catch {
    return date;
  }
}

/** Why a region is locked, in one line. */
function lockedLine(c: RegionCard) {
  const s = c.status;
  if (s.kind === "update") return t("storymap.locked.update");
  if (s.kind === "soon")
    return s.date
      ? t("storymap.locked.date", { date: day(s.date) })
      : t("storymap.locked.soon");
  if (s.kind === "after") return t("storymap.locked.after", { n: s.chapter });
  return "";
}

const names = (ids: readonly string[]) => {
  const list = ids.map(
    (id) => CHARACTERS[id as keyof typeof CHARACTERS]?.name ?? id,
  );
  try {
    return new Intl.ListFormat(locale(), { type: "conjunction" }).format(list);
  } catch {
    return list.join(", ");
  }
};

/* ------------------------------------------------------------ masthead */

/** The story's film again (premiere/replay.ts): on the world's page only, in
 *  the masthead, so it lies on no region. */
const filmButton = () =>
  `<button type="button" class="ui-btn wm-film" data-wm-film aria-label="${esc(t("storymap.film.again"))}" title="${esc(t("storymap.film.again"))}">${menuIcon("film")}<span>${esc(t("storymap.film"))}</span></button>`;

function masthead(
  view: Pick<WorldView, "tab" | "place">,
  leave: WorldLeave,
  film = false,
) {
  const toWorld = view.tab === "map" && view.place === "trail";
  const label = toWorld
    ? t("storymap.toMap")
    : leave === "play"
      ? t("raid.screen.toPlay")
      : t("lobby.ui.back");
  const hook = toWorld ? "data-wm-back" : "data-wm-leave";
  const tabs = (["map", "notebook"] as const)
    .map(
      (id) =>
        `<button type="button" data-wm-tab="${id}" aria-pressed="${view.tab === id}">${esc(t(`storymap.tab.${id}`))}</button>`,
    )
    .join("");
  return `<header class="rs-head wm-head"><div class="rs-lead"><button type="button" class="rs-back is-leave" ${hook} aria-label="${esc(label)}" title="${esc(label)}">${menuIcon("back")}</button><div class="pm-heading rs-heading"><span class="pm-kicker wm-kicker">${esc(t("storymap.kicker"))}</span><h2 class="pm-title rs-title" id="wm-title">${esc(t("storymap.title"))}</h2></div></div>${film && view.tab === "map" && view.place === "world" ? filmButton() : ""}<div class="rs-switch"><div class="pm-tabs" role="group" aria-label="${esc(t("storymap.tabs"))}">${tabs}</div></div></header>`;
}

/* ------------------------------------------------------------ the world */

/** Each region as the painting shows it: closed, open or won. */
export const landStates = (cards: readonly RegionCard[]): LandState[] =>
  cards.map((c) => ({
    order: c.region.order,
    open: c.status.kind === "open",
    won: isWon(c),
  }));

/** A medallion's inside: its Keeper's art (or the finale's "?", its note once
 *  it is won), a lock, its note. */
function discArt(c: RegionCard, open: boolean) {
  const art = c.region.keeper
    ? `<img src="${RAID_SPLASH[c.region.keeper].thumb}" alt="" decoding="async">`
    : `<span class="wm-q">${esc(noteOf(c.region.order, isWon(c)))}</span>`;
  const lock =
    open || !c.region.keeper
      ? ""
      : `<span class="wm-lock">${menuIcon("lock")}</span>`;
  const note = c.region.keeper
    ? `<i class="wm-note">${esc(noteOf(c.region.order))}</i>`
    : "";
  return art + lock + note;
}

function medallion(c: RegionCard, picked: boolean) {
  const open = c.status.kind === "open";
  return `<button type="button" class="wm-region${open ? "" : " is-locked"}${c.region.keeper ? "" : " is-finale"}${picked ? " is-picked" : ""}" data-wm-region="${c.region.order}" style="${regionSpot(c.region.order)};--k:${colorOf(c)}" aria-pressed="${picked}"><span class="wm-disc">${discArt(c, open)}</span><span class="wm-name">${esc(nameOf(c))}</span>${open ? count(c.stars, c.most) : ""}</button>`;
}

function worldMap(cards: readonly RegionCard[], view: WorldView) {
  // The total only once it says more than one chapter's own count does.
  const opened = cards.filter((c) => c.status.kind === "open").length;
  const all = allStars(cards);
  const total =
    opened > 1
      ? `<div class="wm-total"><span>${esc(t("storymap.allStars"))}</span>${count(all.stars, all.most)}</div>`
      : "";
  const lands = landStates(cards);
  // What repickWorld compares: the same lands, the same painting.
  const drawn = lands.map((l) => (l.won ? "w" : l.open ? "o" : "c")).join("");
  return `<div class="wm-map is-world" data-wm-place="world" data-ww-lands="${drawn}"><div class="ww-core">${worldPainting(lands)}<div class="ww-pins"><span class="wm-mark" style="${markSpot("spire")}">${esc(t("hub.modes.spire"))}</span><span class="wm-mark is-start" style="${markSpot("plaza")}">${esc(t("hub.world.plaza"))}</span>${cards.map((c) => medallion(c, c.region.order === view.region)).join("")}</div></div>${total}</div>`;
}

/** The picked region's card: its chapter, its leads, its stars, Continue. */
function regionCardMarkup(c: RegionCard, read: ReadonlySet<string>) {
  const s = c.status;
  if (s.kind !== "open")
    return `<aside class="wm-card is-locked" style="--wm-edge:${colorOf(c)}">${c.region.keeper ? `<small class="wm-kick">${esc(chapterLabel({ ...c.region, element: RAID_BOSSES[c.region.keeper].element }))}</small>` : ""}<h3 class="wm-card-title">${esc(nameOf(c))}</h3><div class="wm-card-keeper"><span class="wm-disc" style="--k:${colorOf(c)}">${discArt(c, false)}</span><p class="wm-locked-line"><span>${esc(lockedLine(c))}</span></p></div></aside>`;
  const { chapter, state } = s;
  const stops = trailStops(chapter, state, read);
  const next = nextStop(stops);
  const fresh = !state.stages.some((x) => x.clears > 0);
  const nextName = next
    ? next.kind === "comic"
      ? t("storymap.comic")
      : stageLabel(next.stage.id, false)
    : "";
  return `<aside class="wm-card" style="--wm-edge:${elementToken(chapter.element)}"><small class="wm-kick">${esc(chapterLabel(chapter))}</small><h3 class="wm-card-title">${esc(chapterName(chapter))}</h3><div class="wm-leads">${chapter.leads.map((id) => `<span class="wm-face">${fighterAvatar(id, `wm-lead-${id}`)}</span>`).join("")}<span>${esc(t("storymap.leads", { names: names(chapter.leads) }))}</span></div><ul class="wm-rows"><li><span>${esc(t("storymap.stars"))}</span>${count(c.stars, c.most)}</li></ul><div class="wm-next">${next ? `<span>${esc(t("storymap.next"))}</span><b>${esc(nextName)}</b>` : `<span>${esc(t(c.stars < c.most ? "storymap.done" : "storymap.doneAll"))}</span>`}</div><div class="wm-acts"><button type="button" class="ui-btn wm-stages" data-wm-trail="${chapter.order}"><span>${esc(t("storymap.stages"))}</span></button>${next ? `<button type="button" class="ui-btn is-primary" data-wm-go="${esc(stopId(next))}"><span>${esc(t(fresh ? "storymap.start" : "storymap.continue"))}</span></button>` : ""}</div></aside>`;
}

/* ------------------------------------------------------------ the trail */

/** "Comic: Plan A": what a comic's stop is called where it stands alone. */
const comicLabel = ({ id, toldBy }: TrailStop & { kind: "comic" }) => {
  const comic = comicById(id);
  const title = toldBy
    ? t("storystickers.secret")
    : comic
      ? t(comic.title)
      : "";
  return [t("storymap.comic"), title].filter(Boolean).join(": ");
};

function stopMarkup(
  stop: TrailStop,
  at: readonly [number, number],
  picked: boolean,
  next = false,
  onTheWay = false,
) {
  const style = stopSpot(at);
  const cls = `${picked ? " is-picked" : ""}${next ? " is-next" : ""}`;
  const lock = `<span class="wm-lock">${menuIcon("lock")}</span>`;
  if (stop.kind === "comic")
    return `<button type="button" class="wm-stop is-comic${onTheWay ? " is-way" : ""}${stop.open ? "" : " is-locked"}${cls}" data-wm-stop="${esc(stop.id)}" style="${style}" aria-pressed="${picked}" aria-label="${esc(comicLabel(stop))}"><span class="wm-dot">${menuIcon("book")}${stop.open ? "" : lock}</span></button>`;
  const open = !!stop.state?.open;
  const keeper =
    stop.stage.kind === "keeper" && "raid" in stop.stage.place
      ? stop.stage.place.raid
      : null;
  const face = keeper
    ? `<img src="${RAID_SPLASH[keeper].thumb}" alt="" decoding="async">`
    : `<b>${stop.stage.trail === "side" ? "S" : ""}${stop.n}</b>`;
  const encore = encoreStatus(stop.stage, stop.state);
  const label = withEncore(stageLabel(stop.stage.id, false), encore);
  // The Keeper's stop wears its boss's own colour (one thing, one colour:
  // its region's medallion wears it too).
  const boss = keeper ? `;--k:${keeperToken(keeper)}` : "";
  return `<button type="button" class="wm-stop${stop.stage.trail === "side" ? " is-side" : ""}${keeper ? " is-keeper" : ""}${open ? "" : " is-locked"}${cls}" data-wm-stop="${esc(stop.stage.id)}" style="${style}${boss}" aria-pressed="${picked}" aria-label="${esc(label)}"><span class="wm-dot">${face}${open ? "" : lock}</span>${pips(stop.state?.stars ?? 0, encoreMark(encore))}</button>`;
}

/** The picked stop's card: a stage's goals, reward and Play; a comic's Read. */
/** A card's kicker: the chapter and its element. */
const cardKick = (chapter: StoryChapter) =>
  `<small class="wm-kick">${esc(chapterLabel(chapter))}</small>`;
/** A card's top edge in the chapter's element colour. */
const cardEdge = (element: string) =>
  `style="--wm-edge:${elementToken(element)}"`;

/**
 * The card of a stop that would give a secret away (TrailStop.toldBy): its
 * number and "A secret", as the sticker pack that keeps one (pack-view.ts).
 * Once the stop is open, its comic is what there is to do.
 */
function secretCard(
  stop: TrailStop,
  toldBy: string,
  kick: string,
  edge: string,
  locked: string,
) {
  const open = stop.kind === "comic" ? stop.open : !!stop.state?.open;
  const title =
    stop.kind === "comic"
      ? esc(t("storymap.comic"))
      : esc(stageLabel(stop.stage.id, false));
  const act = open ? readButton(toldBy) : locked;
  return `<aside class="wm-card is-stop is-secret" ${edge}>${kick}<h3 class="wm-card-title">${title}</h3><p class="wm-line wm-secret">${secretPicture}<b>${esc(t("storystickers.secret"))}</b></p>${act}</aside>`;
}

/** The gold Read of a comic that is open. */
const readButton = (id: string) =>
  `<div class="wm-acts is-one"><button type="button" class="ui-btn is-primary" data-wm-read="${esc(id)}"><span>${esc(t("storymap.comic.read"))}</span></button></div>`;

function stopCard(stop: TrailStop, chapter: StoryChapter) {
  const kick = cardKick(chapter);
  const edge = cardEdge(chapter.element);
  const locked = `<p class="wm-locked-line">${menuIcon("lock")}<span>${esc(t("storymap.locked.stage"))}</span></p>`;
  if (stop.toldBy) return secretCard(stop, stop.toldBy, kick, edge, locked);
  if (stop.kind === "comic") {
    const comic = comicById(stop.id);
    const act = stop.open ? readButton(stop.id) : locked;
    return `<aside class="wm-card is-stop" ${edge}>${kick}<h3 class="wm-card-title">${esc(t("storymap.comic"))}</h3><p class="wm-line">${esc(comic ? t(comic.title) : "")}</p><p class="wm-line is-dim">${esc(t(comic && startsStory(comic) ? "storymap.comic.line" : "storymap.comic.next"))}</p>${act}</aside>`;
  }
  const { stage, state } = stop;
  const bits = state?.stars ?? 0;
  const encore = encoreStatus(stage, state);
  const goals = stage.goals
    .map(
      (g, i) =>
        `<li>${star((bits & (1 << i)) !== 0)}<span>${esc(goalText(g, stage))}</span></li>`,
    )
    .join("");
  const rules = stageRuleLines(stage)
    .map((line) => `<p class="wm-line">${esc(line)}</p>`)
    .join("");
  // Once it is paid and the Encore can be played, the Encore stands there.
  const reward =
    state?.claimed && encorePlayable(encore)
      ? ""
      : rewardBlock(
          t(state?.claimed ? "storymap.reward.paid" : "storymap.reward"),
          stage.firstClear,
          !!state?.claimed,
          noteChip(stage.id),
        );
  const act = state?.open ? stageButtons(stage.id, encore) : locked;
  return `<aside class="wm-card is-stop" ${edge}>${kick}<h3 class="wm-card-title">${esc(stageLabel(stage.id, false))}<span class="wm-kind">${esc(t(`storymap.kind.${stage.kind}`))}</span></h3>${stageWhy(stage.id)}${rules}<div class="wm-goals">${goalsHeading(encore)}<ul>${goals}</ul></div>${encoreBlock(stage.id, encore)}${reward}${act}</aside>`;
}

/* ------------------------------------------------------------ the Notebook */

const stampBlock = (order: number, look: StampLook) =>
  `<section class="wm-page-block wm-stamp-block"><span class="wm-sub">${esc(t("storymap.book.stamp"))}</span>${stampMark(order, look, "wm-stamp")}<p class="wm-line${look === "empty" ? " is-dim" : ""}">${esc(stampLine(order, look))}</p></section>`;

function notebook(
  cards: readonly RegionCard[],
  view: WorldView,
  o: Pick<WorldData, "state" | "catalog"> & { read: ReadonlySet<string> },
) {
  const picked = cards.find((c) => c.region.order === view.region) ?? cards[0];
  const told = soFar(cards);
  const telling = view.book === "sofar" && told.length > 0;
  const chips = cards
    .map(
      (c) =>
        `<button type="button" class="wm-chip${c.status.kind === "open" ? "" : " is-locked"}${c.region.keeper || isWon(c) ? "" : " is-finale"}" data-wm-region="${c.region.order}" aria-pressed="${!telling && c === picked}" style="--k:${colorOf(c)}" aria-label="${esc(nameOf(c))}"><i>${esc(noteOf(c.region.order, isWon(c)))}</i></button>`,
    )
    .join("");
  const s = picked.status;
  const page =
    s.kind !== "open"
      ? `<p class="wm-locked-line">${menuIcon("lock")}<span>${esc(t("storymap.book.empty"))}</span></p>`
      : `<div class="wm-spread"><div class="wm-book-col">${stampBlock(picked.region.order, stampLook(s.state))}<section class="wm-page-block"><span class="wm-sub">${esc(t("storymap.book.comics"))}</span><ul class="wm-comics">${trailStops(
          s.chapter,
          s.state,
          o.read,
        )
          .filter((x) => x.kind === "comic" && x.open)
          .map((x) => {
            const comic = comicById(stopId(x));
            return `<li><span>${esc(comic ? t(comic.title) : "")}</span><button type="button" class="ui-btn wm-read" data-wm-read="${esc(stopId(x))}"><span>${esc(t("storymap.comic.read"))}</span></button></li>`;
          })
          .join(
            "",
          )}</ul></section></div><section class="wm-page-block"><span class="wm-sub">${esc(t("storymap.book.chests"))}</span><ul class="wm-chests">${s.chapter.chests
          .map((chest) => {
            const got = s.state.chests.find(
              (x) => x.stars === chest.stars,
            )?.claimed;
            return `<li class="${got ? "is-got" : ""}">${count(Math.min(picked.stars, chest.stars), chest.stars)}<span class="wm-chest-pay">${got ? `${menuIcon("check")}<span>${esc(t("storymap.book.chest.got"))}</span>` : rewardBits(chest.reward)}</span></li>`;
          })
          .join(
            "",
          )}</ul></section>${friendsBlock(s.chapter, o.state, o.catalog)}</div>`;
  const row = `<div class="wm-chips" role="group">${told.length ? soFarChip(telling) : ""}${chips}</div>`;
  if (telling) {
    const page = soFarPage(told, {
      kick: chapterLabel,
    });
    return `<div class="wm-book" data-wm-place="notebook">${row}<div class="wm-book-page">${page}</div></div>`;
  }
  return `<div class="wm-book" data-wm-place="notebook">${row}<div class="wm-book-page" style="--wm-edge:${colorOf(picked)}"><h3 class="wm-card-title">${esc(nameOf(picked))}</h3>${page}</div></div>`;
}

/* ------------------------------------------------------------ the page */

/** The page while the clouds hide what is on its way: its masthead alone,
 *  whose Back leaves the story. */
export const comingMarkup = (tab: WorldView["tab"], leave: WorldLeave) =>
  `<div class="wm-page" data-wm-tab-shown="${tab}">${masthead({ tab, place: "world" }, leave)}</div>`;

export function worldMarkup(
  view: WorldView,
  cards: readonly RegionCard[],
  o: WorldData & {
    leave: WorldLeave;
    offline: boolean;
    /** The film can be watched again from here. */
    film?: boolean;
    champion?: CharacterId;
    /** The comics read (comics-read.ts). */
    read: ReadonlySet<string>;
  },
) {
  const picked = cards.find((c) => c.region.order === view.region) ?? cards[0];
  let body: string;
  let shown = "";
  if (view.tab === "notebook") body = notebook(cards, view, o);
  else if (view.place === "trail" && picked.status.kind === "open") {
    const stops = trailStops(
      picked.status.chapter,
      picked.status.state,
      o.read,
    );
    const stop =
      stops.find((s) => stopId(s) === view.stop) ?? restingStop(stops);
    const chapter = picked.status.chapter;
    // A picked chest shows its card; else the picked stop (or the next).
    const chest = chapter.chests.find(
      (c) => c.stars === pickedChest(view.stop),
    );
    const card = chest
      ? chestCard(
          chest,
          picked.status.state,
          cardKick(chapter),
          cardEdge(chapter.element),
        )
      : stop
        ? stopCard(stop, chapter)
        : "";
    body = `<div class="wm-body">${trailMarkup({ stops, picked: chest ? null : stop ? stopId(stop) : null, token: nextStop(stops), chapter, champion: o.champion ?? chapter.leads[0], stop: stopMarkup })}${card}${chestBarMarkup(chapter, picked.status.state, view.stop)}</div>`;
  } else {
    shown = " is-on-world";
    body = `<div class="wm-body">${worldMap(cards, view)}${regionCardMarkup(picked, o.read)}</div>`;
  }
  const offline = o.offline
    ? `<p class="wm-offline" role="status">${esc(t("storymap.offline"))}</p>`
    : "";
  return `<div class="wm-page${shown}" data-wm-tab-shown="${view.tab}">${masthead(view, o.leave, o.film)}${body}${offline}</div>`;
}
