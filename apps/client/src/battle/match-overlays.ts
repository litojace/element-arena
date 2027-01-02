import { SKILL_ACTIONS } from "../controls";
import { riteChoiceScreen, ritesHeld } from "./pvp-rites";
import {
  arenaInfo,
  CHARACTERS,
  type Fighter,
  layoutOf,
  roundsNeeded,
  TEAMUP,
} from "../../../../packages/shared/src/index";
import { storyStage } from "../../../../packages/shared/src/story/catalog";
import { myId, state, watching } from "../app/app-state";
import { arcadeName, arcadeTip } from "../cosmetic-names";
import { arenaName, arenaTip } from "../court-names";
import {
  backdropReady,
  fighterArt,
  scopeIds,
  svgBackdrop,
} from "../fighter-art";
import { setHudHidden, setHudText } from "../hud-dom";
import { t } from "../i18n";
import { menuIcon } from "../menu-icons";
import { fullscreenLandscape } from "../orientation";
import {
  fillLiveCountdown,
  fillLiveNumber,
  fillLiveSeconds,
  LIVE_COUNTDOWN,
  LIVE_SECONDS,
  setOverlayMarks,
  setOverlayMarkup,
} from "../overlay";
import { fighterRole } from "../skill-words";
import { elementName } from "../ui/components";
import { renderStoryEnd } from "./story-match-end";
import { renderTrainingEnd } from "./training-match-end";
import { stageRuleLines } from "../story/story-rules";
import { briefingKicker } from "../story/stage-label";
import { stageStars } from "../story/stage-stars";
import { stageWhy } from "../story/stage-why";
import { fighterName } from "./fighter-name";
import { arenaLoading, arenaProgress } from "./battle-renderer";
import { knockoutPaused } from "./knockout-pause";
import { bindMatchEnd, renderMatchEnd } from "./match-end";
import { fillLoadBar, loadBarMarkup } from "./load-bar";
import { othersNotReady, readyState } from "./kept-ready";
import { pressReady, tellKeptReady } from "./press-ready";
import { markReadyButton } from "../briefing-ready";
import type { BattleHudDeps as Deps } from "../main";
import { badgedName } from "../art/rank-badge";

/*
 * The match's overlays (docs/code-health-plan.md, step C5): what covers the
 * arena between and around the fight, drawn from each snapshot. The Reveal
 * and briefing, the countdown, the break between rounds, the pause, the
 * results (match-end.ts), and solo test mode's cover while the arena loads. Moved
 * out of renderBattle (battle-hud.ts) as it was, as its last statements, so
 * renderBattle calls it last. What it uses of main.ts comes through
 * battle-hud's binding (bindBattleHud hands it on to bindMatchOverlays),
 * under the names it always used.
 */

// main.ts's part, bound once through bindBattleHud, and renderBattle
// itself (battle-hud.ts hands it over, so the two files never import
// each other): the Reveal draws itself again once its pictures decode.
let renderBattle!: () => void;
let $!: Deps["$"],
  escape!: Deps["escape"],
  touch!: Deps["touch"],
  revealArtWaiting!: Deps["revealArtWaiting"],
  teamOf!: Deps["teamOf"],
  teamTakesRound!: Deps["teamTakesRound"],
  isTeams!: Deps["isTeams"],
  isFfa!: Deps["isFfa"],
  keyText!: Deps["keyText"],
  briefKeys!: Deps["briefKeys"],
  vsReveal!: Deps["vsReveal"],
  syncRevealFlip!: Deps["syncRevealFlip"],
  scheduleRevealEnd!: Deps["scheduleRevealEnd"],
  skinOf!: Deps["skinOf"],
  renderWatchOverlay!: Deps["renderWatchOverlay"],
  teamUpNote!: Deps["teamUpNote"],
  partyRulesNote!: Deps["partyRulesNote"],
  renderPvpSpectator!: Deps["renderPvpSpectator"],
  accountsUI!: Deps["accountsUI"];
export function bindMatchOverlays(deps: Deps, redraw: () => void) {
  renderBattle = redraw;
  bindMatchEnd(deps);
  ({
    $,
    escape,
    touch,
    revealArtWaiting,
    teamOf,
    teamTakesRound,
    isTeams,
    isFfa,
    keyText,
    briefKeys,
    vsReveal,
    syncRevealFlip,
    scheduleRevealEnd,
    skinOf,
    renderWatchOverlay,
    teamUpNote,
    partyRulesNote,
    renderPvpSpectator,
    accountsUI,
  } = deps);
}

/** Who took the round that just ended, as markup. */
function roundResult(me: Fighter) {
  const { roundWinner, roundWinnerTeam, players } = state!;
  if (isTeams())
    return roundWinnerTeam === null || roundWinnerTeam === undefined
      ? t("match.round.drawn")
      : roundWinnerTeam === teamOf(me)
        ? t("match.round.yourTeam")
        : teamTakesRound(roundWinnerTeam);
  const winner = players.find((p) => p.id === roundWinner);
  return winner
    ? t("match.round.won", { name: escape(winner.name) })
    : t("match.round.drawn");
}

/** The overlay for this snapshot: renderBattle's last step (battle-hud.ts). */
export function renderMatchOverlay(me: Fighter, key: string, seconds: number) {
  // renderBattle has returned already when there is no match; this
  // says so again for the type checker, here in a function of its own.
  if (!state) return;
  const overlay = $("arena-overlay");
  // The Reveal and the countdown take the whole screen (style.css). Marked on
  // the overlay itself, in the same step as its markup: a rule asking the
  // overlay whether it holds the Reveal (:has) could take effect a frame
  // late in Safari, showing the arena before the Reveal (owner's iPhone).
  // The countdown is the same for players and watchers, in every mode a
  // watcher reaches here (PvP, raids, the Spire): renderWatchOverlay draws
  // the same .countdown-card, so the full-screen rules apply to both. The
  // Reveal is the players' briefing; watchers have their own.
  const player = !!myId || !watching;
  // A knockout ended play: the court stays in view first (knockout-pause.ts).
  if (knockoutPaused()) {
    setHudHidden($("spectate"), true);
    setOverlayMarks(overlay, {});
    setOverlayMarkup(overlay, "");
    overlay.style.pointerEvents = "none";
    return;
  }
  // Solo test mode and the training match start straight away, with no
  // briefing to load behind: their own cover until this device has the arena, so the court and the
  // fighters never pop in (arenaLoading gives up after its cap).
  const practiceLoading =
    !!myId &&
    (!!state.practice || !!state.training) &&
    state.phase === "playing" &&
    arenaLoading(state);
  const finished = state.phase === "finished" && !state.practice;
  const roundBreak =
    player && state.phase === "intermission" && !state.practice;
  const riteChoice = roundBreak && !!me.riteOffer?.length;
  // Every mark at once (overlay.ts): what a raid left on the overlay goes.
  setOverlayMarks(overlay, {
    "is-reveal": player && state.phase === "briefing" && !state.practice,
    "is-countdown": state.phase === "countdown",
    // The break between rounds and the results take the whole screen too,
    // as the Reveal and the countdown do (match-sheet.css): the match opens
    // and ends in the same style (owner, 22 Nov 2026).
    "is-break": roundBreak && !riteChoice,
    // Picking a rite: the raid's whole-screen choice (pvp-rites.ts).
    "is-rites": riteChoice,
    "is-results": finished,
    "is-practice-loading": practiceLoading,
  });
  if (!myId && watching) {
    renderWatchOverlay(overlay);
    return;
  }
  if (practiceLoading) {
    setOverlayMarkup(
      overlay,
      `<div class="practice-loading" role="status"><span class="eyebrow">${t(state.training ? "training.loading" : "hub.drawer.practice")}</span>${loadBarMarkup(true)}</div>`,
      "practice-loading",
      "practice-loading",
    );
    fillLoadBar(overlay, arenaProgress(state));
    overlay.style.pointerEvents = "auto";
  } else if (state.phase === "playing") {
    // Its own element: a non-empty overlay dims the whole screen on phones.
    setOverlayMarkup(overlay, "");
    renderPvpSpectator();
    overlay.style.pointerEvents = "none";
  } else if (state.phase === "finished" && state.story && player) {
    // A story stage's own end.
    setHudHidden($("spectate"), true);
    renderStoryEnd(overlay, state, myId, accountsUI().economy?.journey);
  } else if (state.phase === "finished" && state.training && player) {
    setHudHidden($("spectate"), true);
    renderTrainingEnd(overlay, state, myId);
  } else if (state.phase === "finished") {
    setHudHidden($("spectate"), true);
    renderMatchEnd(overlay, state, me);
  } else if (riteChoice) {
    setHudHidden($("spectate"), true);
    overlay.style.pointerEvents = "auto";
    // The same panel between snapshots: a pressed card stays pressed.
    const panel = `${state.code}:${state.matchId ?? ""}:rites:${state.round}`;
    setOverlayMarkup(
      overlay,
      riteChoiceScreen(
        me,
        roundResult(me),
        touch.enabled ? [] : SKILL_ACTIONS.map(keyText),
      ),
      panel,
      panel,
    );
    fillLiveNumber(overlay, state.remaining);
    overlay
      .querySelector(".raid-choice-timer")
      ?.classList.toggle("is-urgent", state.remaining <= 5);
  } else {
    setHudHidden($("spectate"), true);
    overlay.style.pointerEvents = "auto";
    let heading = "",
      details = "",
      actions = "",
      // A kicker only where it says something (the mode, the round): the
      // game's own name over the countdown said nothing (owner, 20 Dec 2026).
      eyebrow = "",
      reveal = false,
      // The ready button only keeps a tap for now (kept-ready.ts).
      readyHeld = false;
    if (state.phase === "briefing") {
      // The Reveal (docs/hidden-picks.md, "The Reveal"): the picks were
      // hidden in the room, so each player's card starts face down (a "?"
      // and their name) and turns over to their fighter, yours first, once
      // this device has the arena. 1v1 and 2v2 face off across a VS; a
      // free-for-all is one row, everyone for themselves.
      heading = t("match.reveal");
      reveal = true;
      const confirmed = state.instructionsReady.includes(myId);
      const loading = arenaLoading(state);
      // Each fighter dressed as their Wardrobe shows, in their skin; no
      // element aura, as in the roster and the Lobby.
      // As one picture each, drawn and decoded before the cards turn: the
      // inline art (thousands of elements) was first painted at the very
      // moment its card turned over, and the face showed empty for a frame.
      const arts = new Map<string, string>();
      let decoding = false;
      for (const p of state.players) {
        const skin = skinOf(p, p.character);
        const art = () => fighterArt(p.character, undefined, skin);
        const key = `reveal ${p.character} ${JSON.stringify(skin ?? null)}`;
        arts.set(
          p.id,
          svgBackdrop(key, art, p.character, () =>
            scopeIds(art(), `vs${state!.players.indexOf(p)}`),
          ),
        );
        // Still decoding: draw the Reveal again once it is (once per picture).
        const ready = backdropReady(
          key,
          revealArtWaiting.has(key)
            ? undefined
            : () => {
                revealArtWaiting.delete(key);
                if (state?.phase === "briefing" && !state.raid) renderBattle();
              },
        );
        if (!ready) {
          revealArtWaiting.add(key);
          decoding = true;
        }
      }
      const flips = vsReveal(state, loading || decoding);
      let order = 0;
      const card = (p: Fighter) => {
        const delay = flips?.(order++);
        const flip = delay !== undefined;
        const waiting = delay === "wait";
        const c = CHARACTERS[p.character];
        const you = p.id === myId;
        return `<div class="rv-card${you ? " me" : ""}${flip ? " vs-flip" : ""}${waiting ? " is-waiting" : ""}" style="--element:#${c.color.toString(16).padStart(6, "0")}${flip && !waiting ? `;--flip-delay:${delay}ms` : ""}"><div class="rv-face"><div class="rv-art">${arts.get(p.id)}</div><b class="rv-name">${escape(c.name)}</b><span class="rv-role">${escape(elementName(c.element))} · ${escape(fighterRole(c))}</span><small class="rv-player" title="${escape(fighterName(p))}"><span>${badgedName(p.rank, fighterName(p))}</span></small></div>${you ? `<i class="rv-you">${t("hub.seat.you")}</i>` : ""}${flip ? `<div class="vs-back" aria-hidden="true"><strong class="vs-q">?</strong><small>${escape(fighterName(p))}</small></div>` : ""}</div>`;
      };
      const mine = (p: Fighter) => teamOf(p) === teamOf(me);
      const youFirst = (list: Fighter[]) =>
        list.sort((a, b) => Number(b.id === myId) - Number(a.id === myId));
      const vs = '<span class="vs-mark" aria-hidden="true">VS</span>';
      const versus = isTeams()
        ? `<div class="briefing-versus teams"><div class="rv-side team-${teamOf(me)}">${youFirst(state.players.filter(mine)).map(card).join("")}</div>${vs}<div class="rv-side team-${1 - teamOf(me)}">${state.players
            .filter((p) => !mine(p))
            .map(card)
            .join("")}</div></div>`
        : isFfa()
          ? `<div class="briefing-versus ffa"><div class="rv-side">${youFirst([
              ...state.players,
            ])
              .map(card)
              .join("")}</div></div>`
          : `<div class="briefing-versus duel">${youFirst([...state.players])
              .map(
                (p) =>
                  `<div class="rv-side team-${p.id === myId ? 0 : 1}">${card(p)}</div>`,
              )
              .join(vs)}</div>`;
      // Short on purpose (owner, 5 Nov 2026): who, the goal, the arena if
      // it has something to dodge, the keys. The HUD and the fighters'
      // panels hold the rest.
      const arena = arenaInfo(state.arena),
        hazards = layoutOf(state).hazards;
      const event = state.arcade?.id;
      const rounds = roundsNeeded(state.mutators, state.introRounds);
      const goal = isTeams()
        ? t("match.goal.teams", {
            damage: Math.round((TEAMUP.damage - 1) * 100),
            n: rounds,
          })
        : isFfa()
          ? t("match.goal.ffa", { n: rounds })
          : rounds === 1
            ? t("match.goal.one")
            : t("match.goal.duel", { n: rounds });
      eyebrow = state.story
        ? escape(briefingKicker(state.story.stageId, state.story.encore))
        : t("match.eyebrow", {
            mode: isTeams()
              ? t("hub.mode.teams")
              : isFfa()
                ? t("match.mode.ffaPlayers", { n: state.players.length })
                : state.vsBot
                  ? t("match.mode.bot")
                  : t("hub.mode.duel"),
            place: escape(event ? arcadeName(event) : arenaName(arena.id)),
          });
      const line = (words: string) => `<p class="brief-arena">${words}</p>`;
      // A story stage says its own rules, as on its card, and has no rating.
      const stage = storyStage(state.story?.stageId ?? "")?.stage;
      const rules = stage
        ? stageRuleLines(stage).map((words) => line(escape(words)))
        : event
          ? [line(t("match.brief.arcade", { tip: escape(arcadeTip(event)) }))]
          : [];
      const place =
        rules.join("") +
        (!event && hazards.length ? line(escape(arenaTip(arena.id))) : "");
      details =
        versus +
        stageWhy(state.story?.stageId) +
        (stage ? stageStars(stage) : "") +
        `<p class="brief-goal">${menuIcon("leaderboard")}<span>${goal}</span></p>` +
        teamUpNote(me) +
        place +
        briefKeys() +
        `<p class="mobile-howto">${t("match.brief.touch")}</p>` +
        (stage ? "" : partyRulesNote());
      // Ready only once this device has the arena: the countdown starts when
      // everyone is ready, so a slow phone would otherwise miss the start.
      // …and only once every card has turned over (owner, 22 Nov 2026):
      // you see who you face before you can start. Lights up when the last
      // card lands (scheduleRevealEnd draws the Reveal again then).
      const flipping = !!flips && !loading;
      readyHeld = loading || flipping;
      if (flipping && !decoding) scheduleRevealEnd(state.players.length);
      const readyCount = state.instructionsReady.length;
      // While loading, the bar's number and width are filled in place.
      const status = loading
        ? ""
        : confirmed
          ? t("match.brief.waiting", {
              ready: readyCount,
              total: state.players.length,
            })
          : flipping
            ? t("match.brief.revealing")
            : t("match.brief.loaded");
      actions = `<div class="rv-foot">${loadBarMarkup(loading, status)}<button class="primary btn-primary" id="instructions-ready"></button></div>`;
    }
    if (state.phase === "countdown") {
      heading = LIVE_COUNTDOWN;
      details = t("match.countdown");
    }
    if (state.phase === "intermission") {
      heading = roundResult(me);
      details = ritesHeld(
        me,
        state.players,
        !!state.mutators?.includes("random"),
      );
      eyebrow = t("match.round.eyebrow", {
        n: state.round,
        arena: escape(arenaName(state.arena)),
      });
    }
    if (state.phase === "paused") {
      heading = isTeams()
        ? t("match.paused.player")
        : t("match.paused.opponent");
      details = t("match.paused.grace", { seconds: LIVE_SECONDS });
    }
    const sheet = state.phase === "intermission" ? " round-break" : "";
    const markup = `<div class="overlay-card${actions ? " action-overlay" : state.phase === "countdown" ? " countdown-card" : ""}${reveal ? ` match-reveal${state.story ? " is-story" : ""}` : ""}${sheet}">${eyebrow ? `<span class="eyebrow">${eyebrow}</span>` : ""}<h2>${heading}</h2><div${actions ? ` class="panel-scroll" tabindex="0" role="region" aria-label="${t("match.details.aria")}"` : ""}>${details}</div>${actions ? `<div class="panel-actions">${actions}</div>` : ""}</div>`;
    // Preserve the pressed button and native scrolling between snapshots.
    // The arena finishing loading starts the Reveal's scroll afresh, but it
    // is the same panel: it must not pop in again (it blinked out, the whole
    // screen, the moment "Arena and every fighter loaded" showed).
    const panelKey = actions
      ? `${state.code}:${state.matchId ?? ""}:${state.phase}`
      : undefined;
    const redrawn = setOverlayMarkup(
      overlay,
      markup,
      panelKey &&
        `${panelKey}${state.phase === "briefing" && arenaLoading(state) ? ":loading" : ""}`,
      panelKey,
    );
    if (redrawn && state.phase === "briefing") syncRevealFlip(overlay);
    if (state.phase === "briefing") {
      const ready = readyState(readyHeld);
      fillLoadBar(
        overlay,
        arenaProgress(state),
        ready !== "kept"
          ? "match.loading"
          : othersNotReady()
            ? "match.brief.keptOthers"
            : "match.brief.kept",
      );
      const button = $<HTMLButtonElement>("instructions-ready");
      setHudText(
        button,
        ready === "kept" || ready === "sent"
          ? t("match.brief.readyDone")
          : t("match.brief.ready"),
      );
      markReadyButton(button, ready);
      const held = readyHeld;
      button.onclick = () => {
        // Phones: go fullscreen and turn sideways where the browser allows it.
        if (touch.enabled) void fullscreenLandscape();
        pressReady(held);
        renderBattle();
      };
    }
    fillLiveSeconds(
      overlay,
      state.phase === "paused" ? state.pauseRemaining : state.remaining,
    );
    if (state.phase === "countdown")
      fillLiveCountdown(overlay, state.remaining);
    if (state.phase === "briefing") tellKeptReady(readyHeld);
  }
}
