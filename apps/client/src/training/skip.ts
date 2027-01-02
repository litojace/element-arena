/**
 * Skipping the training: the button that is always in reach, and the
 * question it asks, whose main button goes back to the training. Time is
 * held while the question is open.
 */
import { TRAINING_REWARD } from "../../../../packages/shared/src/training";
import { state } from "../app/app-state";
import { firstPad } from "../gamepad";
import { t } from "../i18n";
import { price } from "../ui/components";
import { askConfirm } from "../ui/hub-panel";
import { holding, setHold } from "./clock";
import { PAD, watchPad } from "./pad-press";

/** The controller's button for Skip: View (Back, Select), free in a fight. */
export const PAD_SKIP = { index: 8, label: "VIEW" };
let padSkipDown = false;
/** Looked at with every snapshot: has that button just been pressed? */
export function padAsksToSkip(): boolean {
  const down = !!firstPad()?.buttons[PAD_SKIP.index]?.pressed,
    fresh = down && !padSkipDown;
  padSkipDown = down;
  return fresh && !holding("loading") && !holding("ask");
}

/** Ask; true: the player knows it all and goes on without it. */
export async function askToSkip(): Promise<boolean> {
  if (holding("ask")) return false;
  setHold("ask", true);
  const padOff = padAnswers();
  const skip = await askConfirm({
    kicker: t("training.ask.kicker"),
    title: t("training.ask.title"),
    lines: state?.training?.replay
      ? []
      : [[t("training.ask.coins"), price(TRAINING_REWARD)]],
    sub: t("training.ask.text"),
    cancel: t("training.ask.stay"),
    cancelIcon: "battle",
    confirm: t("training.ask.skip"),
    confirmIcon: "leave",
    danger: true,
    stay: true,
  });
  padOff();
  setHold("ask", false);
  return skip;
}

/** A controller in the question: left and right choose, A answers, B stays. */
const padAnswers = () =>
  watchPad((button) => {
    const modal = document.querySelector("[data-ui-confirm]");
    if (!modal) return;
    const both = Array.from(
        modal.querySelectorAll<HTMLElement>(".ui-actions button"),
      ),
      chosen = document.activeElement as HTMLElement | null;
    if (button === PAD.A) chosen?.click();
    else if (button === PAD.B)
      modal.querySelector<HTMLElement>("[data-ui-cancel]")?.click();
    else both.find((b) => b !== chosen)?.focus();
  });
