/**
 * Golden Hour's tag on the Lobby (packages/shared/src/golden-hour.ts), from a
 * few hours before it starts to its end: its name, and under it what it pays
 * and the time left. It hangs beside the coins it doubles, in the top bar's
 * free gap (scene-switch-place.ts), so it takes no room from the cards, PLAY
 * or a party (owner, 31 Dec 2026). Styles: themes/poster/golden-tag.css.
 */
import {
  GOLDEN_HOUR,
  goldenHour,
} from "../../../../packages/shared/src/golden-hour";
import { t } from "../i18n";
import { HUB_BAR_EVENT } from "../scene-switch-place";
import { esc } from "../ui/components";
import { setInner } from "../ui/patch";

/** Time left as h:mm (whole minutes, rounded up). */
export function goldenClock(ms: number) {
  const minutes = Math.max(1, Math.ceil(ms / 60_000));
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

/** What the tag says at this moment (ms); nothing far from Golden Hour. */
export function goldenWords(now: number) {
  const { on, endsAt, nextAt } = goldenHour(now);
  const left = (on ? endsAt! : nextAt!) - now;
  if (!on && left > GOLDEN_HOUR.soonHours * 3_600_000) return;
  const time = goldenClock(left);
  return {
    on,
    line: on
      ? t("hub.golden.now", { times: GOLDEN_HOUR.coins, time })
      : t("hub.golden.in", { time }),
  };
}

/** Keeps the tag up to date, a few times a minute. Returns its end. */
export function mountGoldenTag(tag: HTMLElement) {
  const show = () => {
    const words = goldenWords(Date.now());
    const was = tag.hidden;
    tag.hidden = !words;
    if (words) {
      tag.classList.toggle("is-on", words.on);
      setInner(
        tag,
        `<b>${esc(t("hub.golden.name"))}</b> <span>${esc(words.line)}</span>`,
      );
    }
    // The LOBBY and PLAZA tabs keep clear of it.
    if (was !== tag.hidden) document.dispatchEvent(new Event(HUB_BAR_EVENT));
  };
  show();
  const timer = setInterval(show, 15_000);
  return () => {
    clearInterval(timer);
    document.dispatchEvent(new Event(HUB_BAR_EVENT));
  };
}
