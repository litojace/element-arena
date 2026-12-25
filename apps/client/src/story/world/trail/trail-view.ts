/**
 * A chapter's wide trail as markup (owner, 21 Dec): its painted landscape
 * (trail/paint/, shipped as pictures: trail-pictures.ts), each stop in its
 * own scene along one winding road, and the player's champion standing at
 * the next stop. The view is a window onto it; trail-mount.ts measures the
 * window, pans the layers (trail-pan.ts) and plays what changed
 * (trail-arrival.ts).
 *
 * Over the painted road the game draws the dots still ahead and the cream
 * line walked so far, on the same bends the painter used.
 *
 * Positions are in the trail's own units (trail-layout.ts): `--x` in
 * heights, `--y` a share of the height; CSS multiplies by `--trail-h`.
 * Styles: themes/poster/story-trail.css.
 */
import type { CharacterId } from "../../../../../../packages/shared/src/index";
import { roadClip } from "./trail-cover";
import { fighterAvatar } from "../../../fighter-art";
import { stopId, type TrailStop } from "../world-model";
import { roadPath, TRAIL_SHOWN, type TrailLayout } from "./trail-layout";
import { trailPictureUrls } from "./trail-pictures";
import { trailNow } from "./trail-seen";
import { hasTurned } from "./trail-turns";
import { isPainted, wayLayout } from "./trail-way";

/** Parallax rates: the sky and far land drift slower than the ground. */
export const TRAIL_RATES = { far: 0.4, world: 1 } as const;

export interface TrailParts {
  stops: readonly TrailStop[];
  /** The stop picked (its card shows beside the trail). */
  picked: string | null;
  /** The stop the token stands on: the next to play. */
  token: TrailStop | null;
  chapter: { id: string; order: number; element: string };
  champion: CharacterId;
  /** One stop's button, at its spot (world-map-view.ts draws it); `next`
   *  is the stop to play next, the trail's hero; `onTheWay`, a small one
   *  between two scenes (trail-way.ts). */
  stop(
    stop: TrailStop,
    at: readonly [number, number],
    picked: boolean,
    next: boolean,
    onTheWay: boolean,
  ): string;
}

const spotStyle = ([x, y]: readonly [number, number]) =>
  `--x:${Math.round(x * 1000) / 1000};--y:${Math.round(y * 1000) / 1000}`;

/**
 * The dots still ahead, and each stretch's walked line (drawn on later),
 * as far as the last stop: the painted road ends there, at the Keeper.
 */
function roadMarks(chapter: string, layout: TrailLayout, walked: number) {
  const bends = layout.bends.slice(0, -1);
  const steps = bends
    .map(
      (bend, i) =>
        `<path class="wt-road-walk${i <= walked ? " is-walked" : ""}" data-bend="${i}" pathLength="1" d="${roadPath([bend])}"/>`,
    )
    .join("");
  const width = Math.round(layout.width * 1000) / 10;
  const clip = roadClip(chapter, width);
  return `<svg class="wt-road-art" viewBox="0 0 ${width} 100" preserveAspectRatio="none" aria-hidden="true">${clip.markup}<g${clip.attribute}><path class="wt-road-ahead" d="${roadPath(bends)}"/>${steps}</g></svg>`;
}

export function trailMarkup(p: TrailParts) {
  const layout = wayLayout(p.stops, p.chapter.id);
  const { reach: walked, stars } = trailNow(p.stops, p.token);
  const pictures = trailPictureUrls(
    p.chapter.id,
    hasTurned(p.chapter.id, stars),
  );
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
        !isPainted(p.stops, i),
      ),
    )
    .join("");
  // Decoded by now (trail-pictures.ts). "async" would still let the view show
  // some frames before its painting: stops and a road on black.
  const picture = (cls: string, url: string | undefined) =>
    url
      ? `<img class="${cls}" src="${url}" alt="" decoding="sync" draggable="false">`
      : "";
  const style = [
    `--trail-w:${Math.round(layout.width * 1000) / 1000}`,
    `--trail-shown:${TRAIL_SHOWN}`,
    `--trail-land:var(--el-${p.chapter.element.toLowerCase()})`,
  ].join(";");
  return `<div class="wm-map is-trail wt-view is-loading" data-wm-place="trail" data-trail-chapter="${p.chapter.id}" tabindex="-1" style="${style}"><div class="wt-layer wt-far" aria-hidden="true">${picture("wt-far-pic", pictures?.far)}${picture("wt-far-pic is-past", pictures?.far)}${picture("wt-clouds", pictures?.clouds)}${picture("wt-birds", pictures?.birds)}</div><div class="wt-layer wt-world">${picture("wt-ground-pic", pictures?.ground)}${roadMarks(p.chapter.id, layout, walked)}${stops}${token}</div><i class="wt-edge is-left" aria-hidden="true"></i></div>`;
}

/** The style a stop's button takes for its spot. */
export const stopSpot = spotStyle;
