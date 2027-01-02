import { t } from "../i18n";

/**
 * The arena's load bar on the Reveal and practice's cover. While the arena
 * loads, its number and width are filled in place (fillLoadBar), not drawn
 * into the markup: the overlay is rebuilt only when its markup changes, and
 * rebuilt a few times a second as the load moves on it cut short a scroll
 * under the player's finger (the court now takes a few frames to paint,
 * court-paint/).
 */
export function loadBarMarkup(loading: boolean, status = "") {
  const width = loading ? 0 : 100;
  return `<div class="rv-load${loading ? " is-loading" : ""}"><span>${status}</span><i role="progressbar" aria-label="${t("match.loading.aria")}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${width}"><b style="width:${width.toFixed(1)}%"></b></i></div>`;
}

/** What a loading bar says, each with its percent. */
type BarLine = "match.loading" | "match.brief.kept" | "match.brief.keptOthers";

/** The loading bars' line and width under `root`, set where they changed. */
export function fillLoadBar(
  root: HTMLElement,
  progress: number,
  line: BarLine = "match.loading",
) {
  const percent = Math.round(progress * 100);
  const text = t(line, { percent });
  const width = `${(progress * 100).toFixed(1)}%`;
  root.querySelectorAll<HTMLElement>(".rv-load.is-loading").forEach((bar) => {
    const label = bar.querySelector<HTMLElement>(":scope > span");
    if (label && label.textContent !== text) label.textContent = text;
    const meter = bar.querySelector<HTMLElement>(":scope > i");
    if (meter && meter.getAttribute("aria-valuenow") !== String(percent))
      meter.setAttribute("aria-valuenow", String(percent));
    const fill = meter?.querySelector<HTMLElement>(":scope > b");
    if (fill && fill.style.width !== width) fill.style.width = width;
  });
}
