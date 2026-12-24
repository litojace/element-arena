import { t } from "../i18n";
import { button } from "./components";

/**
 * "Try again" on a screen that couldn't load, beside the line that names it.
 * `attr` is the attribute the screen's click handler reads.
 */
export const retryButton = (attr: string) =>
  button(t("progress.pets.retry"), {
    icon: "again",
    size: "s",
    attrs: { [attr]: true },
  });
