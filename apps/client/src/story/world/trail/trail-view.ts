/**
 * A chapter's wide trail as markup (owner, 21 Dec): a landscape a few
 * screens wide from the chapter's element (trail-scenery.ts), its stops
 * along one winding road, and the player's champion standing at the next
 * stop. The view is a window onto it; trail-mount.ts measures the window,
 * pans the layers (trail-pan.ts) and plays what changed (trail-arrival.ts).
 *
 * Positions are in the trail's own units (trail-layout.ts): `--x` in
 * heights, `--y` a share of the height; CSS multiplies by `--trail-h`.
 * Styles: themes/poster/story-trail.css.
 */
import type { CharacterId } from "../../../../../../packages/shared/src/index";
import { fighterAvatar } from "../../../fighter-art";
import { stopId, type TrailStop } from "../world-model";
import { trailLayout, type TrailLayout } from "./trail-layout";
import { sceneryFor } from "./trail-scenery";
import {
  ambientMarkup,
  distantMarkup,
  farMarkup,
  groundMarkup,
  nearMarkup,
} from "./trail-scenery-view";
import { trailNow } from "./trail-seen";

/** Parallax rates: the skyline drifts slower, the near strip faster. */
export const TRAIL_RATES = {
  haze: 0.2,
  far: 0.45,
  world: 1,
  near: 1.3,
} as const;

export interface TrailParts {
  stops: readonly TrailStop[];
  /** The stop picked (its card shows beside the trail). */
  picked: string | null;
  /** The stop the token stands on: the next to play. */
  token: TrailStop | null;
  chapter: { id: string; order: number; element: string };
  champion: CharacterId;
  /** One stop's button, at its spot (world-map-view.ts draws it); `next`
   *  is the stop to play next, the trail's hero. */
  stop(
    stop: TrailStop,
    at: readonly [number, number],
    picked: boolean,
    next: boolean,
  ): string;
}

const spotStyle = ([x, y]: readonly [number, number]) =>
  `--x:${Math.round(x * 1000) / 1000};--y:${Math.round(y * 1000) / 1000}`;

/** The layout for these stops (shared with the mount). */
export const layoutOf = (stops: readonly TrailStop[]): TrailLayout =>
  trailLayout(stops.length);

export function trailMarkup(p: TrailParts) {
  const layout = layoutOf(p.stops);
  const s = sceneryFor(p.chapter.element);
  const seed = p.chapter.order;
  const walked = trailNow(p.stops, p.token).reach;
  const tokenAt = p.token ? p.stops.indexOf(p.token) : -1;
  const token =
    tokenAt >= 0
      ? `<div class="wt-token" style="${spotStyle(layout.spots[tokenAt])}" aria-hidden="true"><span class="wt-token-pin">${fighterAvatar(p.champion, "wt-token")}</span></div>`
      : "";
  const stops = p.stops
    .map((stop, i) =>
      p.stop(
        stop,
        layout.spots[i],
        stopId(stop) === p.picked,
        stop === p.token,
      ),
    )
    .join("");
  const tokens = [
    `--trail-w:${Math.round(layout.width * 1000) / 1000}`,
    `--trail-land:var(${s.land})`,
    `--trail-grow:var(${s.growth})`,
    `--trail-water:var(${s.water})`,
    `--trail-light:var(${s.light})`,
  ].join(";");
  return `<div class="wm-map is-trail wt-view" data-wm-place="trail" data-trail-chapter="${p.chapter.id}" tabindex="-1" style="${tokens}"><div class="wt-sky" aria-hidden="true"><i class="wt-sun"></i></div><div class="wt-layer wt-haze" aria-hidden="true">${distantMarkup(s, layout.width, seed)}</div><div class="wt-layer wt-far" aria-hidden="true">${farMarkup(s, layout, seed)}</div><div class="wt-layer wt-world">${groundMarkup(layout, s, seed, walked)}<div class="wt-amb-set" aria-hidden="true">${ambientMarkup(layout, s, seed)}</div>${stops}${token}</div><div class="wt-layer wt-near" aria-hidden="true">${nearMarkup(layout, s, seed)}</div><i class="wt-edge is-left" aria-hidden="true"></i></div>`;
}

/** The style a stop's button takes for its spot. */
export const stopSpot = spotStyle;
