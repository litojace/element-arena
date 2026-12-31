/**
 * The story's painted world (scripts/world-map-paint): one picture of every
 * land awake, and a veil over each that is closed (the same land asleep,
 * under mist). The pins stand where the painter says (painted/world.json),
 * so a stop is always on its road.
 */
import type { StoryChapter } from "../../../../../packages/shared/src/story/types";
import { worldLife, worldStill } from "./world-life";
import {
  HIDDEN,
  PLACES,
  WORLD_SET,
  landOf,
  pictureUrl,
  type Box,
  type Land,
  type Spot,
} from "./world-pictures";

const at = ([x, y]: Spot) => `left:${x}%;top:${y}%`;
const inside = ([x, y, w, h]: Box) =>
  `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;

/** Where a region's pin stands. */
export const regionSpot = (order: StoryChapter["order"]) =>
  at(PLACES.spots[landOf(order)]);
export const markSpot = (mark: "plaza" | "spire") => at(PLACES.spots[mark]);

export interface LandState {
  order: StoryChapter["order"];
  open: boolean;
  won: boolean;
}

/** The lands under a veil: the closed ones, and the eighth until it is won. */
export const veiledLands = (lands: readonly LandState[]): Land[] =>
  lands
    .filter(({ order, open, won }) => (landOf(order) === HIDDEN ? !won : !open))
    .map(({ order }) => landOf(order));

function veil(land: Land, open: boolean) {
  const cls = `ww-veil${open ? " is-thin" : ""}`;
  const mist = `<img class="${cls}" src="${pictureUrl(`veil-${land}`)}" alt="" style="${inside(PLACES.veils[land])}">`;
  if (land !== HIDDEN) return mist;
  return `${mist}<img class="${cls} ww-mist" src="${pictureUrl("mist-drift")}" alt="" style="${inside(PLACES.drift)}">`;
}

/** The world under the pins, each land as this player has it. */
export function worldPainting(lands: readonly LandState[]) {
  const open = lands.filter((l) => l.open).map((l) => landOf(l.order));
  const veils = veiledLands(lands)
    .map((land) => veil(land, open.includes(land)))
    .join("");
  const { src, srcset, sizes } = WORLD_SET;
  return `<div class="ww-sea" aria-hidden="true" style="background:${PLACES.sea}"></div><div class="ww-picture${worldStill() ? " is-still" : ""}" aria-hidden="true"><img class="ww-world" src="${src}" srcset="${srcset}" sizes="${sizes}" alt="">${veils}${worldLife(open)}</div>`;
}

/**
 * Another region picked on the world on show: only its pins and card
 * change, so the painting stays and its clouds keep their way. False when
 * the screen shows something else, or a land has changed.
 */
export function repickWorld(layer: HTMLElement, markup: string): boolean {
  const next = document.createElement("template");
  next.innerHTML = markup;
  const lands = (root: ParentNode) =>
    root.querySelector(".wm-map.is-world")?.getAttribute("data-ww-lands");
  if (!lands(layer) || lands(layer) !== lands(next.content)) return false;
  const parts = [".ww-pins", ".wm-card"].map(
    (part) =>
      [layer.querySelector(part), next.content.querySelector(part)] as const,
  );
  if (parts.some(([old, fresh]) => !old || !fresh)) return false;
  for (const [old, fresh] of parts) old!.replaceWith(fresh!);
  return true;
}
