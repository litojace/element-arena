import { isFfa, isTeams, teamOf, teamTakesRound } from "../room/teams";
import { myId, state } from "../app/app-state";
import {
  CHARACTERS,
  CROWN,
  RUSH,
  type Fighter,
} from "../../../../packages/shared/src/index";
import { t } from "../i18n";
import { setHudHidden } from "../hud-dom";
import {
  LIVE_COUNTDOWN,
  LIVE_SECONDS,
  fillLiveCountdown,
  fillLiveSeconds,
  setOverlayMarkup,
} from "../overlay";
import { isRaider } from "../../../../packages/shared/src/raid";
import { raidBossTitle } from "../raid-words";
import { iconLabel } from "../menu-icons";
import { fighterArt, scopeIds } from "../fighter-art";
import { skinOf } from "../app/identity";
import { arenaName, arenaTip } from "../court-names";
import { recapMarkup, standingsMarkup } from "../match-recap";
import { stopWatching } from "../party/party";
import { HUD } from "./hud-words";
import type { MatchSideDeps as Deps } from "../main";

/*
 * Watching a match (docs/code-health-plan.md, step D4): the sides' names,
 * the Rush and Crown race lines, and the overlay a watcher sees. Moved out
 * of main.ts as it was; what it uses of main.ts is handed over once
 * (bindWatchOverlay).
 */

// main.ts's part, bound once by bindWatchOverlay.
let $!: Deps["$"],
  escape!: Deps["escape"],
  partyRulesNote!: Deps["partyRulesNote"],
  touch!: Deps["touch"];
export function bindWatchOverlay(deps: Deps) {
  ({ $, escape, partyRulesNote, touch } = deps);
}

/** Lobby panel: a duel list, or Blue/Red columns for 2v2. */
/** A side's name for a watcher: Blue/Red in 2v2, else its fighter's name. */
function sideName(team: number) {
  if (isTeams()) return team === 1 ? HUD.red : team === 0 ? HUD.blue : "";
  return (
    state?.players.find((p) => teamOf(p) === team)?.name ?? ""
  ).toUpperCase();
}
/** Watching: the leading side and the runner-up, for no one in particular. */
function watchRace(label: string, totals: number[], target: number) {
  const sides = totals
    .map((n, team) => ({ n: Math.floor(n), team }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 2);
  return `${label} · ${sides.map((x) => `${sideName(x.team)} ${x.n}`).join(" · ")} / ${target}`;
}
/** Orb Rush HUD line: gems you carry, your side's bank and the best rival's. */
export function rushLabel(me: Fighter) {
  if (!myId) return watchRace(HUD.rush, state?.banked ?? [], RUSH.target);
  const banked = state?.banked ?? [];
  const mine = banked[teamOf(me)] ?? 0;
  const rival = Math.max(0, ...banked.filter((_, t) => t !== teamOf(me)));
  return t("match.hud.rushLine", {
    gems: me.gems ?? 0,
    mine,
    rival,
    target: RUSH.target,
  });
}
/** Crown Hill HUD line: your hold time against the best rival's. */
export function crownLabel(me: Fighter) {
  if (!myId)
    return watchRace(
      HUD.crown,
      state?.crown ?? [],
      state?.arcade?.hill?.target ?? CROWN.holdSeconds,
    );
  const crown = state?.crown ?? [];
  const mine = crown[teamOf(me)] ?? 0;
  const rival = Math.max(0, ...crown.filter((_, t) => t !== teamOf(me)));
  return t("match.hud.crownLine", {
    mine: Math.floor(mine),
    rival: Math.floor(rival),
    target: state?.arcade?.hill?.target ?? CROWN.holdSeconds,
  });
}
/** What a watcher sees over the arena: no buttons but "Stop watching". */
export function renderWatchOverlay(overlay: HTMLElement) {
  const banner = $("spectate");
  setHudHidden(banner, state!.phase !== "playing");
  // Phones have no Esc: the gear (top right) holds "Stop watching".
  const text = t(
    touch.enabled ? "match.watch.bannerTouch" : "match.watch.bannerKeys",
    {
      code: state!.code,
    },
  );
  if (banner.textContent !== text) banner.textContent = text;
  if (state!.phase === "playing") {
    setOverlayMarkup(overlay, "");
    overlay.style.pointerEvents = "none";
    return;
  }
  overlay.style.pointerEvents = "auto";
  const name = (id: string | null) =>
    escape(state!.players.find((p) => p.id === id)?.name ?? "");
  let heading = "",
    details = "",
    actions = "";
  const raid = state!.raid;
  if (raid) {
    // A raid: the raiders against the boss, its own words between fights.
    const raiders = state!.players.filter((p) => isRaider(p) && !p.out);
    if (state!.phase === "briefing") {
      heading = t("match.watch.raidReady");
      details = `<p>${t("match.watch.raidVs", { names: raiders.map((p) => `<b>${escape(p.name)}</b>`).join(" · "), boss: escape(raidBossTitle(raid)) })}</p>`;
    } else if (state!.phase === "intermission") {
      heading = t("match.watch.raidRites");
      details = `<p class="rite-timer">${t("match.watch.nextPhase", { seconds: LIVE_SECONDS })}</p>`;
    } else if (state!.phase === "finished") {
      heading =
        raid.result === "victory"
          ? t("match.watch.raidWon", { boss: escape(raidBossTitle(raid)) })
          : t("match.watch.raidLost", { boss: escape(raidBossTitle(raid)) });
      details = `<p>${raiders.map((p) => `<b>${escape(p.name)}</b>`).join(" · ")} · ${Math.floor(raid.elapsed / 60)}:${String(Math.floor(raid.elapsed % 60)).padStart(2, "0")} · ${t("match.watch.revives", { n: raid.revives })}</p>`;
      actions = `<div class="result-actions"><button class="secondary btn-secondary leave-button" id="watch-stop">${iconLabel("stop-watching", t("settings.stopWatching"))}</button></div>`;
    }
  } else if (state!.phase === "briefing") {
    heading = t("match.watch.playersReady");
    details = `<div class="briefing-versus${isFfa() ? " ffa" : ""}">${state!.players
      .map(
        (p, i) =>
          `<div class="vs-fighter" style="--element:#${CHARACTERS[p.character].color.toString(16).padStart(6, "0")}">${scopeIds(fighterArt(p.character, undefined, skinOf(p, p.character)), `watchvs${i}`)}<b>${escape(p.name)}</b><span>${CHARACTERS[p.character].name}</span></div>`,
      )
      .join(
        '<span class="vs-mark">VS</span>',
      )}</div><p class="arena-brief"><b>${t("match.brief.arena", { name: escape(arenaName(state!.arena)) })}</b>${escape(arenaTip(state!.arena))}</p>${partyRulesNote()}`;
  }
  if (state!.phase === "countdown") {
    heading = LIVE_COUNTDOWN;
    details = t("match.watch.go");
  }
  if (state!.phase === "intermission" && !raid) {
    heading = isTeams()
      ? state!.roundWinnerTeam === null || state!.roundWinnerTeam === undefined
        ? t("match.round.drawn")
        : teamTakesRound(state!.roundWinnerTeam)
      : state!.roundWinner
        ? t("match.round.won", { name: name(state!.roundWinner) })
        : t("match.round.drawn");
    details = `<p class="rite-timer">${t("match.nextRound", { seconds: LIVE_SECONDS })}</p>`;
  }
  if (state!.phase === "paused") {
    heading = t("match.paused.player");
    details = t("match.paused.waiting", { seconds: LIVE_SECONDS });
  }
  if (state!.phase === "finished" && !raid) {
    heading = isTeams()
      ? (state!.winnerTeam ?? 0) === 1
        ? t("match.win.red")
        : t("match.win.blue")
      : t("match.win.player", { name: name(state!.winner) });
    details =
      (isFfa() ? standingsMarkup(state!, "") : "") + recapMarkup(state!, "");
    actions = `<div class="result-actions"><button class="secondary btn-secondary leave-button" id="watch-stop">${iconLabel("stop-watching", t("settings.stopWatching"))}</button></div>`;
  }
  setOverlayMarkup(
    overlay,
    `<div class="overlay-card${actions ? " action-overlay" : state!.phase === "countdown" ? " countdown-card" : ""}"><span class="eyebrow">${t("match.watch.eyebrow", { code: escape(state!.code) })}</span><h2>${heading}</h2><div${actions ? ` class="panel-scroll" tabindex="0" role="region" aria-label="${t("match.results.aria")}"` : ""}>${details}</div>${actions ? `<div class="panel-actions">${actions}</div>` : ""}</div>`,
    actions
      ? `${state!.code}:${state!.matchId ?? ""}:${state!.phase}`
      : undefined,
  );
  fillLiveSeconds(
    overlay,
    state!.phase === "paused" ? state!.pauseRemaining : state!.remaining,
  );
  if (state!.phase === "countdown")
    fillLiveCountdown(overlay, state!.remaining);
  const stop = document.getElementById("watch-stop");
  if (stop) stop.onclick = () => void stopWatching();
}
