/**
 * The story mode's world map, a screen of its own over the Lobby, as
 * Raids and the Spire are (screens/raid-hall.ts; owner, 10 Dec 2026): the
 * burst of rays in the story's colour (--mode-story), the masthead with a
 * red Back, Map | Notebook. Opened from PLAY's story card (lobby/menu.ts)
 * and the Plaza's Trailhead (lobby/hub.ts).
 *
 * Nothing opens it while the server hasn't opened the story to this account
 * (story-flag.ts): the entries check storyScreensAllowed(), and so does this.
 *
 * Markup: world-map-view.ts; state: world-model.ts; styles:
 * themes/poster/story-map.css.
 */
import { STORY_CHAPTERS } from "../../../../../packages/shared/src/story/catalog";
import type { StoryState } from "../../../../../packages/shared/src/story/progress";
import type { StoryCatalog } from "../../../../../packages/shared/src/story/types";
import type { CharacterId } from "../../../../../packages/shared/src/index";
import { reducedMotion } from "../../reduced-motion";
import { setMyStory, storyVisited } from "../my-story";
import { setOpenChapters } from "../next-chapter";
import { storyScreensAllowed } from "../story-flag";
import { storyLeft } from "../story-in-front";
import { askStoryState, type StoryApi } from "./story-state";
import {
  firstRegion,
  freshStoryState,
  nextStop,
  regionCards,
  returnView,
  stopId,
  toldLate,
  trailStops,
  viewAfterComic,
  type RegionCard,
  type WorldTab,
  type WorldView,
} from "./world-model";
import { comingMarkup, worldMarkup, type WorldLeave } from "./world-map-view";
import { repickWorld } from "./world-painting";
import {
  flyThroughClouds,
  tooLong,
  type Flight,
  type FlightPlan,
} from "./world-flight";
import { downloadChapters } from "./map-ahead";
import {
  askedFirst,
  loadPictures,
  picturesIn,
  picturesLoaded,
  picturesShow,
} from "./picture-loads";
import { comicsRead, markComicRead } from "./comics-read";
import { chapterLabel } from "./chapter-label";
import { chestPick } from "./chest-bar";
import { showPrizes } from "./prize-tiles";
import { prizePreview, prizeSource } from "./reward-view";
import { openItemPreview, openItemPreviewNow } from "../../item-preview";
import { mountTrail, type TrailMount } from "./trail/trail-mount";
import { mountBookList, type BookList } from "./book-list";
import { comicWait, type ShowFilm } from "./comic-wait";
import type { ComicOpening } from "../comic/comic-screen";

export interface WorldMapHooks {
  /** An authorised GET on the game server (accounts.ts `api`). */
  api: StoryApi;
  /** Start a stage, or its Encore (the map has closed). */
  play(stageId: string, encore: boolean): void;
  /** Read a comic over the map; resolves when it is closed, or called off
   *  before it showed (`opening.signal`). */
  read(comicId: string, opening: ComicOpening): Promise<unknown>;
  /** The comic the player comes to next, to get ready while the page is
   *  idle (null: none; let go of the one before). */
  comesNext?(comicId: string | null): void;
  /** The story's film again, over the map; without it the map has no way to
   *  it. Resolves once it is closed, or called off. */
  film?: ShowFilm;
  /** Back out of the map: to PLAY when it was opened from there. */
  onLeave?(to: WorldLeave): void;
  /** The server says the story isn't open to them (any more). True: that is
   *  told, and the map closes; else it opens as it does with no answer. */
  closed?(): boolean;
  /** The champion whose token walks the trail (else the chapter's lead). */
  champion?(): CharacterId | undefined;
}
export interface WorldMapHandle {
  close(): void;
  readonly open: boolean;
  /** Loaded and drawn (tests). */
  readonly ready: Promise<void>;
  /** The trail on show, if any (tests). */
  readonly trail: TrailMount | undefined;
}

/** The elements whose focus survives a redraw, by their data hook. */
const FOCUS_KEYS = [
  "data-wm-tab",
  "data-wm-film",
  "data-wm-region",
  "data-wm-sofar",
  "data-wm-stop",
  "data-wm-chest",
  "data-wm-item",
  "data-wm-title",
  "data-wm-trail",
  "data-wm-go",
  "data-wm-play",
  "data-wm-encore",
  "data-wm-read",
  "data-wm-back",
  "data-wm-leave",
];

/** The beat between the token standing on a comic and the comic opening. */
const REACHED_MS = 450;

let current: WorldMapHandle | undefined;

/**
 * How much of a full-screen trail's right side the card floats over (none
 * when the card sits under it, on a narrow screen). Read on a resize only.
 */
function cardCover(view: HTMLElement) {
  const card = view.closest(".wm-page")?.querySelector(".wm-card");
  if (!card) return 0;
  const v = view.getBoundingClientRect();
  const c = card.getBoundingClientRect();
  if (c.top >= v.bottom - 1 || c.left < v.left + v.width * 0.3) return 0;
  return v.right - c.left + 12;
}

export function openWorldMap(
  hooks: WorldMapHooks,
  o: {
    leave?: WorldLeave;
    tab?: WorldTab;
    catalog?: StoryCatalog;
    /** Back from this stage's results: open on its chapter (returnView). */
    from?: string;
    /** They have waited in the clouds already (map-cover.ts). */
    waited?: boolean;
  } = {},
): WorldMapHandle | undefined {
  if (!storyScreensAllowed()) return undefined;
  current?.close();
  const catalog = o.catalog ?? STORY_CHAPTERS;
  const leave = o.leave ?? "lobby";
  const back = document.activeElement as HTMLElement | null;
  const layer = document.createElement("div");
  layer.className = "raid-screen wm-screen";
  layer.setAttribute("role", "dialog");
  layer.setAttribute("aria-modal", "true");
  layer.setAttribute("aria-labelledby", "wm-title");
  const view: WorldView = {
    tab: o.tab ?? "map",
    region: 1,
    place: "world",
    book: "sofar",
    stop: null,
  };
  let state: StoryState | undefined;
  let list: BookList | undefined;
  let offline = false;
  let isOpen = true;
  let cards: RegionCard[] = [];
  let trail: TrailMount | undefined;
  /** Under way between the world and a trail. */
  let flight: Flight | undefined;
  /** Behind the clouds the story opens from: no page of it yet. */
  let arriving = true;
  /** The open chapters' pictures are in, before any comic's. */
  let chaptersIn: Promise<void> | undefined;
  /** A comic, or the film, is open over the map. */
  let reading = false;

  const focusKey = () => {
    const el = document.activeElement;
    if (!el || !layer.contains(el)) return "";
    const target = el.closest(FOCUS_KEYS.map((k) => `[${k}]`).join(","));
    const key = target && FOCUS_KEYS.find((k) => target.hasAttribute(k));
    return key ? `[${key}="${CSS.escape(target.getAttribute(key)!)}"]` : "";
  };
  const pageMarkup = (story: StoryState) =>
    askedFirst(
      worldMarkup(view, cards, {
        leave,
        offline,
        film: !!hooks.film,
        state: story,
        catalog,
        champion: hooks.champion?.(),
        read: comicsRead(),
      }),
    );
  function render() {
    if (!isOpen || !state) return;
    const key = focusKey();
    cards = regionCards(state, catalog);
    const markup = pageMarkup(state);
    if (!repick(markup) && !repickWorld(layer, markup)) {
      trail?.destroy();
      trail = undefined;
      const place = list?.place();
      list?.stop();
      layer.innerHTML = markup;
      mountShownTrail();
      const page = view.book === "sofar" ? view.book : `${view.region}`;
      list = mountBookList(layer, page, place);
    }
    showPrizes(layer);
    (
      (key && layer.querySelector<HTMLElement>(key)) ||
      layer.querySelector<HTMLElement>(
        ".wm-card .ui-btn.is-primary, [data-wm-tab][aria-pressed='true']",
      )
    )?.focus({ preventScroll: true });
    void readyNext();
  }
  /**
   * The comic the map leads to next (or the one picked on the trail) is got
   * ready once what the player looks at has drawn.
   */
  async function readyNext() {
    const drawn = trail?.drawn;
    // (What is on show first: its flight has landed.)
    await flight?.landed;
    if (!isOpen) return;
    chaptersIn ??= downloadChapters(layer, cards, view.region, () => isOpen);
    await Promise.all([chaptersIn, drawn]);
    if (!isOpen || reading || trail?.drawn !== drawn) return;
    const stops = view.tab === "map" ? stopsOfPicked() : [];
    const stop =
      stops.find((s) => s.kind === "comic" && s.open && s.id === view.stop) ??
      nextStop(stops);
    hooks.comesNext?.(stop?.kind === "comic" ? stop.id : null);
  }
  /**
   * Another stop picked on the trail on show: only its card and the
   * stops' rings change, so the trail keeps its place, its motion and
   * its scenery.
   */
  function repick(markup: string) {
    const shown = layer.querySelector<HTMLElement>(".wt-view");
    const chapter = picked()?.status;
    if (
      !trail ||
      shown !== trail.root ||
      view.tab !== "map" ||
      view.place !== "trail" ||
      chapter?.kind !== "open" ||
      chapter.chapter.id !== trail.chapter
    )
      return false;
    const next = document.createElement("template");
    next.innerHTML = markup;
    const card = next.content.querySelector(".wm-card");
    const old = layer.querySelector(".wm-card");
    if (!card || !old) return false;
    old.replaceWith(card);
    // The chest bar shows which chest is picked, if one is.
    const bar = next.content.querySelector(".wt-chests");
    const oldBar = layer.querySelector(".wt-chests");
    if (bar && oldBar) oldBar.replaceWith(bar);
    const id =
      next.content
        .querySelector("[data-wm-stop].is-picked")
        ?.getAttribute("data-wm-stop") ?? "";
    trail.pick(id);
    return true;
  }
  function mountShownTrail() {
    const root = layer.querySelector<HTMLElement>(".wt-view");
    const status = picked()?.status;
    if (!root || status?.kind !== "open") return;
    const stops = trailStops(status.chapter, status.state, comicsRead());
    trail = mountTrail(root, {
      chapter: status.chapter.id,
      stops,
      picked:
        root
          .querySelector("[data-wm-stop].is-picked")
          ?.getAttribute("data-wm-stop") ?? null,
      token: nextStop(stops),
      cover: () => cardCover(root),
      arrive: flight?.landed,
    });
    void openReached(trail);
  }
  /**
   * The first time the trail leads to a comic it opens by itself, once the
   * token stands there; from then on its marker is there to read it again.
   * Not over something the player opened or picked meanwhile, nor while it
   * is still on its way (comicWait's callOff), nor once Back is pressed: the
   * trail stays up until the clouds close, and the comic would open over the
   * world.
   */
  async function openReached(mount: TrailMount) {
    await mount.settled;
    await new Promise((done) => setTimeout(done, REACHED_MS));
    if (!isOpen || trail !== mount || flight || reading) return;
    if (openItemPreviewNow()) return;
    const next = nextStop(stopsOfPicked());
    if (next?.kind !== "comic" || (view.stop ?? next.id) !== next.id) return;
    void read(next.id);
  }
  const picked = () => cards.find((c) => c.region.order === view.region);
  const stopsOfPicked = () => {
    const c = picked()?.status;
    return c?.kind === "open"
      ? trailStops(c.chapter, c.state, comicsRead())
      : [];
  };

  const wait = comicWait(layer, (id, opening) => hooks.read(id, opening));
  const close = (to?: WorldLeave) => {
    if (!isOpen) return;
    isOpen = false;
    wait.callOff();
    callOffFlight();
    hooks.comesNext?.(null);
    trail?.destroy();
    list?.stop();
    document.removeEventListener("keydown", onKey, true);
    const gone = () => {
      layer.remove();
      if (to) storyLeft();
    };
    if (reducedMotion()) gone();
    else {
      layer.classList.add("is-leaving");
      setTimeout(gone, 160);
    }
    if (current === handle) current = undefined;
    if (to) {
      back?.focus?.({ preventScroll: true });
      hooks.onLeave?.(to);
    }
  };
  const play = (stageId: string, encore = false) => {
    close();
    hooks.play(stageId, encore);
  };
  const read = async (comicId: string) => {
    if (reading) return;
    reading = true;
    const first = !comicsRead().has(comicId);
    const shown = await wait
      .open(comicId, view.tab, toldLate(comicId, stopsOfPicked()))
      .finally(() => (reading = false));
    if (!shown) return void readyNext();
    markComicRead(comicId);
    if (view.tab === "map")
      Object.assign(
        view,
        viewAfterComic(comicId, first, view.region, stopsOfPicked(), cards),
      );
    // Read for the first time: the trail again, its token hopping on.
    if (first) {
      trail?.destroy();
      trail = undefined;
    }
    render();
  };
  /** The film again; the map stays as it was under it. */
  const watch = async () => {
    if (reading || !hooks.film) return;
    reading = true;
    await wait.openFilm(hooks.film).finally(() => (reading = false));
    void readyNext();
  };
  const fly = (plan: Omit<FlightPlan, "layer" | "pin">) => {
    const mine = (flight = flyThroughClouds({
      layer,
      pin: `[data-wm-region="${view.region}"]`,
      ...plan,
    }));
    void mine.landed.then(() => {
      if (flight === mine) flight = undefined;
    });
    return mine;
  };
  /** Resolves once the page now on can be seen whole (a trail sees to its own
   *  painting: trail-mount.ts). */
  const pageShows = () => trail?.drawn ?? picturesShow(layer);
  /** Between the world and the picked region's trail, through the clouds. */
  const travel = (place: WorldView["place"]) => {
    if (flight?.leaving) return;
    fly({
      down: place === "trail",
      turning: flight,
      swap() {
        view.place = place;
        view.stop = null;
        render();
        return pageShows();
      },
    });
  };
  /** The page `view` asks for, out of the clouds once its pictures are in. */
  const arrive = (before?: Promise<unknown>, waited = false) => {
    arriving = true;
    const limit = tooLong();
    layer.innerHTML = comingMarkup(view.tab, leave);
    const pictures = async () => {
      await before;
      // (The other tab may be asked for meanwhile.)
      for (let markup = ""; isOpen && state;) {
        const now = pageMarkup(state);
        if (now === markup) return;
        markup = now;
        await loadPictures(picturesIn(markup));
      }
    };
    return fly({
      down: view.tab === "map" && view.place === "trail",
      limit,
      waited,
      arriving: () => Promise.race([pictures(), limit]),
      swap() {
        arriving = false;
        if (!state) take(undefined);
        render();
        return pageShows();
      },
    });
  };
  /** A tab whose pictures aren't in yet comes out of the clouds too. */
  const showTab = (tab: WorldTab) => {
    view.tab = tab;
    if (arriving) {
      for (const b of Array.from(layer.querySelectorAll("[data-wm-tab]")))
        b.setAttribute(
          "aria-pressed",
          `${b.getAttribute("data-wm-tab") === tab}`,
        );
      return;
    }
    callOffFlight();
    if (state && !picturesLoaded(picturesIn(pageMarkup(state)))) arrive();
    else render();
  };
  const callOffFlight = () => {
    flight?.cancel();
    flight = undefined;
  };
  /** Back inside the screen (the trail to the world), else out. */
  const goBack = () => {
    wait.callOff();
    if (!arriving && view.tab === "map" && view.place === "trail")
      travel("world");
    else close(leave);
  };

  /** A story prize's large preview: the item playing, how to win it. */
  const showPrize = (prize: { item: string } | { title: string }) => {
    wait.callOff();
    const c = picked()?.status;
    if (c?.kind !== "open") return;
    const id = "item" in prize ? prize.item : prize.title;
    const source = prizeSource(c.chapter, id, {
      stages: new Set(c.state.stages.filter((s) => s.claimed).map((s) => s.id)),
      chests: new Set(
        c.state.chests.filter((x) => x.claimed).map((x) => x.stars),
      ),
    });
    if (!source) return;
    openItemPreview(
      prizePreview(
        prize,
        source,
        chapterLabel(c.chapter),
        hooks.champion?.() ?? c.chapter.leads[0],
      ),
    );
  };

  const onKey = (e: KeyboardEvent) => {
    if (
      e.key !== "Escape" ||
      document.querySelector(".story-comic") ||
      openItemPreviewNow()
    )
      return;
    e.stopPropagation();
    goBack();
  };
  layer.addEventListener("click", (e) => {
    const target = e.target as Element;
    const hit = (name: string) =>
      target.closest<HTMLElement>(`[${name}]`)?.getAttribute(name) ?? null;
    if (hit("data-wm-leave") !== null) return close(leave);
    if (hit("data-wm-back") !== null) return goBack();
    const tab = hit("data-wm-tab");
    if (tab) {
      wait.callOff();
      return showTab(tab as WorldTab);
    }
    // Nothing under the clouds can be meant.
    if (flight?.blind) return;
    if (hit("data-wm-film") !== null) return void watch();
    if (hit("data-wm-sofar") !== null) {
      view.book = "sofar";
      return render();
    }
    const region = hit("data-wm-region");
    if (region) {
      const order = Number(region);
      // A second tap on the open region picked: its trail.
      const again =
        view.tab === "map" &&
        order === view.region &&
        picked()?.status.kind === "open";
      view.region = order;
      if (view.tab === "notebook") view.book = "region";
      return again ? travel("trail") : render();
    }
    if (hit("data-wm-trail")) return travel("trail");
    const item = hit("data-wm-item");
    if (item) return showPrize({ item });
    const title = hit("data-wm-title");
    if (title) return showPrize({ title });
    const chest = hit("data-wm-chest");
    if (chest) {
      wait.callOff();
      view.stop = chestPick(Number(chest));
      return render();
    }
    const stop = hit("data-wm-stop");
    if (stop) {
      wait.callOff(stop);
      view.stop = stop;
      return render();
    }
    const go = hit("data-wm-go");
    if (go) {
      const next = nextStop(stopsOfPicked());
      if (next?.kind === "comic") return void read(next.id);
      return play(next ? stopId(next) : go);
    }
    const stage = hit("data-wm-play");
    if (stage) return play(stage);
    const encore = hit("data-wm-encore");
    if (encore) return play(encore, true);
    const comic = hit("data-wm-read");
    if (comic) return void read(comic);
  });

  document.addEventListener("keydown", onKey, true);
  document.body.append(layer);
  /** The server's answer, or none: a fresh story then, which says so. */
  function take(loaded: StoryState | undefined) {
    const first = !state;
    state = loaded ?? freshStoryState(catalog);
    offline = !loaded;
    if (loaded) {
      setMyStory(loaded);
      storyVisited();
    }
    cards = regionCards(state, catalog);
    setOpenChapters(
      cards.filter((c) => c.status.kind === "open").map((c) => c.region.order),
    );
    if (!first) return;
    view.region = firstRegion(cards);
    if (o.from) Object.assign(view, returnView(o.from, cards, catalog));
  }
  const ready = arrive(
    askStoryState(hooks.api).then((answer) => {
      if (isOpen && answer.kind === "closed" && hooks.closed?.())
        return close(leave);
      const loaded = answer.kind === "open" ? answer.state : undefined;
      // Too late for the clouds: it takes the place of the fresh one.
      const late = !!state;
      if (!isOpen || (late && !loaded)) return;
      take(loaded);
      if (late && !arriving) render();
    }),
    o.waited,
  ).landed;
  const handle: WorldMapHandle = {
    close: () => close(),
    get open() {
      return isOpen;
    },
    ready,
    get trail() {
      return trail;
    },
  };
  current = handle;
  return handle;
}

/** The world map, if it is open. */
export const worldMapOpen = () => current;
