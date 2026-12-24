import { rememberAutoLow } from "../graphics-quality";
import { t } from "../i18n";

/** The Plaza ran at `fps`: Auto keeps it on Low from now on, and the game
 *  says so in one line, at once (a fight's: battle/lowered-notice.ts). */
export function lowerPlaza(fps: number, say: (message: string) => void) {
  rememberAutoLow(`Plaza ran at ${Math.round(fps)} fps`);
  say(t("settings.graphics.lowered.plaza"));
}
