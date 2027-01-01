import { shownFloor } from "../spire/weekly/challenge";
import {
  basicInterval,
  CHARACTERS,
  type Snapshot,
  EX,
  type Fighter,
  kitOf,
  ringRadius,
  roundsNeeded,
  RULES,
  skillReady,
  ULT_SLOT,
} from "../../../../packages/shared/src/index";
import { stageKicker } from "../story/stage-label";
import {
  bossClears,
  type RaidSlot,
} from "../../../../packages/shared/src/raid";
import { abilityIcon } from "../ability-icons";
import {
  connected,
  exArmedUntil,
  myId,
  screen,
  setScreen,
  state,
  watching,
} from "../app/app-state";
import { battleMusic } from "../battle-music";
import { fighterName } from "./fighter-name";
import {
  arenaLoading,
  arenaProgress,
  ensureBattleRenderer,
  fitRenderer,
  syncBattleLoop,
} from "./battle-renderer";
import {
  practiceEx,
  setPracticeEx,
  setSoloBriefing,
  soloBriefing,
} from "./battle-state";
import { matchRecordings } from "./match-recordings";
import { SKILL_ACTIONS } from "../controls";
import { arenaName } from "../court-names";
import {
  setHudAttribute,
  setHudStyle,
  setHudText,
  sweepPercent,
} from "../hud-dom";
import { t } from "../i18n";
import { kit, phaser } from "../phaser-runtime";
import { practiceMeter } from "../practice-meter";
import {
  PRACTICE_STATS,
  practicePanelMarkup,
  type PracticeStat,
  savePracticePrefs,
} from "../practice-panel";
import { prismCourt } from "../prismatail-controls";
import { lowGraphics } from "../graphics-quality";
import { queueRewardReveal, takeNewRewards } from "../reward-reveal";
import { showPartyPrizes } from "../party/party-prizes";
import { showSpirePrizes } from "../spire/prize/reveal";
import { weeklyRecord } from "../spire/weekly/record";
import { roundLabel } from "../round-label";
import { skillName, skillTitle } from "../skill-words";
import { showEighthButton } from "../story/floor/eighth-button";
import { noUltimateLine, storyNoUltimate } from "../story/story-rules";
import { syncTraining } from "../training/training-guide";
import type { BattleHudDeps as Deps } from "../main";
import { bindKnockoutPause, knockoutPaused } from "./knockout-pause";
import { bindMatchOverlays, renderMatchOverlay } from "./match-overlays";
import { othersNotReady, readyState } from "./kept-ready";
import { pressReady, tellKeptReady } from "./press-ready";
import { sayReady, syncOpening } from "./say-ready";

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
  teamOf!: Deps["teamOf"],
  isTeams!: Deps["isTeams"],
  isFfa!: Deps["isFfa"],
  HUD!: Deps["HUD"],
  hudPhase!: Deps["hudPhase"],
  request!: Deps["request"],
  cooldownLeft!: Deps["cooldownLeft"],
  keyText!: Deps["keyText"],
  refreshControlLabels!: Deps["refreshControlLabels"],
  stopControls!: Deps["stopControls"],
  dropPickRig!: Deps["dropPickRig"],
  rushLabel!: Deps["rushLabel"],
  crownLabel!: Deps["crownLabel"],
  cooldownScale!: Deps["cooldownScale"],
  leave!: Deps["leave"],
  markMatchStart!: Deps["markMatchStart"],
  syncHubInBattle!: Deps["syncHubInBattle"],
  hudTitle!: Deps["hudTitle"],
  accountsUI!: Deps["accountsUI"];
export function bindBattleHud(deps: Deps) {
  ({
    audio,
    practiceExOn,
    $,
    escape,
    battleHudSize,
    touch,
    teamOf,
    isTeams,
    isFfa,
    HUD,
    hudPhase,
    request,
    cooldownLeft,
    keyText,
    refreshControlLabels,
    stopControls,
    dropPickRig,
    rushLabel,
    crownLabel,
    cooldownScale,
    leave,
    markMatchStart,
    syncHubInBattle,
    hudTitle,
    accountsUI,
  } = deps);
  bindMatchOverlays(deps, renderBattle);
  bindKnockoutPause(renderBattle);
}

/** The desktop footer: where this is, and what kind of match. */
function whereLine(s: Snapshot) {
  if (s.story) return stageKicker(s.story.stageId, s.story.encore);
  if (s.raid?.spire)
    return `${HUD.spire} · ${t("match.hud.floor", { n: shownFloor(s.raid.spire) })}`;
  const where = s.raid ? HUD.raid : arenaName(s.arena);
  return `${where} · ${s.practice ? HUD.practiceKind : s.training ? t("training.loading") : s.raid ? HUD.boss : HUD.online}`;
}

/** Last known "ultimate ready" state, for the ready sound. */
let ultWasReady = false;
/** Solo test mode's last hit and damage per second. */
let practiceDamage = practiceMeter();
// Measure wrapped HUDs for phone spacing and desktop boss-specific controls.
let measuredRaidHud: HTMLElement | null = null;
export function renderBattle() {
  document.body.classList.remove("home-active", "lobby-active", "gate-active");
  dropPickRig();
  if (!state?.practice) document.body.classList.remove("practice-active");
  syncHubInBattle();
  if (state) {
    audio.setTheme(battleMusic(state, myId));
    audio.countdown(state.phase, state.remaining);
    // (In its briefing the loading screen asks, after the songs.)
    if (state.phase !== "briefing") void matchRecordings(audio, state);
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
  syncOpening();
  syncTraining();
  markMatchStart();
  setHudStyle(
    document.body,
    "--element",
    `#${CHARACTERS[me.character].color.toString(16).padStart(6, "0")}`,
  );
  document.body.classList.toggle("battle-raid", !!state.raid);
  // A story stage without ultimates: its hush mark (story/story-rules.ts).
  // Written only when it changes, as the classes below.
  const noUlt = storyNoUltimate(state);
  if (document.body.classList.contains("story-no-ult") !== noUlt)
    document.body.classList.toggle("story-no-ult", noUlt);
  // A story's floor game: the eighth note's button (story/floor/).
  const eighth = showEighthButton(state);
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
          state.players.filter((p) => !p.echo && !p.body)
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
    // The panel lives only in a Solo test. Its Leave button is inside it,
    // so a Solo test is always left with the panel open, and the battle
    // takes no input while it is open (arena-scene.ts canControl): kept in
    // the page, hidden, it froze every later match (owner, 14 Dec 2026).
    if (!state.practice) $("practice-controls").replaceChildren();
    if (state.practice) {
      $("practice-controls").innerHTML = practicePanelMarkup(me.character);
      // This panel, held here: its toggle event comes after the click that
      // closed it, by when a match that is not a Solo test has removed it
      // (above), so it is never looked up by id again.
      const panel = $<HTMLDetailsElement>("practice-settings");
      panel.addEventListener("toggle", () => {
        if (panel.open) stopControls();
      });
      $("practice-close").onclick = () => {
        panel.open = false;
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
      `<div class="hud-fighter${i >= split ? " right" : ""}${isTeams() ? ` team-${teamOf(p)}${p.id === myId ? " me" : ""}` : isFfa() && p.id === myId ? " me" : ""}" style="--element:#${CHARACTERS[p.character].color.toString(16)}"><b>${escape(fighterName(p))}</b><strong id="score-${i}"></strong></div>`;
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
  setHudText($("network"), whereLine(state));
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
  // While a knockout is still being shown (knockout-pause.ts) the badge stays
  // as play left it: a line more would move the camera, which keeps under it.
  if (!knockoutPaused()) {
    setHudText($("phase-label"), phaseText);
    // The badge says only what changes the fight (ring, overtime, a rule).
    const quietPhase =
      badge && state.phase === "playing" && phaseText === liveText;
    if ($("phase-label").hidden !== quietPhase)
      $("phase-label").hidden = quietPhase;
  }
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
  const fullMeter = !eighth && (me.ult ?? 0) >= RULES.ultMax;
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
          ready = eighth
            ? eighth === "asks"
            : skillReady(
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
          noUlt
            ? `${hudTitle(a)} · ${noUltimateLine(state)}`
            : ready
              ? hudTitle(a)
              : `${hudTitle(a)} ${HUD.exTitle}`,
        );
        if (noUlt)
          setHudAttribute(
            $(`ability-${i}`),
            "aria-label",
            `${hudTitle(a)} · ${noUltimateLine(state)}`,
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
  touch.setFight({
    wholeCourt: !!state.raid,
    pair: !!myId && prismCourt(state),
  });
  touch.downed = !!state.raid && !!myId && me.hp <= 0;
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
    state.practice?.unlimitedCooldowns || eighth === "asks"
      ? RULES.ultMax
      : eighth
        ? 0
        : (me.ult ?? 0),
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
              void queueRewardReveal(fresh, champion, document.body, (r) =>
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
        ready: readyState(arenaLoading(state)),
        othersNotReady: othersNotReady(),
        press: () => {
          if (state) pressReady(arenaLoading(state));
          renderBattle();
        },
      },
      {
        highest: accountsUI().spire?.highestFloor,
        weekly: accountsUI().spire?.weekly,
        avatar: accountsUI().avatar,
        pets: accountsUI().petsWoken,
      },
    );
    const climb = state.raid.spire;
    // Between floors: the Lobby hears of it, never in the middle of a fight.
    if (climb && !climb.set && state.phase !== "playing")
      accountsUI().noteSpireFloor(
        Math.max(
          0,
          ...climb.saves
            .filter((v) => v.status === "saved")
            .map((v) => v.floor),
        ),
      );
    if (climb?.set && state.phase === "finished")
      accountsUI().noteSpireWeek(
        weeklyRecord(accountsUI().spire?.weekly, climb.set, myId),
      );
    if (climb && state.phase === "finished")
      showSpirePrizes(climb, myId, {
        champion: me.character,
        pets: accountsUI().petsWoken,
        worn: {
          economy: accountsUI().economy ?? null,
          look: accountsUI().raidLook ?? {},
          avatar: accountsUI().avatar,
          low: lowGraphics(),
        },
        wearLook: (slot, id) => accountsUI().wearLook(slot, id),
        wearPetLook: (id) => accountsUI().wearPetLook(id),
      });
    if (state.phase === "finished")
      showPartyPrizes(state.raid.partyWin?.[myId], me.character, (r) =>
        accountsUI().wearLook(r.slot as RaidSlot, r.id),
      );
    if (state.phase === "briefing") tellKeptReady(arenaLoading(state));
    // A confirmed solo start: ready on its own once the arena is in.
    if (
      soloBriefing &&
      soloBriefing === state.code &&
      state.phase === "briefing" &&
      !arenaLoading(state)
    ) {
      setSoloBriefing("");
      if (!state.instructionsReady.includes(myId)) void sayReady();
    } else if (soloBriefing && soloBriefing !== state.code) setSoloBriefing("");
    const raidHud = document.getElementById("raid-hud");
    if (raidHud && raidHud !== measuredRaidHud) {
      if (measuredRaidHud) battleHudSize.unobserve(measuredRaidHud);
      measuredRaidHud = raidHud;
      battleHudSize.observe(raidHud);
    }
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
  // The overlays (match-overlays.ts) come last, and must stay last: they
  // return early, which used to end renderBattle itself.
  renderMatchOverlay(me, key, seconds);
}
