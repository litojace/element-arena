/**
 * The world map's state, as pure functions of the story state the server
 * sends (`StoryState`, packages/shared/src/story/progress.ts) and the
 * catalog: what each region shows, a chapter's trail of stops in order,
 * and the stop Continue plays next. No DOM here (world-map-view.ts draws,
 * world-map.ts acts), so tests/unit/story-world-model.test.ts holds it.
 */
import {
  buildStoryState,
  NO_STORY_PROGRESS,
  type StoryChapterState,
  type StoryStageState,
  type StoryState,
} from "../../../../../packages/shared/src/story/progress";
import { storyStage } from "../../../../../packages/shared/src/story/catalog";
import { STORY_CONTENT } from "../../../../../packages/shared/src/story/releases";
import { starCount } from "../../../../../packages/shared/src/story/star-goals";
import type {
  StoryCatalog,
  StoryChapter,
  StoryStage,
} from "../../../../../packages/shared/src/story/types";
import type { Comic, ComicPlace } from "../comic/comic-types";
import { COMICS } from "../comic/comics";
import { stageNumber } from "../stage-label";
import { WORLD_REGIONS, type WorldRegion } from "./world-regions";

/** Which page the screen shows. */
export type WorldTab = "map" | "notebook";
export interface WorldView {
  tab: WorldTab;
  /** The region picked (its chapter's order). */
  region: number;
  /** On the map: the eight regions, or the picked chapter's trail. */
  place: "world" | "trail";
  /** In the Notebook: what happened so far, or the picked region's spread. */
  book: "sofar" | "region";
  /** On the trail: the stop picked (a stage id, or a comic's id). */
  stop: string | null;
}

/**
 * What a region's medallion says. `open`: its chapter can be played (done
 * once its Keeper is beaten). The rest are locked, each with its reason:
 * the chapter before it isn't cleared, it isn't out (with its day when the
 * server named one), or this app is too old for it.
 */
export type RegionStatus =
  | { kind: "open"; chapter: StoryChapter; state: StoryChapterState }
  | { kind: "after"; chapter: number }
  | { kind: "soon"; date: string | null }
  | { kind: "update" };

export interface RegionCard {
  region: WorldRegion;
  status: RegionStatus;
  /** Stars won and stars there are (0 / 0 while it's locked). */
  stars: number;
  most: number;
}

/**
 * The state for a player whose stars couldn't be loaded: chapter 1 open
 * from its first stage, as for a new player. The server still decides
 * every stage a player asks for.
 */
export function freshStoryState(catalog: StoryCatalog): StoryState {
  return buildStoryState(
    NO_STORY_PROGRESS,
    catalog.slice(0, 1).map((c) => ({ chapter: c.id, released: true })),
    STORY_CONTENT,
    catalog,
  );
}

/** Each region's card, in the map's order. */
export function regionCards(
  state: StoryState,
  catalog: StoryCatalog,
): RegionCard[] {
  return WORLD_REGIONS.map((region) => {
    const chapter = catalog.find((c) => c.order === region.order);
    const sent = chapter && state.chapters.find((c) => c.id === chapter.id);
    const upcoming = state.upcoming.find((u) => u.order === region.order);
    const status: RegionStatus =
      chapter && sent
        ? sent.open
          ? { kind: "open", chapter, state: sent }
          : { kind: "after", chapter: region.order - 1 }
        : state.needsUpdate.some((u) => u.order === region.order)
          ? { kind: "update" }
          : { kind: "soon", date: upcoming?.date ?? null };
    const shown = status.kind === "open" ? status : undefined;
    return {
      region,
      status,
      stars: shown?.state.stars ?? 0,
      most: shown ? shown.chapter.stages.length * 3 : 0,
    };
  });
}

/** Stars over every open chapter, and how many there are in them. */
export function allStars(cards: readonly RegionCard[]) {
  return cards.reduce(
    (sum, c) => ({ stars: sum.stars + c.stars, most: sum.most + c.most }),
    { stars: 0, most: 0 },
  );
}

/** The stage a comic is placed `when` (before or after), if it is. */
const stageAt = (place: ComicPlace, when: "before" | "after") =>
  when === "before"
    ? "before" in place && place.before
    : "after" in place && place.after;

/**
 * A stop on a chapter's trail: its comic, or one of its stages. `toldBy`:
 * the comic to read first, while what this stop is would give it away
 * (Comic.reveals). Until then nothing about the stop is said but its place
 * and number.
 */
export type TrailStop = { toldBy?: string } & (
  | {
      kind: "comic";
      id: string;
      /** Its stage is open (a comic before it) or won (one after it). */
      open: boolean;
      /** Read or skipped on this device (comics-read.ts). */
      read: boolean;
      /** The stage it is placed by: before or after it, and whether it is won. */
      by: {
        trail: StoryStage["trail"];
        when: "before" | "after";
        won: boolean;
      };
    }
  | {
      kind: "stage";
      stage: StoryStage;
      state: StoryStageState | undefined;
      /** Its number among its trail's stages ("Stage 3", "Side stage 1"). */
      n: number;
    }
);

/**
 * A chapter's stops in the order they are played: each main stage, then the
 * side stages that follow it (StoryStage.follows), each stage with the
 * comics placed before and after it (Comic.place). Only the stages this
 * app was sent are listed. `read`: the comics read (comics-read.ts). What
 * comes after a comic that reveals a secret keeps it (TrailStop.toldBy).
 */
export function trailStops(
  chapter: StoryChapter,
  state: StoryChapterState,
  read: ReadonlySet<string>,
  comics: readonly Pick<Comic, "id" | "place" | "reveals">[] = COMICS,
): TrailStop[] {
  const sent = new Map(state.stages.map((s) => [s.id, s]));
  const known = chapter.stages.filter((s) => sent.has(s.id));
  const stop = (stage: StoryStage): TrailStop => ({
    kind: "stage",
    stage,
    state: sent.get(stage.id),
    n: stageNumber(chapter, stage),
  });
  const withComics = (stage: StoryStage): TrailStop[] => {
    const now = sent.get(stage.id);
    const placed = (when: "before" | "after", open: boolean) =>
      comics
        .filter(({ place }) => stageAt(place, when) === stage.id)
        .map(({ id }) => ({
          kind: "comic" as const,
          id,
          open,
          read: read.has(id),
          by: { trail: stage.trail, when, won: cleared(now) },
        }));
    return [
      ...placed("before", !!now?.open),
      stop(stage),
      ...placed("after", !!now?.clears),
    ];
  };
  const stops = known
    .filter((s) => s.trail === "main")
    .flatMap((main) => [
      ...withComics(main),
      ...known.filter((s) => s.follows === main.id).flatMap(withComics),
    ]);
  return keepSecrets(stops, comics);
}

/**
 * Marks the stops after a comic that `reveals` something, until this player
 * knows it: they read it here, or won a stage past it (on another device).
 */
function keepSecrets(
  stops: readonly TrailStop[],
  comics: readonly Pick<Comic, "id" | "reveals">[],
): TrailStop[] {
  const telling = new Set(comics.filter((c) => c.reveals).map((c) => c.id));
  let toldBy: string | undefined;
  return stops.map((stop, i) => {
    const waits = toldBy;
    if (stop.kind === "comic" && telling.has(stop.id) && !stop.read) {
      const wonPast = stops
        .slice(i)
        .some((s) => s.kind === "stage" && cleared(s.state));
      if (!wonPast) toldBy = stop.id;
    }
    return waits ? { ...stop, toldBy: waits } : stop;
  });
}

/** Whether a comic is the story's first: chapter 1's, before its first stage. */
export const startsStory = (comic: Pick<Comic, "place">) => {
  if (!("before" in comic.place)) return false;
  const chapter = storyStage(comic.place.before)?.chapter;
  return chapter?.order === 1 && chapter.stages[0].id === comic.place.before;
};

const cleared = (s: StoryStageState | undefined) =>
  !!s && starCount(s.stars) > 0;

/**
 * Where Continue goes: the first stop on the trail not yet done (an open
 * comic not read, or an open stage never cleared), main stages and comics
 * before side stages. A comic with a main stage past it cleared is behind
 * the player, read here or not (another device, storage emptied). A comic
 * before a side stage is told on the way to that stage, not on the main
 * trail; one after it, as soon as it is won. Null when every open stop is
 * done.
 */
export function nextStop(stops: readonly TrailStop[]): TrailStop | null {
  const furthest = stops.reduce(
    (last, s, i) =>
      s.kind === "stage" && s.stage.trail === "main" && cleared(s.state)
        ? i
        : last,
    -1,
  );
  const firstOf = (side: boolean) =>
    stops.find((stop, i) => {
      if (stop.kind === "comic") {
        if (!stop.open || stop.read) return false;
        if (stop.by.trail === "main") return !side && i > furthest;
        return stop.by.when === "after" ? !side : side && !stop.by.won;
      }
      return (
        (stop.stage.trail === "side") === side &&
        !!stop.state?.open &&
        !cleared(stop.state)
      );
    });
  return firstOf(false) ?? firstOf(true) ?? null;
}

/**
 * Where the trail stands when nobody picked a stop: the next one, or, with
 * every open stop done, the furthest open one. (It went back to the first
 * comic of a chapter just finished, 24 Dec 2026.)
 */
export function restingStop(stops: readonly TrailStop[]): TrailStop {
  const open = stops.filter((s) =>
    s.kind === "comic" ? s.open : !!s.state?.open,
  );
  return nextStop(stops) ?? open[open.length - 1] ?? stops[0];
}

/**
 * Whether comic `comicId` tells what is over by now: a side stage's comic,
 * opened once the chapter's last main stage is won. The side stages come
 * after the main trail (nextStop), so the comic says it goes back.
 */
export function toldLate(comicId: string, stops: readonly TrailStop[]) {
  const comic = stops.find((s) => s.kind === "comic" && s.id === comicId);
  if (comic?.kind !== "comic" || comic.by.trail !== "side") return false;
  const main = stops.flatMap((s) =>
    s.kind === "stage" && s.stage.trail === "main" ? [s.state] : [],
  );
  return cleared(main.at(-1));
}

/** A stop's id: the comic's, or the stage's. */
export const stopId = (stop: TrailStop) =>
  stop.kind === "comic" ? stop.id : stop.stage.id;

/**
 * Where the map opens when the player comes back from stage `stageId`'s
 * results: its chapter's trail, on the stop Continue plays next (the next
 * stage after a win, the same one again after a loss). A chapter that
 * isn't open shows its region on the world; a stage not in the catalog
 * changes nothing.
 */
export function returnView(
  stageId: string,
  cards: readonly RegionCard[],
  catalog: StoryCatalog,
): Partial<WorldView> {
  const found = storyStage(stageId, catalog);
  if (!found) return {};
  const region = found.chapter.order;
  const open = cards.some(
    (c) => c.region.order === region && c.status.kind === "open",
  );
  return { tab: "map", region, place: open ? "trail" : "world", stop: null };
}

/**
 * Where the map goes when comic `comicId`, read on region `region`'s trail,
 * closes: on to the stop after it. The first reading of a chapter's last
 * comic goes on to the next chapter: its trail when it is open, else its
 * region on the world, which says when it opens. Read again, the last comic
 * stays picked. Null when the comic isn't on this trail.
 */
export function viewAfterComic(
  comicId: string,
  first: boolean,
  region: number,
  stops: readonly TrailStop[],
  cards: readonly RegionCard[],
): Pick<WorldView, "region" | "place" | "stop"> | null {
  const at = stops.findIndex((stop) => stopId(stop) === comicId);
  if (at < 0) return null;
  const last = at === stops.length - 1;
  const next = cards.find((c) => c.region.order === region + 1);
  if (first && last && next)
    return {
      region: next.region.order,
      place: next.status.kind === "open" ? "trail" : "world",
      stop: null,
    };
  return { region, place: "trail", stop: stopId(stops[at + 1] ?? stops[at]) };
}

/** The region to start on: the first open chapter not yet done, else the first. */
export function firstRegion(cards: readonly RegionCard[]) {
  const open = cards.filter((c) => c.status.kind === "open");
  const todo = open.find(
    (c) => c.status.kind === "open" && !c.status.state.done,
  );
  return (todo ?? open[0] ?? cards[0]).region.order;
}

/** What the map opens on, unless it is opened on a stage's trail. */
export const firstView = (cards: readonly RegionCard[]): WorldView => ({
  tab: "map",
  region: firstRegion(cards),
  place: "world",
  book: "sofar",
  stop: null,
});
