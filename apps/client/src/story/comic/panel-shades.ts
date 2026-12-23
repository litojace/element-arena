/**
 * The shadows a dark place's one light throws from its cast (panel-lamp.ts;
 * the place's own are painted, scenery/paint/roots-shadows.ts): out from
 * the feet, away from the light, as strong as it burns (story-lamp.css).
 * Which way that is depends on the panel's shape, so each is aimed when the
 * panel has its size (comic-bubbles.ts keepFitted), and as its figure moves
 * (comic-rig-game.ts).
 */
import type { Backdrop } from "./backdrops/backdrop";
import type { PanelSpot } from "./comic-types";
import { el } from "./panel-nodes";
import { FRAME } from "./scenery/vale-frame";

export interface Size {
  width: number;
  height: number;
}
interface Point {
  x: number;
  y: number;
}

/** What a shadow needs to know of whoever throws it. */
interface Thrower {
  spot: PanelSpot;
  /** Where its feet stand from there, in shares of its height. */
  feet: number;
  /** How wide they stand, in shares of their height. */
  wide: number;
  place: Backdrop;
  /** They stand in the place's picture: `spot` is in percent of that. */
  inPicture?: boolean;
}
const throwers = new WeakMap<HTMLElement, Thrower>();

/** The floor seen from the eye's height: this much as deep as it is wide. */
const FLAT = 0.3;

/** Where `x`, in percent of a place's picture, is in a panel: px from its left. */
function pictureX(place: Backdrop, x: number, { width, height }: Size) {
  const across = place.layers.mid?.[0]?.across ?? 50;
  const picture = height * (FRAME.w / FRAME.h);
  return (across / 100) * width + ((x - across) / 100) * picture;
}

/** Where a dark place's light stands in a panel, px from its left and top. */
export function lampAt(place: Backdrop, size: Size): Point {
  const { x, bottom } = place.lamp ?? { x: 50, bottom: 0 };
  return {
    x: pictureX(place, x, size),
    y: size.height * (1 - bottom / 100),
  };
}

/** Where someone's feet are in a panel, `moved` px from their spot. */
export function footAt(
  { spot, feet, place, inPicture }: Omit<Thrower, "wide">,
  size: Size,
  moved = 0,
): Point {
  const x = inPicture
    ? pictureX(place, spot.x, size)
    : (spot.x / 100) * size.width;
  const tall = (spot.height / 100) * size.height;
  return {
    x: x + ((spot.aside ?? 0) + feet) * tall + moved,
    y: size.height * (1 - spot.bottom / 100),
  };
}

/**
 * A shadow from `foot`, away from `light`: which way (radians), how long
 * and how thick (px), for someone `tall` and `wide`. Longer the further
 * from the light they stand; short right beside it.
 */
export function thrown(light: Point, foot: Point, tall: number, wide: number) {
  // On the floor itself, where near and far are as long as left and right.
  const dx = foot.x - light.x,
    dy = (foot.y - light.y) / FLAT;
  const far = Math.hypot(dx, dy) || 1;
  const reach = tall * (0.6 + 0.6 * Math.min(1, far / (tall * 3)));
  const x = (dx / far) * reach,
    y = (dy / far) * reach * FLAT;
  const sideways = Math.abs(dx / far);
  return {
    turn: Math.atan2(y, x),
    long: Math.hypot(x, y),
    thick: wide * (sideways * FLAT + (1 - sideways)),
  };
}

/** Someone's shadow in a dark place, to go in their shade on the ground. */
export function thrownNode(by: Thrower) {
  const node = el("i", "sc-thrown");
  throwers.set(node, by);
  return node;
}

/** Aim a shadow in a panel of `size`, its figure `moved` px from its spot. */
export function aimShade(node: HTMLElement, size: Size, moved = 0) {
  const by = throwers.get(node);
  if (!by || !size.height) return;
  const tall = (by.spot.height / 100) * size.height;
  const { turn, long, thick } = thrown(
    lampAt(by.place, size),
    footAt(by, size, moved),
    tall,
    by.wide * tall,
  );
  node.style.setProperty("--turn", `${turn.toFixed(3)}rad`);
  node.style.setProperty("--long", `${long.toFixed(1)}px`);
  node.style.setProperty("--thick", `${thick.toFixed(1)}px`);
}

/** Aim every shadow under `root`, each in its own panel. */
export function aimShades(root: ParentNode) {
  root.querySelectorAll<HTMLElement>(".sc-thrown").forEach((node) => {
    const shot = node.closest<HTMLElement>(".sc-shot");
    if (shot)
      aimShade(node, { width: shot.offsetWidth, height: shot.offsetHeight });
  });
}
