import { ARCADE_EVENTS } from "../../../../packages/shared/src/arcade";
import {
  arenaInfo,
  basicInterval,
  CHARACTERS,
  EX,
  type Fighter,
  kitOf,
  layoutOf,
  ringRadius,
  roundsNeeded,
  RULES,
  skillReady,
  TEAMUP,
  ULT_SLOT,
} from "../../../../packages/shared/src/index";
import {
  bossClears,
  type RaidSlot,
} from "../../../../packages/shared/src/raid";
import { abilityIcon } from "../ability-icons";
import {
  connected,
  exArmedUntil,
  friendIds,
  masteryCounts,
  myId,
  reducedMotion,
  screen,
  setScreen,
  state,
  watching,
} from "../app/app-state";
import { battleMusic } from "../battle-music";
import {
  arenaLoading,
  arenaProgress,
  ensureBattleRenderer,
  fitRenderer,
  syncBattleLoop,
} from "./battle-renderer";
import {
  aimSpecs,
  practiceEx,
  resultSerial,
  setAimSpecs,
  setPracticeEx,
  setSoloBriefing,
  soloBriefing,
} from "./battle-state";
import {
  type BotLevelId,
  easierBot,
  LOSS_STREAK_HINT,
  recordBotOutcome,
} from "../bot-ladder";
import { colourPreview } from "../colour-preview";
import { SKILL_ACTIONS } from "../controls";
import { arcadeName } from "../cosmetic-names";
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
import {
  setHudAttribute,
  setHudHidden,
  setHudStyle,
  setHudText,
  sweepPercent,
} from "../hud-dom";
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
  setOverlayMarkup,
} from "../overlay";
import { kit, phaser } from "../phaser-runtime";
import { practiceMeter } from "../practice-meter";
import {
  PRACTICE_STATS,
  practicePanelMarkup,
  type PracticeStat,
  savePracticePrefs,
} from "../practice-panel";
import {
  confettiMarkup,
  fighterHop,
  rewardsMarkup,
  syncRewardMotion,
} from "../result-rewards";
import { showRewardReveal, takeNewRewards } from "../reward-reveal";
import { roundLabel } from "../round-label";
import { shareResult } from "../share-card";
import { fighterRole, skillName, skillTitle } from "../skill-words";
import { aimSpec } from "../touch-aim";
import { avatar, elementName } from "../ui/components";
import type { BattleHudDeps as Deps } from "../main";

/*
 * The battle's HUD (docs/code-health-plan.md, step C5): renderBattle, which
 * draws the match's screen from each snapshot (the badge and scores, the
 * ability bar, the briefing, countdown, pause and result overlays, solo
 * test mode's panel), and the state only it keeps. Moved out of main.ts as
 * it was. What it uses of main.ts is handed over once by main.ts
 * (bindBattleHud), under the names it always used, and nothing writes them
 * again; accountsUI, made later in main.ts, is read through a getter.
 */

// main.ts's part, bound once by bindBattleHud.
let audio!: Deps["audio"],
  practiceExOn!: Deps["practiceExOn"],
  $!: Deps["$"],
  escape!: Deps["escape"],
  battleHudSize!: Deps["battleHudSize"],
  touch!: Deps["touch"],
  revealArtWaiting!: Deps["revealArtWaiting"],
  teamOf!: Deps["teamOf"],
  teamName!: Deps["teamName"],
  teamTakesRound!: Deps["teamTakesRound"],
  isTeams!: Deps["isTeams"],
  isFfa!: Deps["isFfa"],
  guide!: Deps["guide"],
  HUD!: Deps["HUD"],
  hudPhase!: Deps["hudPhase"],
  matchRecords!: Deps["matchRecords"],
  toast!: Deps["toast"],
  request!: Deps["request"],
  cooldownLeft!: Deps["cooldownLeft"],
  riteMarkup!: Deps["riteMarkup"],
  keyText!: Deps["keyText"],
  briefKeys!: Deps["briefKeys"],
  refreshControlLabels!: Deps["refreshControlLabels"],
  stopControls!: Deps["stopControls"],
  dropPickRig!: Deps["dropPickRig"],
  vsReveal!: Deps["vsReveal"],
  syncRevealFlip!: Deps["syncRevealFlip"],
  scheduleRevealEnd!: Deps["scheduleRevealEnd"],
  skinOf!: Deps["skinOf"],
  identityOf!: Deps["identityOf"],
  rushLabel!: Deps["rushLabel"],
  crownLabel!: Deps["crownLabel"],
  renderWatchOverlay!: Deps["renderWatchOverlay"],
  teamUpNote!: Deps["teamUpNote"],
  cooldownScale!: Deps["cooldownScale"],
  partyRulesNote!: Deps["partyRulesNote"],
  giftNote!: Deps["giftNote"],
  lobbyPlay!: Deps["lobbyPlay"],
  leave!: Deps["leave"],
  renderPvpSpectator!: Deps["renderPvpSpectator"],
  revealWon!: Deps["revealWon"],
  markMatchStart!: Deps["markMatchStart"],
  matchCoins!: Deps["matchCoins"],
  syncCoach!: Deps["syncCoach"],
  syncHubInBattle!: Deps["syncHubInBattle"],
  hudTitle!: Deps["hudTitle"],
  chaseMatchXp!: Deps["chaseMatchXp"],
  showFighterPicker!: Deps["showFighterPicker"],
  accountsUI!: Deps["accountsUI"];
export function bindBattleHud(deps: Deps) {
  ({
    audio,
    practiceExOn,
    $,
    escape,
    battleHudSize,
    touch,
    revealArtWaiting,
    teamOf,
    teamName,
    teamTakesRound,
    isTeams,
    isFfa,
    guide,
    HUD,
    hudPhase,
    matchRecords,
    toast,
    request,
    cooldownLeft,
    riteMarkup,
    keyText,
    briefKeys,
    refreshControlLabels,
    stopControls,
    dropPickRig,
    vsReveal,
    syncRevealFlip,
    scheduleRevealEnd,
    skinOf,
    identityOf,
    rushLabel,
    crownLabel,
    renderWatchOverlay,
    teamUpNote,
    cooldownScale,
    partyRulesNote,
    giftNote,
    lobbyPlay,
    leave,
    renderPvpSpectator,
    revealWon,
    markMatchStart,
    matchCoins,
    syncCoach,
    syncHubInBattle,
    hudTitle,
    chaseMatchXp,
    showFighterPicker,
    accountsUI,
  } = deps);
}

/** Last known "ultimate ready" state, for the ready sound. */
let ultWasReady = false;
/** Solo test mode's last hit and damage per second. */
let practiceDamage = practiceMeter();
// Measure wrapped HUDs for phone spacing and desktop boss-specific controls.
let measuredRaidHud: HTMLElement | null = null;
let aimSpecsKey = "";
export function renderBattle() {
  document.body.classList.remove("home-active", "lobby-active", "gate-active");
  dropPickRig();
  if (!state?.practice) document.body.classList.remove("practice-active");
  syncHubInBattle();
  if (state) {
    audio.setTheme(battleMusic(state, myId));
    audio.countdown(state.phase, state.remaining);
  }
  if (!document.body.classList.contains("battle-active")) {
    document.body.classList.add("battle-active");
    // The battle screen fits the window; drop any scroll left over from the menu.
    scrollTo(0, 0);
    requestAnimationFrame(() => {
      touch.resize();
      fitRenderer();
    });
  }
  // Watching: see the match from the first player's side, with no controls.
  const me =
    state?.players.find((p) => p.id === myId) ??
    (watching && state?.code === watching ? state.players[0] : undefined);
  if (!state || !me) return;
  syncCoach();
  markMatchStart();
  setHudStyle(
    document.body,
    "--element",
    `#${CHARACTERS[me.character].color.toString(16).padStart(6, "0")}`,
  );
  document.body.classList.toggle("battle-raid", !!state.raid);
  if (!state.raid) document.body.classList.remove("raid-downed");
  document.body.classList.toggle("spectating", !myId && !!watching);
  const knockedOut = !state.raid && !state.practice && (me.hp <= 0 || !!me.out);
  document.body.classList.toggle("pvp-knocked-out", knockedOut);
  // (Only when it is there: taking away a class that is not set still
  // writes the attribute, 30 times a second.)
  if (!knockedOut && $("spectate").classList.contains("pvp-spectator"))
    $("spectate").classList.remove("pvp-spectator");
  queueMicrotask(refreshControlLabels);
  const hudOrder = isTeams()
    ? [
        ...state.players.filter((p) => teamOf(p) === teamOf(me)),
        ...state.players.filter((p) => teamOf(p) !== teamOf(me)),
      ]
    : isFfa()
      ? [me, ...state.players.filter((p) => p !== me)]
      : state.raid?.spire
        ? // A climb's Echoes come and go: the names are the climbers'.
          state.players.filter((p) => !p.echo)
        : state.players;
  // One score badge (names, rounds, the clock) for PvP and Practice alike:
  // health is over each fighter, and no one sees an opponent's ultimate
  // (owner, 7 Nov 2026). Raids hide it for their own boss HUD.
  const badge = !state.raid;
  const key = `battle:${me.character}:${!!state.practice}:${badge}:${state.mode ?? "duel"}:${hudOrder.map((p) => p.id + p.character).join(",")}`;
  if (screen !== key) {
    setScreen(key);
    $("menu").hidden = true;
    $("battle").hidden = false;
    ensureBattleRenderer();
    syncBattleLoop();
    fitRenderer();
    $("practice-controls").hidden = !state.practice;
    // Solo test mode keeps its only leave action inside the Practice panel.
    document.body.classList.toggle("practice-active", !!state.practice);
    if (state.practice) {
      $("practice-controls").innerHTML = practicePanelMarkup(me.character);
      $("practice-settings").addEventListener("toggle", () => {
        if (($("practice-settings") as HTMLDetailsElement).open) stopControls();
      });
      $("practice-close").onclick = () => {
        ($("practice-settings") as HTMLDetailsElement).open = false;
      };
      $("practice-character").onchange = () =>
        void request(
          "practice-character",
          $<HTMLSelectElement>("practice-character").value,
        );
      // Every switch is remembered on this device for the next Solo test.
      const remember = () =>
        savePracticePrefs({
          unlimitedCooldowns: $<HTMLInputElement>("practice-unlimited").checked,
          targetAttacks: $<HTMLInputElement>("practice-attacks").checked,
          ex: practiceEx,
        });
      const options = () => {
        remember();
        void request("practice-options", {
          unlimitedCooldowns: $<HTMLInputElement>("practice-unlimited").checked,
          targetAttacks: $<HTMLInputElement>("practice-attacks").checked,
        });
      };
      practiceDamage = practiceMeter();
      $("practice-ex").onchange = () => {
        setPracticeEx($<HTMLInputElement>("practice-ex").checked);
        remember();
      };
      $("practice-unlimited").onchange = options;
      $("practice-attacks").onchange = options;
      $("practice-reset").onclick = () => void request("practice-reset");
      $("practice-exit").onclick = () => void leave();
    }
    const split = isTeams() || isFfa() ? 2 : 1;
    $("hud").classList.toggle("hud-teams", isTeams() || isFfa());
    $("hud").classList.toggle("hud-ffa", isFfa());
    const timerWrap =
      '<div class="timer-wrap"><span id="round-label"></span><strong id="timer">03:00</strong><span id="phase-label"></span></div>';
    // Each fighter's name and score (empty where the mode keeps none).
    const fighter = (p: Fighter, i: number) =>
      `<div class="hud-fighter${i >= split ? " right" : ""}${isTeams() ? ` team-${teamOf(p)}${p.id === myId ? " me" : ""}` : isFfa() && p.id === myId ? " me" : ""}" style="--element:#${CHARACTERS[p.character].color.toString(16)}"><b>${escape(p.name)}</b><strong id="score-${i}"></strong></div>`;
    const fighters = hudOrder.map(fighter);
    // The badge holds each side in a group of the same width, so the clock
    // sits in the middle whatever the names' lengths.
    $("hud").innerHTML =
      `<div class="hud-side">${fighters.slice(0, split).join("")}</div>${timerWrap}<div class="hud-side right">${fighters.slice(split).join("")}</div>`;
    battleHudSize.disconnect();
    battleHudSize.observe($("hud"));
    battleHudSize.observe($("phase-label"));
    // The arena's size too: the badge's place in it follows.
    battleHudSize.observe($("game").parentElement!);
    const c = CHARACTERS[me.character];
    $("abilities").innerHTML =
      `<div class="basic-hint" title="${escape(skillTitle(c.basic))} ${t("match.hud.basicTitle", { ms: Math.round(basicInterval(c, false, state?.mode, state?.players.length) * 1000) })}"><kbd data-action="basic">${keyText("basic")}</kbd><span>${abilityIcon(c.basic.name)}<small>${escape(skillName(c.basic).toUpperCase())}</small></span></div>${c.skills.map((a, i) => `<div class="ability" id="ability-${i}" style="--element:#${c.color.toString(16)}"><kbd data-action="${SKILL_ACTIONS[i]}">${keyText(SKILL_ACTIONS[i])}</kbd><span>${abilityIcon(a.name)}<small id="cooldown-${i}">${HUD.ready}</small></span><i class="cooldown-fill" id="fill-${i}"></i><i class="skill-cooldown-ring" aria-hidden="true"></i></div>`).join("")}<div class="movement-ability"><kbd data-action="dash">${keyText("dash")}</kbd><span>${HUD.dash}<small id="dash-cd"></small></span></div><div class="movement-ability"><kbd data-action="jump">${keyText("jump")}</kbd><span>${HUD.jump}<small id="jump-cd"></small></span></div>`;
  }
  document.body.classList.toggle("pvp-badge", badge);
  $("hud").classList.toggle("hud-badge", badge);
  // Rounds won; Practice keeps no score.
  hudOrder.forEach((p, i) =>
    setHudText(
      $(`score-${i}`),
      state!.practice
        ? ""
        : String(
            isTeams()
              ? (state!.teamScores?.[teamOf(p)] ?? 0)
              : (state!.scores[p.id] ?? 0),
          ),
    ),
  );
  // Blinded by Ink Jet: ink splashes over your view while it lasts.
  document.body.classList.toggle(
    "is-blinded",
    me.statuses.some((s) => s.kind === "blind" && s.until > state!.time),
  );
  if (state.practice) {
    const hit = practiceDamage.update(me.stats.dealt, state.time);
    const numbers: Record<PracticeStat, number> = {
      last: hit.lastHit,
      dps: hit.dps,
      dealt: Math.round(me.stats.dealt),
      taken: Math.round(me.stats.received),
      skills: me.stats.skills,
    };
    for (const [id] of PRACTICE_STATS)
      setHudText($(`practice-${id}`), numbers[id].toLocaleString("en-US"));
    $<HTMLInputElement>("practice-unlimited").checked =
      state.practice.unlimitedCooldowns;
    $<HTMLInputElement>("practice-attacks").checked =
      state.practice.targetAttacks;
    $<HTMLInputElement>("practice-ex").checked = practiceEx;
  }
  setHudText(
    $("round-label"),
    state.practice
      ? HUD.practice
      : roundLabel(
          state.mode,
          state.round,
          roundsNeeded(state.mutators, state.introRounds),
        ),
  );
  setHudText(
    $("network"),
    `${state.raid?.spire ? HUD.spire : state.raid ? HUD.raid : arenaName(state.arena)} · ${state.practice ? HUD.practiceKind : state.raid?.spire ? t("match.hud.floor", { n: state.raid.spire.floor }) : state.raid ? HUD.boss : HUD.online}`,
  );
  const seconds = Math.ceil(state.remaining);
  setHudText(
    $("timer"),
    state.practice
      ? "∞"
      : state.overtime
        ? HUD.overtime
        : `${Math.floor(seconds / 60)
            .toString()
            .padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`,
  );
  const liveText = t("match.hud.live", {
    arena: arenaName(state.arena).toUpperCase(),
  });
  const phaseText =
    state.phase === "playing"
      ? state.practice
        ? // No ring or rule to tell: the badge stays one line.
          liveText
        : state.banked
          ? rushLabel(me)
          : state.crown
            ? crownLabel(me)
            : ringRadius(state.remaining, state.overtime) !== null
              ? HUD.ring
              : liveText
      : hudPhase(state.phase);
  setHudText($("phase-label"), phaseText);
  // The badge says only what changes the fight (ring, overtime, a rule).
  const quietPhase =
    badge && state.phase === "playing" && phaseText === liveText;
  if ($("phase-label").hidden !== quietPhase)
    $("phase-label").hidden = quietPhase;
  // How urgent the clock is (themes/poster/severity.css): "ring" while the
  // ring closes (a warning: stay inside), "low" in a round's last 10 seconds
  // (danger). Written through hud-dom: only when it changes.
  const clockLive = !state.practice && state.phase === "playing";
  setHudAttribute(
    $("timer"),
    "data-clock",
    !clockLive
      ? ""
      : !state.overtime && seconds <= 10
        ? "low"
        : ringRadius(state.remaining, state.overtime) !== null
          ? "ring"
          : "",
  );
  // Sound/state feedback is shared by both control layouts. Only the hidden
  // desktop button's decoration is omitted on touch screens.
  const fullMeter = (me.ult ?? 0) >= RULES.ultMax;
  if (fullMeter && !ultWasReady && state.phase === "playing" && myId) {
    audio.cue("ult-ready");
    if (!touch.enabled) {
      const button = $(`ability-${ULT_SLOT}`);
      button.classList.add("ult-burst");
      setTimeout(() => button.classList.remove("ult-burst"), 650);
    }
  }
  ultWasReady = fullMeter;
  if (!touch.enabled) {
    kitOf(me.character, me.rites).skills.forEach((a, i) => {
      setHudAttribute($(`ability-${i}`), "title", hudTitle(a));
      setHudAttribute($(`ability-${i}`), "aria-label", hudTitle(a));
      if (i === ULT_SLOT) {
        // The ultimate fills a meter by fighting instead of a cooldown.
        const charge = Math.floor(me.ult ?? 0),
          ready = skillReady(
            me,
            i,
            state!.time,
            !!state!.practice?.unlimitedCooldowns,
          );
        const armed = exArmedUntil > performance.now();
        const exReady = !ready && charge >= EX.cost;
        setHudText(
          $(`cooldown-${i}`),
          ready
            ? HUD.ready
            : armed
              ? HUD.exArmed
              : exReady
                ? `${charge}% · EX`
                : `${charge}%`,
        );
        setHudStyle($(`fill-${i}`), "height", `${ready ? 0 : 100 - charge}%`);
        setHudStyle(
          $(`ability-${i}`),
          "--cooldown",
          sweepPercent(ready ? 0 : 100 - charge),
        );
        $(`ability-${i}`).classList.toggle("cooling", !ready);
        $(`ability-${i}`).classList.toggle("ult-ready", ready);
        $(`ability-${i}`).classList.toggle("ex-ready", exReady && !armed);
        setHudAttribute(
          $(`ability-${i}`),
          "title",
          ready ? hudTitle(a) : `${hudTitle(a)} ${HUD.exTitle}`,
        );
        return;
      }
      $(`ability-${i}`).classList.toggle(
        "ex-armed",
        exArmedUntil > performance.now() || practiceExOn(),
      );
      const left = cooldownLeft(me, i, state!.time);
      setHudText(
        $(`cooldown-${i}`),
        left > 0 ? `${left.toFixed(1)}s` : HUD.ready,
      );
      setHudStyle(
        $(`fill-${i}`),
        "height",
        `${(100 * left) / (a.cooldown * cooldownScale())}%`,
      );
      setHudStyle(
        $(`ability-${i}`),
        "--cooldown",
        sweepPercent((100 * left) / (a.cooldown * cooldownScale())),
      );
      $(`ability-${i}`).classList.toggle("cooling", left > 0);
    });
    setHudText(
      $("dash-cd"),
      me.dashAt > state.time
        ? `${(me.dashAt - state.time).toFixed(1)}s`
        : HUD.ready,
    );
    setHudText(
      $("jump-cd"),
      me.jumpAt > state.time
        ? `${(me.jumpAt - state.time).toFixed(1)}s`
        : HUD.ready,
    );
  }
  touch.downed = !!state.raid && !!myId && me.hp <= 0;
  // How each skill aims on a drag (touch-aim.ts), when the kit changes.
  const aimKey = `${me.character}|${(me.rites ?? []).join(",")}`;
  if (aimKey !== aimSpecsKey) {
    aimSpecsKey = aimKey;
    setAimSpecs(kitOf(me.character, me.rites).skills.map((a) => aimSpec(a)));
    touch.setAims(aimSpecs.map((a) => a.kind));
  }
  touch.update(
    state.phase === "playing" && connected && !!myId && !knockedOut,
    CHARACTERS[me.character].skills.map((a) => a.name),
    me.cooldowns.map((_, i) => cooldownLeft(me, i, state!.time)),
    Math.max(0, me.dashAt - state.time),
    Math.max(0, me.jumpAt - state.time),
    kitOf(me.character, me.rites).skills.map(
      (a) => a.cooldown * cooldownScale(),
    ),
    {
      name: CHARACTERS[me.character].basic.name,
      left: Math.max(0, me.basicAt - state.time),
      duration: CHARACTERS[me.character].basic.interval ?? 0.3,
    },
    state.practice?.unlimitedCooldowns ? RULES.ultMax : (me.ult ?? 0),
    state.practice?.unlimitedCooldowns ? Infinity : EX.cost,
    exArmedUntil > performance.now() || practiceExOn(),
  );
  if (state.raid && myId) {
    // The raid's HUD and overlays come with the battle kit, like the arena
    // they sit on: drawn when it arrives (afterPhaser, below).
    if (!phaser()) return;
    kit.renderRaidUI(
      state,
      me,
      request,
      async () => {
        const progress = (await accountsUI().api(
          "/api/raids",
        )) as import("../../../../packages/shared/src/raid").RaidProgress;
        // Frame stars follow the new clear count straight away.
        accountsUI().raidClears = bossClears(progress);
        accountsUI().syncAvatar();
        const fresh = takeNewRewards(accountsUI().account?.id, progress);
        // Let the victory screen land, then turn the new cards over.
        if (fresh.length) {
          const champion = me.character;
          setTimeout(
            () =>
              void showRewardReveal(fresh, champion, document.body, (r) =>
                accountsUI().wearLook(r.slot as RaidSlot, r.id),
              ),
            1800,
          );
        }
        return progress;
      },
      accountsUI().economy?.journey,
      // The briefing's I'm ready waits for the arena, as the Reveal does.
      {
        loading: arenaLoading(state),
        progress: arenaProgress(state),
        auto: soloBriefing === state.code,
      },
    );
    // A confirmed solo start: ready on its own once the arena is in.
    if (
      soloBriefing &&
      soloBriefing === state.code &&
      state.phase === "briefing" &&
      !arenaLoading(state)
    ) {
      setSoloBriefing("");
      if (!state.instructionsReady.includes(myId))
        void request("instructions-ready");
    } else if (soloBriefing && soloBriefing !== state.code) setSoloBriefing("");
    const raidHud = document.getElementById("raid-hud");
    if (raidHud && raidHud !== measuredRaidHud) {
      if (measuredRaidHud) battleHudSize.unobserve(measuredRaidHud);
      measuredRaidHud = raidHud;
      battleHudSize.observe(raidHud);
    }
    const exit = document.getElementById("raid-exit");
    if (exit) exit.onclick = () => void leave();
    return;
  }
  // Watching a raid: the boss's bar and the raiders' health, as they see
  // them; the overlays between fights are the watcher's (below).
  if (state.raid && !myId && watching && phaser()) {
    kit.renderRaidWatchHud(state);
    const raidHud = document.getElementById("raid-hud");
    if (raidHud && raidHud !== measuredRaidHud) {
      if (measuredRaidHud) battleHudSize.unobserve(measuredRaidHud);
      measuredRaidHud = raidHud;
      battleHudSize.observe(raidHud);
    }
  }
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
  overlay.classList.toggle(
    "is-reveal",
    player && state.phase === "briefing" && !state.practice,
  );
  overlay.classList.toggle("is-countdown", state.phase === "countdown");
  // The break between rounds and the results take the whole screen too,
  // as the Reveal and the countdown do (match-sheet.css): the match opens
  // and ends in the same style (owner, 22 Nov 2026).
  overlay.classList.toggle(
    "is-break",
    player && state.phase === "intermission" && !state.practice,
  );
  overlay.classList.toggle(
    "is-sheet",
    player && state.phase === "finished" && !state.practice,
  );
  // Solo test mode starts straight away, with no briefing to load behind:
  // its own cover until this device has the arena, so the court and the
  // fighters never pop in (arenaLoading gives up after its cap).
  const practiceLoading =
    !!myId &&
    !!state.practice &&
    state.phase === "playing" &&
    arenaLoading(state);
  overlay.classList.toggle("is-practice-loading", practiceLoading);
  if (!myId && watching) {
    renderWatchOverlay(overlay);
    return;
  }
  if (practiceLoading) {
    const progress = arenaProgress(state);
    const percent = Math.round(progress * 100);
    setOverlayMarkup(
      overlay,
      `<div class="practice-loading" role="status"><span class="eyebrow">${t("hub.drawer.practice")}</span><div class="rv-load is-loading"><span>${t("match.loading", { percent })}</span><i role="progressbar" aria-label="${t("match.loading.aria")}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><b style="width:${(progress * 100).toFixed(1)}%"></b></i></div></div>`,
      "practice-loading",
      "practice-loading",
    );
    overlay.style.pointerEvents = "auto";
  } else if (state.phase === "playing") {
    // Its own element: a non-empty overlay dims the whole screen on phones.
    setOverlayMarkup(overlay, "");
    renderPvpSpectator();
    overlay.style.pointerEvents = "none";
  } else {
    setHudHidden($("spectate"), true);
    overlay.style.pointerEvents = "auto";
    let heading = "",
      details = "",
      actions = "",
      eyebrow = "TussleTails",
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
      // Each fighter dressed as their Wardrobe shows: the skin, else their
      // Colors; no element aura, as in the roster and the Lobby.
      // As one picture each, drawn and decoded before the cards turn: the
      // inline art (thousands of elements) was first painted at the very
      // moment its card turned over, and the face showed empty for a frame.
      const arts = new Map<string, string>();
      let decoding = false;
      for (const p of state.players) {
        const skin = skinOf(p, p.character);
        const palette = skin ? "" : (identityOf(p).raidLook?.skin ?? "");
        const art = () => {
          const drawn = fighterArt(p.character, undefined, skin);
          return palette ? colourPreview(drawn, palette) : drawn;
        };
        const key = `reveal ${p.character} ${JSON.stringify(skin ?? null)} ${palette}`;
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
        return `<div class="rv-card${you ? " me" : ""}${flip ? " vs-flip" : ""}${waiting ? " is-waiting" : ""}" style="--element:#${c.color.toString(16).padStart(6, "0")}${flip && !waiting ? `;--flip-delay:${delay}ms` : ""}"><div class="rv-face"><div class="rv-art">${arts.get(p.id)}</div><b class="rv-name">${escape(c.name)}</b><span class="rv-role">${escape(elementName(c.element))} · ${escape(fighterRole(c))}</span><small class="rv-player" title="${escape(p.name)}">${escape(p.name)}</small></div>${you ? `<i class="rv-you">${t("hub.seat.you")}</i>` : ""}${flip ? `<div class="vs-back" aria-hidden="true"><strong class="vs-q">?</strong><small>${escape(p.name)}</small></div>` : ""}</div>`;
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
      const event = state.arcade ? ARCADE_EVENTS[state.arcade.id] : undefined;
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
      eyebrow = t("match.eyebrow", {
        mode: isTeams()
          ? t("hub.mode.teams")
          : isFfa()
            ? t("match.mode.ffaPlayers", { n: state.players.length })
            : state.vsBot
              ? t("match.mode.bot")
              : t("hub.mode.duel"),
        place: escape(event?.name ?? arena.name),
      });
      const place = event
        ? `<p class="brief-arena">${t("match.brief.arcade", { tip: escape(event.tip) })}</p>`
        : hazards.length
          ? `<p class="brief-arena">${escape(arenaTip(arena.id))}</p>`
          : "";
      details =
        versus +
        `<p class="brief-goal">${menuIcon("leaderboard")}<span>${goal}</span></p>` +
        teamUpNote(me) +
        place +
        briefKeys() +
        `<p class="mobile-howto">${t("match.brief.touch")}</p>` +
        partyRulesNote();
      // Ready only once this device has the arena: the countdown starts when
      // everyone is ready, so a slow phone would otherwise miss the start.
      // …and only once every card has turned over (owner, 22 Nov 2026):
      // you see who you face before you can start. Lights up when the last
      // card lands (scheduleRevealEnd draws the Reveal again then).
      const flipping = !!flips && !loading;
      if (flipping && !decoding) scheduleRevealEnd(state.players.length);
      const progress = arenaProgress(state);
      const readyCount = state.instructionsReady.length;
      const status = loading
        ? t("match.loading", { percent: Math.round(progress * 100) })
        : confirmed
          ? t("match.brief.waiting", {
              ready: readyCount,
              total: state.players.length,
            })
          : flipping
            ? t("match.brief.revealing")
            : t("match.brief.loaded");
      actions = `<div class="rv-foot"><div class="rv-load${loading ? " is-loading" : ""}"><span>${status}</span><i role="progressbar" aria-label="${t("match.loading.aria")}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progress * 100)}"><b style="width:${(progress * 100).toFixed(1)}%"></b></i></div><button class="primary btn-primary" id="instructions-ready" ${confirmed || loading || flipping ? "disabled" : ""}>${confirmed ? t("match.brief.readyDone") : loading ? t("match.brief.loadingButton") : t("match.brief.ready")}</button></div>`;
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
    const markup = `<div class="overlay-card${actions ? " action-overlay" : state.phase === "countdown" ? " countdown-card" : ""}${reveal ? " match-reveal" : ""}${sheet}">${flourish}<span class="eyebrow">${eyebrow}</span><h2>${heading}</h2><div${actions ? ` class="panel-scroll" tabindex="0" role="region" aria-label="${t("match.details.aria")}"` : ""}>${details}</div>${actions ? `<div class="panel-actions">${actions}</div>` : ""}</div>`;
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
        void request("instructions-ready");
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
