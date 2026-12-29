/**
 * The story's painted world (scripts/world-map-paint): one picture of every
 * land awake, and a veil for each that lies over it while it is closed (the
 * same land asleep, under mist). The pins stand where the painter says
 * (world.json), so a stop is always on its road.
 */
import type { StoryChapter } from "../../../../../packages/shared/src/story/types";
import painted from "./painted/world.json";

type Spot = readonly [x: number, y: number];
interface Painted {
  /** In percent of the core, the part the stops stand in. */
  spots: Readonly<Record<string, Spot>>;
  /** Left, top, width and height in percent of the picture. */
  veils: Readonly<Record<string, readonly [number, number, number, number]>>;
}

const PICTURES = import.meta.glob<string>("./painted/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const PLACES = painted as unknown as Painted;

/** Each chapter's land, by its place in the story's order. */
const LANDS = [
  "vale",
  "shallows",
  "gardens",
  "heights",
  "promenade",
  "peaks",
  "coilworks",
  "hidden",
] as const;
const landOf = (order: StoryChapter["order"]) => LANDS[order - 1];

const picture = (name: string) => PICTURES[`./painted/${name}.webp`];

const at = ([x, y]: Spot) => `left:${x}%;top:${y}%`;
/** Where a region's pin stands. */
export const regionSpot = (order: number) => at(PLACES.spots[landOf(order)]);
export const markSpot = (mark: "plaza" | "spire") => at(PLACES.spots[mark]);

/** The world, with a veil over each land in `closed` (chapter orders). */
export function worldPainting(closed: readonly number[]) {
  const veils = closed
    .map((order) => {
      const name = landOf(order);
      const box = PLACES.veils[name];
      // The eighth has no veil: its mist is in the world's own picture.
      if (!box) return "";
      const [x, y, w, h] = box;
      return `<img class="ww-veil" src="${picture(`veil-${name}`)}" alt="" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%">`;
    })
    .join("");
  return `<div class="ww-picture" aria-hidden="true"><img class="ww-world" src="${picture("world")}" alt="">${veils}</div>`;
}
