/** In the page: a shot of the film with its motion, opened once. */
import type { FontUrls } from "../../../engine/fonts";
import { openScene } from "../clips/open-scene";
import { theShot } from "../plan/timed";
import { KITCHEN_SHOTS } from "../shots/all";
import { MOTIONS } from "./motions";
import { played } from "./played";

const scenes = new Map<number, ReturnType<typeof open>>();
async function open(fonts: FontUrls, number: number) {
  const shot = KITCHEN_SHOTS.find((it) => it.shot === number);
  return (
    shot && openScene(fonts, played(shot, theShot(number), MOTIONS[number]))
  );
}
/** None for a shot outside the kitchen. */
export function theOpenShot(fonts: FontUrls, number: number) {
  if (!scenes.has(number)) scenes.set(number, open(fonts, number));
  return scenes.get(number)!;
}
