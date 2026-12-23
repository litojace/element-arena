import { smoothstep } from "../animation/fade-curves";
import { DRAWN_ENTRANCES } from "./collection-fx";
import { SIGNATURE_VICTORIES } from "./signature";
import { faded } from "./signature/pens";
import type { G } from "./signature/shapes";

/**
 * Entrances and victories with less motion (Settings, Reduce motion): what a
 * player owns still shows, as the one picture its Shop tile shows, which
 * fades in, stands still for as long as the scene plays, and fades out.
 */
const FADE_S = 0.4;

/** How strongly a scene's picture shows, `t` seconds into its `length`. */
export const stillShare = (t: number, length: number) =>
  smoothstep(0, FADE_S, Math.min(t, length - t));

/** Where and how a scene is drawn, as in collection-fx.ts. */
export interface ScenePlace {
  x: number;
  y: number;
  sc: number;
  flat?: number;
  plain?: boolean;
}

/** An entrance's still, `t` seconds into the greeting. False once it's over. */
export function drawStillEntrance(
  under: G,
  front: G | undefined,
  id: string,
  { x, y, sc, flat, plain }: ScenePlace,
  t: number,
) {
  const scene = DRAWN_ENTRANCES[id];
  if (!scene || t > scene.length) return false;
  const share = stillShare(t, scene.length);
  const near = front && faded(front, share);
  scene.draw(faded(under, share), x, y, sc, scene.still, near, flat, plain);
  return true;
}

/** A victory's still, `t` seconds into it. False once it's over. */
export function drawStillVictory(
  under: G,
  id: string,
  { x, y, sc, flat, plain }: ScenePlace,
  t: number,
) {
  const scene = SIGNATURE_VICTORIES[id];
  if (!scene || t > scene.length) return false;
  const share = stillShare(t, scene.length);
  scene.draw(faded(under, share), x, y, sc, scene.still, flat, plain);
  return true;
}
