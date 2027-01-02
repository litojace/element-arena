/**
 * A stage's opening on screen (openings.ts): one line at a time along the
 * foot of the court, its speaker's face and name with it. Its button, Next
 * (or Space, Enter, the right arrow), moves on, never a tap on the words or
 * the court, and a quick double tap is one press; the player's reply, if it
 * has one, ends it. The briefing under it is hidden meanwhile, and the
 * court shows (themes/poster/story-opening.css).
 */
import { CHARACTERS } from "@arena/shared";
import { fighterPortrait } from "../../fighter-art";
import { t } from "../../i18n";
import { avatar, button } from "../../ui/components";
import { pressGuard } from "../press-guard";
import type { OpeningScript } from "./openings";

/** While it is up, and until the room's clock starts, the briefing is hidden. */
const HIDES_BRIEFING = "story-opening-on";

let close: ((said: boolean) => void) | undefined;

/** Whether an opening is on screen. */
export const openingShown = () => !!close;

/** Say an opening: true once its last line or reply is tapped, false when it was closed. */
export function sayOpening(opening: OpeningScript): Promise<boolean> {
  close?.(false);
  const { lines, reply } = opening;
  const strip = document.createElement("section");
  strip.className = "story-opening";
  strip.setAttribute("role", "dialog");
  strip.setAttribute("aria-modal", "true");
  strip.setAttribute("aria-label", t("story.comic.label"));
  const counts = pressGuard();
  let at = 0;

  const draw = () => {
    const { who, line } = lines[at];
    const { name, element } = CHARACTERS[who];
    const answers = at === lines.length - 1 && reply;
    strip.style.setProperty("--el", `var(--el-${element.toLowerCase()})`);
    strip.innerHTML =
      `<div class="so-strip">${avatar(fighterPortrait(who), { element })}` +
      `<div class="so-said" role="status"><b class="so-who">${name}</b><p class="so-line">${t(line)}</p></div>` +
      button(answers ? t(reply) : t("story.comic.next"), {
        kind: answers ? "default" : "primary",
        attrs: { "data-opening": answers ? "reply" : "next" },
      }) +
      `</div>`;
    strip.querySelector("button")!.focus({ preventScroll: true });
  };

  return new Promise((resolve) => {
    const onward = () => {
      if (!counts()) return;
      if (++at < lines.length) return draw();
      close?.(true);
    };
    const onKey = (event: KeyboardEvent) => {
      if (![" ", "Enter", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) onward();
    };
    close = (said) => {
      close = undefined;
      document.removeEventListener("keydown", onKey, true);
      strip.remove();
      if (!said) document.body.classList.remove(HIDES_BRIEFING);
      resolve(said);
    };
    strip.addEventListener("click", (event) => {
      if ((event.target as Element).closest("[data-opening]")) onward();
    });
    document.addEventListener("keydown", onKey, true);
    document.body.classList.add(HIDES_BRIEFING);
    document.body.append(strip);
    draw();
  });
}

/** The briefing is over, or needed again: close what is left of an opening. */
export function endOpening() {
  if (close) close(false);
  else document.body.classList.remove(HIDES_BRIEFING);
}
