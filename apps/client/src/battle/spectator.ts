import { myId, state } from "../app/app-state";
import { setHudHidden } from "../hud-dom";
import { t } from "../i18n";
import type { MatchSideDeps as Deps } from "../main";

/*
 * The PvP spectator bar (docs/code-health-plan.md, step D4): whose view
 * you follow while you're knocked out. Moved out of main.ts as it was;
 * what it uses of main.ts is handed over once (bindSpectator).
 */

// main.ts's part, bound once by bindSpectator.
let $!: Deps["$"], escape!: Deps["escape"], pvpSpectator!: Deps["pvpSpectator"];
export function bindSpectator(deps: Deps) {
  ({ $, escape, pvpSpectator } = deps);
}

/** The spectator bar's arrows: drawn, not the ‹ › glyphs, which some
 * phones' fonts drew tiny and off centre in the big buttons. */
const spectateArrow = (back: boolean) =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${back ? "M15 5 8 12l7 7" : "M9 5l7 7-7 7"}"/></svg>`;
/** What the bar last showed: rebuilt only when it changes, so a tap is
 * never lost to a button replaced under the finger. */
let spectateShown = "";
export function renderPvpSpectator() {
  const banner = $("spectate");
  const target = state && pvpSpectator.target(state, myId);
  banner.classList.toggle("pvp-spectator", !!target);
  setHudHidden(banner, !target);
  if (!state || !target) {
    spectateShown = "";
    return;
  }
  const candidates = pvpSpectator.candidates(state, myId);
  const alive = state.players.filter((p) => p.hp > 0 && !p.out).length;
  const off = candidates.length < 2 ? " disabled" : "";
  const markup = `<button type="button" data-spectate-step="-1" aria-label="${t("match.spectate.previous")}"${off}>${spectateArrow(true)}</button><span class="spectator-copy"><small>${t("match.spectate.out", { n: alive })}</small><b>${t("match.spectate.watching", { name: escape(target.name) })}</b></span><button type="button" data-spectate-step="1" aria-label="${t("match.spectate.next")}"${off}>${spectateArrow(false)}</button>`;
  if (spectateShown === markup && banner.querySelector(".spectator-copy"))
    return;
  spectateShown = markup;
  banner.innerHTML = markup;
  banner
    .querySelectorAll<HTMLButtonElement>("[data-spectate-step]")
    .forEach((button) => {
      button.onclick = () => {
        if (!state) return;
        pvpSpectator.cycle(state, myId, Number(button.dataset.spectateStep));
        renderPvpSpectator();
      };
    });
}
