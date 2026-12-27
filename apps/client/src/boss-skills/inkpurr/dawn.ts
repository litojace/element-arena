/**
 * Dawn over a beaten Inkpurr: as it melts away, a warm light spreads from its
 * puddle over the tiles and lifts off it, then goes with the puddle. Soft
 * lights of the effects engine, never a filled shape: those end in a hard edge.
 */
import { fadeInOut, smoothstep } from "../../animation/fade-curves";
import type { Fx } from "../../fx-engine";

const AMBER = 0xffb454,
  PALE = 0xffdc9a;
/** From the last blow (s): the cat is low in its puddle, and the floor is bare again. */
const FROM = 0.8,
  UNTIL = 4.2;
/** How much of that it takes to come and to go. */
const COMES = 0.4,
  GOES = 0.42;
/** How far it lifts off the puddle (world px). */
const LIFT = 64;

/** The light `age` seconds after the last blow: how strong, and how far up (0 to 1). */
export function dawnLight(age: number) {
  const k = (age - FROM) / (UNTIL - FROM);
  return { strength: fadeInOut(k, COMES, GOES), up: smoothstep(0, 1, k) };
}

/**
 * Draws it over the puddle at `x`, `y`. Low graphics and Reduce motion keep
 * the light on the floor, which stands still and only fades.
 */
export function drawDawn(
  fx: Pick<Fx, "glow" | "at" | "lavish">,
  x: number,
  y: number,
  age: number,
) {
  const { strength, up } = dawnLight(age);
  if (strength <= 0) return;
  fx.glow(x, y + 8, 175, AMBER, 0.38 * strength, true);
  if (!fx.lavish) return;
  // Standing where the puddle is, so a fence or a post in front covers it.
  fx.at(y);
  fx.glow(x, y - LIFT * up, 130, AMBER, 0.28 * strength, false, 1.1);
  fx.glow(x, y - LIFT * up, 84, PALE, 0.09 * strength);
  fx.at(null);
}
