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
import { WORLD_REGIONS, type WorldRegion } from "./world-regions";

/** Which page the screen shows. */
export type WorldTab = "map" | "notebook";
export interface WorldView {
  tab: WorldTab;
  /** The region picked (its chapter's order). */
  region: number;
  /** On the map: the eight regions, or the picked chapter's trail. */
  place: "world" | "trail";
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

/** A stop on a chapter's trail: its comic, or one of its stages. */
export type TrailStop =
  | { kind: "comic"; id: string; place: ComicPlace }
  | {
      kind: "stage";
      stage: StoryStage;
      state: StoryStageState | undefined;
      /** Its number among its trail's stages ("Stage 3", "Side stage 1"). */
      n: number;
    };

/**
 * A chapter's stops in the order they are played: each main stage, the
 * comics whose place is before it, and after it the side stages that follow it
 * (StoryStage.follows). Only the stages this app was sent are listed.
 */
export function trailStops(
  chapter: StoryChapter,
  state: StoryChapterState,
  comics: readonly Pick<Comic, "id" | "place">[] = COMICS,
): TrailStop[] {
  const sent = new Map(state.stages.map((s) => [s.id, s]));
  const known = chapter.stages.filter((s) => sent.has(s.id));
  const number = (s: StoryStage) =>
    known.filter((x) => x.trail === s.trail).indexOf(s) + 1;
  const stop = (stage: StoryStage): TrailStop => ({
    kind: "stage",
    stage,
    state: sent.get(stage.id),
    n: number(stage),
  });
  const out: TrailStop[] = [];
  for (const main of known.filter((s) => s.trail === "main")) {
    for (const { id, place } of comics)
      if (place.before === main.id) out.push({ kind: "comic", id, place });
    out.push(stop(main));
    for (const side of known.filter((s) => s.follows === main.id))
      out.push(stop(side));
  }
  return out;
}

const cleared = (s: StoryStageState | undefined) =>
  !!s && starCount(s.stars) > 0;

/**
 * Where Continue goes: the first stop on the trail not yet done (a comic
 * before a stage never cleared, or an open stage never cleared), main
 * stages before side stages. Null when every open stage is cleared.
 */
export function nextStop(stops: readonly TrailStop[]): TrailStop | null {
  const firstOf = (side: boolean) =>
    stops.find((stop, i) => {
      if (stop.kind === "comic") {
        if (side) return false;
        const next = stops[i + 1];
        return next?.kind === "stage" && next.state?.open && !next.state.clears;
      }
      return (
        (stop.stage.trail === "side") === side &&
        !!stop.state?.open &&
        !cleared(stop.state)
      );
    });
  return firstOf(false) ?? firstOf(true) ?? null;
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
