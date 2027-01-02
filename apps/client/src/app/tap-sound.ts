/**
 * The sound of a button, on the click and not on the finger going down: a
 * list scrolled by a finger that lands on a button is no tap.
 */
import { isLiftClick } from "../input/press-on-lift";

interface TapAudio {
  unlock(): void;
  cue(id: "ui"): void;
}

/**
 * Its button, when the player pressed one that sounds as a tap. Battle's
 * touch buttons, the Plaza's KICK and its reel in a fight (`data-own-sound`)
 * sound as what they do, and a click the game makes itself
 * (`button.click()`) is nobody's tap; one made for a lifted finger is.
 */
export function tapped(event: Event) {
  if (!event.isTrusted && !isLiftClick(event)) return null;
  const button = (event.target as Element | null)?.closest?.("button");
  return button && !button.closest(".touch-buttons, [data-own-sound]")
    ? button
    : null;
}
export function wireTapSound(page: Document, audio: TapAudio) {
  page.addEventListener("pointerdown", (event) => {
    if ((event.target as Element).closest("button")) audio.unlock();
  });
  // On the way down: a button whose handler stops the click still sounds.
  page.addEventListener("click", (e) => tapped(e) && audio.cue("ui"), true);
}
