/**
 * The dash button at the pitch: with the ball at your feet it is KICK
 * (plaza-ball-view.ts canKick), and Dash again once it is away. One button
 * in one place, so a thumb never looks for a second one.
 */
import { t } from "../i18n";
import { setHudText } from "../hud-dom";

/** A ball in its own ink, over the word: KICK is told by shape as well. */
export const KICK_BALL = `<svg class="pz-kick-ball" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="M12 8.1l3.7 2.7-1.4 4.4H9.7l-1.4-4.4z"/><path d="M12 8.1V3.2M15.7 10.8l4.8-1.5M14.3 15.2l2.9 4.1M9.7 15.2l-2.9 4.1M8.3 10.8L3.5 9.3"/></svg>`;

export function kickButton(button: HTMLElement) {
  const word = button.querySelector<HTMLElement>(".word")!;
  let kick = false;
  return {
    /** Called every frame: writes only when the button changes. */
    set(on: boolean) {
      if (on === kick) return;
      kick = on;
      button.classList.toggle("kick", on);
      setHudText(word, t(on ? "plaza.kick" : "plaza.dash"));
    },
  };
}
