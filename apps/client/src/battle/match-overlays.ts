import {
  arenaInfo,
  CHARACTERS,
  type Fighter,
  layoutOf,
  roundsNeeded,
  TEAMUP,
} from "../../../../packages/shared/src/index";
import { storyStage } from "../../../../packages/shared/src/story/catalog";
import {
  friendIds,
  masteryCounts,
  myId,
  reducedMotion,
  state,
  watching,
} from "../app/app-state";
import {
  type BotLevelId,
  easierBot,
  LOSS_STREAK_HINT,
  recordBotOutcome,
} from "../bot-ladder";
import { arcadeName, arcadeTip } from "../cosmetic-names";
import { arenaName, arenaTip } from "../court-names";
import {
  backdropReady,
  fighterArt,
  fighterPortrait,
  scopeIds,
  svgBackdrop,
} from "../fighter-art";
import { masteryMatches } from "../fighter-selection";
import { lowGraphics } from "../graphics-quality";
import { setHudHidden } from "../hud-dom";
import { t } from "../i18n";
import { AI_LEVELS, type LobbyMode } from "../lobby-screen";
import { recapMarkup, recordsMarkup, standingsMarkup } from "../match-recap";
import { iconLabel, menuIcon } from "../menu-icons";
import { fullscreenLandscape } from "../orientation";
import {
  fillLiveCountdown,
  fillLiveSeconds,
  LIVE_COUNTDOWN,
  LIVE_SECONDS,
  setOverlayMarks,
  setOverlayMarkup,
} from "../overlay";
import {
  confettiMarkup,
  fighterHop,
  rewardsMarkup,
  syncRewardMotion,
} from "../result-rewards";
import { shareResult } from "../share-card";
import { fighterRole } from "../skill-words";
import { avatar, elementName } from "../ui/components";
import { renderStoryResults } from "../story/story-results";
import { stageRuleLines } from "../story/story-rules";
import { briefingKicker } from "../story/stage-label";
import { stageStars } from "../story/stage-stars";
import { stageWhy } from "../story/stage-why";
import { fighterName } from "./fighter-name";
import { arenaLoading, arenaProgress } from "./battle-renderer";
import { knockoutPaused } from "./knockout-pause";
import { fillLoadBar, loadBarMarkup } from "./load-bar";
import { sayReady } from "./say-ready";
import { resultSerial } from "./battle-state";
import type { BattleHudDeps as Deps } from "../main";

/*
 * The match's overlays (docs/code-health-plan.md, step C5): what covers the
 * arena between and around the fight, drawn from each snapshot. The Reveal
 * and briefing, the countdown, the break between rounds, the pause, the
 * results sheet, and solo test mode's cover while the arena loads. Moved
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
  teamName!: Deps["teamName"],
  teamTakesRound!: Deps["teamTakesRound"],
  isTeams!: Deps["isTeams"],
  isFfa!: Deps["isFfa"],
  guide!: Deps["guide"],
  matchRecords!: Deps["matchRecords"],
  toast!: Deps["toast"],
  request!: Deps["request"],
  riteMarkup!: Deps["riteMarkup"],
  briefKeys!: Deps["briefKeys"],
  vsReveal!: Deps["vsReveal"],
  syncRevealFlip!: Deps["syncRevealFlip"],
  scheduleRevealEnd!: Deps["scheduleRevealEnd"],
  skinOf!: Deps["skinOf"],
  renderWatchOverlay!: Deps["renderWatchOverlay"],
  teamUpNote!: Deps["teamUpNote"],
  partyRulesNote!: Deps["partyRulesNote"],
  giftNote!: Deps["giftNote"],
  lobbyPlay!: Deps["lobbyPlay"],
  leave!: Deps["leave"],
  renderPvpSpectator!: Deps["renderPvpSpectator"],
  revealWon!: Deps["revealWon"],
  matchCoins!: Deps["matchCoins"],
  chaseMatchXp!: Deps["chaseMatchXp"],
  showFighterPicker!: Deps["showFighterPicker"],
  accountsUI!: Deps["accountsUI"];
export function bindMatchOverlays(deps: Deps, redraw: () => void) {
  renderBattle = redraw;
  ({
    $,
    escape,
    touch,
    revealArtWaiting,
    teamOf,
    teamName,
    teamTakesRound,
    isTeams,
    isFfa,
    guide,
    matchRecords,
    toast,
    request,
    riteMarkup,
    briefKeys,
    vsReveal,
    syncRevealFlip,
    scheduleRevealEnd,
    skinOf,
    renderWatchOverlay,
    teamUpNote,
    partyRulesNote,
    giftNote,
    lobbyPlay,
    leave,
    renderPvpSpectator,
    revealWon,
    matchCoins,
    chaseMatchXp,
    showFighterPicker,
    accountsUI,
  } = deps);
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
  // Solo test mode starts straight away, with no briefing to load behind:
  // its own cover until this device has the arena, so the court and the
  // fighters never pop in (arenaLoading gives up after its cap).
  const practiceLoading =
    !!myId &&
    !!state.practice &&
    state.phase === "playing" &&
    arenaLoading(state);
  // Every mark at once (overlay.ts): what a raid left on the overlay goes.
  setOverlayMarks(overlay, {
    "is-reveal": player && state.phase === "briefing" && !state.practice,
    "is-countdown": state.phase === "countdown",
    // The break between rounds and the results take the whole screen too,
    // as the Reveal and the countdown do (match-sheet.css): the match opens
    // and ends in the same style (owner, 22 Nov 2026).
    "is-break": player && state.phase === "intermission" && !state.practice,
    "is-sheet": player && state.phase === "finished" && !state.practice,
    "is-practice-loading": practiceLoading,
  });
  if (!myId && watching) {
    renderWatchOverlay(overlay);
    return;
  }
  if (practiceLoading) {
    setOverlayMarkup(
      overlay,
      `<div class="practice-loading" role="status"><span class="eyebrow">${t("hub.drawer.practice")}</span>${loadBarMarkup(true)}</div>`,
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
    // A story stage's own results (story/story-results.ts).
    setHudHidden($("spectate"), true);
    renderStoryResults(overlay, state, me);
  } else {
    setHudHidden($("spectate"), true);
    overlay.style.pointerEvents = "auto";
    let heading = "",
      details = "",
      actions = "",
      // A kicker only where it says something (the mode, the round): the
      // game's own name over the countdown said nothing (owner, 20 Dec 2026).
      eyebrow = "",
      // A result's confetti: first in the card, outside what scrolls.
      flourish = "",
      reveal = false;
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
        return `<div class="rv-card${you ? " me" : ""}${flip ? " vs-flip" : ""}${waiting ? " is-waiting" : ""}" style="--element:#${c.color.toString(16).padStart(6, "0")}${flip && !waiting ? `;--flip-delay:${delay}ms` : ""}"><div class="rv-face"><div class="rv-art">${arts.get(p.id)}</div><b class="rv-name">${escape(c.name)}</b><span class="rv-role">${escape(elementName(c.element))} · ${escape(fighterRole(c))}</span><small class="rv-player" title="${escape(fighterName(p))}">${escape(fighterName(p))}</small></div>${you ? `<i class="rv-you">${t("hub.seat.you")}</i>` : ""}${flip ? `<div class="vs-back" aria-hidden="true"><strong class="vs-q">?</strong><small>${escape(fighterName(p))}</small></div>` : ""}</div>`;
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
        (stage ? stageStars(stage, "story-stars") : "") +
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
      actions = `<div class="rv-foot">${loadBarMarkup(loading, status)}<button class="primary btn-primary" id="instructions-ready" ${confirmed || loading || flipping ? "disabled" : ""}>${confirmed ? t("match.brief.readyDone") : loading ? t("match.brief.loadingButton") : t("match.brief.ready")}</button></div>`;
    }
    if (state.phase === "countdown") {
      heading = LIVE_COUNTDOWN;
      details = t("match.countdown");
    }
    if (state.phase === "intermission") {
      heading = isTeams()
        ? state.roundWinnerTeam === null || state.roundWinnerTeam === undefined
          ? t("match.round.drawn")
          : state.roundWinnerTeam === teamOf(me)
            ? t("match.round.yourTeam")
            : teamTakesRound(state.roundWinnerTeam)
        : state.roundWinner
          ? t("match.round.won", {
              name: escape(
                state.players.find((p) => p.id === state!.roundWinner)!.name,
              ),
            })
          : t("match.round.drawn");
      const rites = riteMarkup(me, Math.ceil(state.remaining));
      details = rites.body;
      actions = rites.actions;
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
    if (state.phase === "finished") {
      const won = isTeams()
        ? state.winnerTeam === teamOf(me)
        : state.winner === myId;
      heading = won
        ? isFfa()
          ? t("match.result.ffaWin")
          : t("match.result.win")
        : isFfa() && state.winner
          ? t("match.result.ffaLoss", {
              name: escape(
                state.players.find((p) => p.id === state!.winner)?.name ??
                  t("match.result.aRival"),
              ),
            })
          : t("match.result.loss");
      // Scoreline: your side on the left, always.
      // No motion on Low graphics or with reduced motion: the end state.
      const still = reducedMotion || lowGraphics();
      const score = (left: string, a: number, b: number, right: string) =>
        `<div class="result-score"><span class="rw-side">${fighterHop(avatar(fighterPortrait(me.character), { element: CHARACTERS[me.character].element }), won, still)}<span>${left}</span></span><b>${a}</b><i>–</i><b>${b}</b><span>${right}</span></div>`;
      const rival = state.players.find((p) => p.id !== myId);
      details = isFfa()
        ? standingsMarkup(state, myId)
        : isTeams()
          ? score(
              teamName(teamOf(me)),
              state.teamScores?.[teamOf(me)] ?? 0,
              state.teamScores?.[1 - teamOf(me)] ?? 0,
              teamName(1 - teamOf(me)),
            )
          : score(
              t("hub.seat.you"),
              state.scores[me.id] ?? 0,
              rival ? (state.scores[rival.id] ?? 0) : 0,
              escape(rival?.name ?? t("match.result.opponent")),
            );
      const record =
        state.matchId && !state.arcade
          ? matchRecords.get(state.matchId)
          : undefined;
      const saved = record?.status === "done" ? record.reply : undefined;
      // What the match gave you, before its numbers (result-rewards.ts):
      // the rank shows there, so the records line below leaves it out.
      const rated = saved?.rating?.before !== undefined;
      // One opponent you could add: the button sits beside Rematch.
      const stranger =
        !isTeams() && !isFfa() && saved?.records.length === 1
          ? saved.records.find((r) => !friendIds.has(r.id))
          : undefined;
      // Over the sheet's head, outside the part that scrolls.
      flourish = won && !still ? confettiMarkup() : "";
      details =
        details +
        rewardsMarkup({
          won,
          still,
          journey: accountsUI().economy?.journey,
          ref: state.matchId ? `match:${state.matchId}` : undefined,
          status: state.activityStatus,
          eligible: state.activityEligible?.includes(myId) ?? true,
          rating: rated ? saved!.rating : undefined,
          // Once your records have this match (the count includes it).
          mastery:
            saved?.confirmed && masteryCounts === state.matchId
              ? {
                  fighter: CHARACTERS[me.character].name,
                  matches: masteryMatches(me.character),
                  // Easy bots don't count for mastery (MASTERY_RULE).
                  counted: state.vsBot !== "easy",
                }
              : undefined,
          coins: matchCoins(),
          gift: giftNote(),
        }) +
        recapMarkup(state, myId) +
        recordsMarkup(record, friendIds, {
          rating: !rated,
          addFriend: !stranger,
        });
      chaseMatchXp();
      if (state.arcade)
        details += `<p class="arcade-rating-note">${t("match.result.arcade")}</p>`;
      // A finished match against a bot: Getting started's first step.
      if (state.vsBot) {
        guide.mark("bot");
        const matchKey = state.matchId ?? `${state.code}:${state.time}`;
        const decided = isTeams()
          ? state.winnerTeam !== null && state.winnerTeam !== undefined
          : !!state.winner;
        const streak = recordBotOutcome(
          matchKey,
          won ? "win" : decided ? "loss" : "draw",
        );
        // Three losses in a row: a way to practise, or an easier bot.
        if (!won && decided && !state.arcade && streak >= LOSS_STREAK_HINT) {
          const easier = easierBot(state.vsBot);
          details += `<div class="result-coach" role="note"><p><b>${t("match.coach.streak", { n: streak })}</b> ${easier ? t("match.coach.easier") : t("match.coach.practice")}</p><div class="result-coach-actions"><button type="button" class="secondary btn-secondary" id="coach-practice">${iconLabel("target", t("match.coach.practiceButton", { fighter: escape(CHARACTERS[me.character].name) }))}</button>${easier ? `<button type="button" class="secondary btn-secondary" id="coach-easier" data-level="${easier}">${iconLabel("bot", t("match.coach.tryLevel", { level: AI_LEVELS.find((l) => l.id === easier)!.name }))}</button>` : ""}</div></div>`;
        }
      }
      // The Reveal's kicker: the mode and where (the title says who won).
      eyebrow = t("match.eyebrow", {
        mode: isTeams()
          ? t("hub.mode.teams")
          : isFfa()
            ? t("hub.mode.ffa")
            : state.vsBot
              ? t("match.mode.bot")
              : t("hub.mode.duel"),
        place: escape(
          state.arcade ? arcadeName(state.arcade.id) : arenaName(state.arena),
        ),
      });
      // What happens next, on the left of the foot as on the Reveal's.
      const rematchers = state.players.filter((p) => p.ready).length;
      const next = state.vsBot
        ? t("match.result.nextBot")
        : t("match.result.rematchCount", {
            ready: rematchers,
            total: state.players.length,
          });
      // Against a bot, the rematch can bring another fighter (not in PvP,
      // where picks stay secret until a match starts, nor the arcade).
      const canSwap = !!state.vsBot && !state.arcade && !me.ready;
      const addFriend = stranger
        ? `<button class="secondary btn-secondary" data-add-friend="${escape(stranger.id)}" aria-label="${t("match.result.addFriend.aria", { name: escape(stranger.name) })}">${iconLabel("add-friend", t("match.result.addFriend"))}</button>`
        : "";
      actions = `<p class="sheet-note">${next}</p><div class="result-actions"><button class="primary btn-primary result-again" id="rematch">${me.ready ? t("match.result.waiting") : iconLabel("again", state.vsBot ? t("match.result.again") : t("match.result.rematch"))}</button>${addFriend}${canSwap ? `<button class="secondary btn-secondary" id="change-fighter">${iconLabel("swap", t("match.result.changeFighter"))}</button>` : ""}<button class="secondary btn-secondary" id="share-result">${iconLabel("share", t("match.result.share"))}</button><button class="secondary btn-secondary${state.vsBot ? " leave-button" : ""}" id="return">${state.vsBot ? iconLabel("home", t("match.result.backMenu")) : iconLabel("back", t("match.result.backLobby"))}</button></div>`;
    }
    const finished = state.phase === "finished";
    const won =
      finished &&
      (isTeams() ? state.winnerTeam === teamOf(me) : state.winner === myId);
    const sheet = finished
      ? ` match-sheet ${won ? "is-victory" : "is-defeat"}`
      : state.phase === "intermission"
        ? ` round-break${actions ? " has-rites" : ""}`
        : "";
    const markup = `<div class="overlay-card${actions ? " action-overlay" : state.phase === "countdown" ? " countdown-card" : ""}${reveal ? ` match-reveal${state.story ? " is-story" : ""}` : ""}${sheet}">${flourish}${eyebrow ? `<span class="eyebrow">${eyebrow}</span>` : ""}<h2>${heading}</h2><div${actions ? ` class="panel-scroll" tabindex="0" role="region" aria-label="${t("match.details.aria")}"` : ""}>${details}</div>${actions ? `<div class="panel-actions">${actions}</div>` : ""}</div>`;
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
    // The result's celebration carries on from where it was (drawn again
    // as the XP, the rank and a rematch's "ready" arrive).
    if (redrawn && finished)
      syncRewardMotion(overlay, `${state.code}:${resultSerial}`);
    if (redrawn && state.phase === "briefing") syncRevealFlip(overlay);
    if (state.phase === "briefing") fillLoadBar(overlay, arenaProgress(state));
    if (finished) revealWon(me.character);
    fillLiveSeconds(
      overlay,
      state.phase === "paused" ? state.pauseRemaining : state.remaining,
    );
    if (state.phase === "countdown")
      fillLiveCountdown(overlay, state.remaining);
    if (state.phase === "briefing")
      $("instructions-ready").onclick = () => {
        // Phones: go fullscreen and turn sideways where the browser allows it.
        if (touch.enabled) void fullscreenLandscape();
        void sayReady();
      };
    if (state.phase === "finished") {
      $("rematch").onclick = () => void request("rematch");
      const swap = document.getElementById("change-fighter");
      if (swap) swap.onclick = showFighterPicker;
      // The losing-streak note: leave this bot room, then start the other.
      const coachPractice = document.getElementById("coach-practice");
      if (coachPractice)
        coachPractice.onclick = async () => {
          await leave();
          void lobbyPlay("practice");
        };
      const coachEasier = document.getElementById("coach-easier");
      if (coachEasier)
        coachEasier.onclick = async () => {
          const level = coachEasier.dataset.level as BotLevelId;
          await leave();
          void lobbyPlay(`bot-${level}` as LobbyMode);
        };
      document
        .querySelectorAll<HTMLButtonElement>("[data-add-friend]")
        .forEach((b) => {
          b.onclick = () => {
            b.disabled = true;
            void accountsUI().friendRequest({ playerId: b.dataset.addFriend });
          };
        });
      $("share-result").onclick = () => {
        if (!state) return;
        // The picture opens large to share or save (share-preview.ts).
        void shareResult(state, myId).then((how) => {
          if (how === "failed") toast(t("match.result.shareFailed"), "error");
        });
      };
      // A bot room has no lobby to return to: go back to the menu.
      $("return").onclick = () =>
        void (state?.vsBot ? leave() : request("lobby"));
    }
  }
}
