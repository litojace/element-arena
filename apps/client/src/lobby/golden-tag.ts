/**
 * Golden Hour's tag on the Lobby (packages/shared/src/golden-hour.ts), from a
 * few hours before it starts to its end: its name, and under it what it pays
 * and the time left. It hangs beside the coins it doubles, in the top bar's
 * free gap (scene-switch-place.ts), so it takes no room from the cards, PLAY
 * or a party (owner, 31 Dec 2026). A tap tells the rest (golden-info.ts). To
 * be noticed, a bar of light crosses it now and then, as it does PLAY, and
 * leaves a spark at its corner (glint.ts: none with Reduce motion or on Low).
 * Styles: themes/poster/golden-tag.css.
 */
import { GOLDEN_HOUR } from "../../../../packages/shared/src/golden-hour";
import { wakeGlint, watchGlint } from "../glint";
import { t } from "../i18n";
import { HUB_BAR_EVENT } from "../scene-switch-place";
import { esc } from "../ui/components";
import { setInner } from "../ui/patch";
import { sparkStar } from "../ui/spark-star";
import { goldenClock, goldenNow } from "./golden-clock";

/** What the tag says at this moment (ms); nothing far from Golden Hour. */
export function goldenWords(now: number) {
  const golden = goldenNow(now);
  if (!golden) return;
  const time = goldenClock(golden.left);
  return {
    on: golden.on,
    line: golden.on
      ? t("hub.golden.now", { times: GOLDEN_HOUR.coins, time })
      : t("hub.golden.in", { time }),
  };
}

export const goldenTagMarkup = () =>
  `<button type="button" class="lobby-golden" id="lobby-golden" data-lobby-action="golden" hidden><span class="lobby-golden-words"></span>${sparkStar("lobby-golden-spark")}</button>`;

/**
 * Keeps the tag up to date, a few times a minute. `covered`: a screen is over
 * the Lobby. Returns its end.
 */
export function mountGoldenTag(tag: HTMLElement, covered: () => boolean) {
  const label = tag.querySelector<HTMLElement>(".lobby-golden-words")!;
  const unwatch = watchGlint(tag, () => !tag.hidden && !covered());
  const show = () => {
    const words = goldenWords(Date.now());
    const was = tag.hidden;
    tag.hidden = !words;
    if (words) {
      tag.classList.toggle("is-on", words.on);
      setInner(
        label,
        `<b>${esc(t("hub.golden.name"))}</b> <span>${esc(words.line)}</span>`,
      );
    }
    if (was === tag.hidden) return;
    // The LOBBY and PLAZA tabs keep clear of it.
    document.dispatchEvent(new Event(HUB_BAR_EVENT));
    wakeGlint();
  };
  show();
  const timer = setInterval(show, 15_000);
  return () => {
    clearInterval(timer);
    unwatch();
    document.dispatchEvent(new Event(HUB_BAR_EVENT));
  };
}
