import { knockoutPaused } from "./battle/knockout-pause";
import { sayReady } from "./battle/say-ready";
import { setHudHidden, setHudMarkup } from "./hud-dom";
import { drawBossBattleEffects } from "./boss-spell-art";
import { resultXp } from "./adventure-ui";
import type { Journey } from "../../../packages/shared/src/journey";
import {
  drawConductorRing,
  drawStormWarning,
  drawStormTwins,
  drawPolarityPieces,
} from "./raid-storm-twins-art";
import { renderStormTargets } from "./storm-twins-controls";
import {
  drawSkyTerrace,
  drawEmberwingWarning,
  drawEmberwing,
} from "./raid-emberwing-art";
import {
  drawSunAtrium,
  drawPrismatailWarning,
  drawPrismatail,
} from "./raid-prismatail-art";
import { renderPrismatailControls } from "./prismatail-controls";
import { renderSomnaraControls } from "./somnara-controls";
import {
  drawCloudDeck,
  drawSomnaraWarning,
  drawSomnara,
} from "./raid-somnara-art";
import { menuIcon } from "./menu-icons";
import { actions as uiActions, button as uiButton } from "./ui/components";
import { fillReadyButton, readyButton, type ArenaLoad } from "./briefing-ready";
import "./screens/raid-cards.css";
import "./screens/raid-rites.css";
import { paintRaidParty } from "./raid-party";
import { raidContributions } from "./raid-presentation";
import { paintRaidHud, raidHudView } from "./raid-hud";
import { watchCallout } from "./battle/callout-cover";
import { keeperHolding, sharePipsLit } from "./story/keeper-phase";
import { storyLine } from "./story/story-lines";
import { storyLineKey } from "../../../packages/shared/src/story/lines";
import { storyFloorCard } from "./story/story-floor-card";
import { renderStoryResults } from "./story/story-results";
import { briefingKicker } from "./story/stage-label";
import { stageWhy } from "./story/stage-why";
import { stageWin } from "./story/stage-win";
import type Phaser from "phaser";
import type { LayerAt } from "./raid-layers";
import { CHARACTERS, type Fighter, type Snapshot } from "@arena/shared";
import {
  RAID_RITE_PICKS,
  RAID_PINGS,
  isRaider,
  type RaidAttack,
  type RaidPingKind,
  type RaidState,
  type RaidProgress,
} from "../../../packages/shared/src/raid";
import { t } from "./i18n";
import {
  attackName,
  attackTip,
  raidBossTitle,
  raidChapterLine,
  raidPerk,
  raidPing,
  riteName,
  traitName,
  traitText,
} from "./raid-words";
import { raidGuideBossFor } from "./raid-guide-art";
import { spireOverlay } from "./spire-ui";
import { drawSpireCourt } from "./spire-battle";
import { raidBriefingGuide } from "./raid-briefing";
import { SOLO_NO_REVIVE, soloRevives } from "./raid-solo";
import {
  raidRiteChoices,
  raidRiteDetails,
  riteDisplayOrder,
  bindRaidRiteDetails,
} from "./raid-rite-cards";
import { drawRaidBoss } from "./raid-boss-art";
import {
  drawLagoon,
  drawTideAttacks,
  drawTidewyrm,
  drawTidewyrmWarning,
} from "./raid-tidewyrm-art";
import {
  drawGloomshade,
  drawGloomshadeWarning,
  drawLanternYard,
} from "./raid-gloomshade-art";
import {
  setOverlayMarks,
  setOverlayMarkup,
  LIVE_COUNTDOWN,
  LIVE_NUMBER,
  fillLiveSeconds,
  fillLiveCountdown,
  fillLiveNumber,
} from "./overlay";

/** The highest a Shared Meteor's pips are drawn (world y): above it, off the court. */
const SHARE_PIPS_TOP = 40;
const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const time = (s: number) =>
  `${Math.floor(s / 60)}:${Math.floor(s % 60)
    .toString()
    .padStart(2, "0")}`;
export { portraitAvatar } from "./portraits";
/** The result whose saved progress was already fetched, per overlay. */
const resultProgress = new WeakMap<HTMLElement, string>();
/**
 * The boss's name over its briefing, with the run's trait ("Ancient
 * Cragmuff"). A story stage's Keeper has none, but in an Encore.
 */
const briefingTitle = (r: RaidState) =>
  r.trait
    ? t("raid.brief.name", {
        trait: traitName(r.trait),
        boss: raidBossTitle(r),
      })
    : raidBossTitle(r);
/** The briefing's closed notes: the trait, each fighter's trick, the signals. */
function briefingExtra(s: Snapshot, myId: string, signals: string) {
  const { trait, partySize } = s.raid!;
  const notes =
    (trait
      ? `<p><b>${escape(traitName(trait))}</b> · ${escape(traitText(trait))}</p>`
      : "") +
    perkLines(s, myId) +
    (partySize > 1
      ? `<p class="raid-signals">${t("raid.brief.signals", { signals })}</p>`
      : "");
  return (
    notes &&
    `<details class="rc-extra" id="raid-briefing-extra"><summary>${escape(t("raid.brief.extra"))}</summary>${notes}</details>`
  );
}

export function renderRaidUI(
  state: Snapshot,
  me: Fighter,
  request: (event: string, data?: unknown) => Promise<unknown>,
  loadProgress?: () => Promise<RaidProgress>,
  journey?: Journey,
  arena?: ArenaLoad,
) {
  const r = state.raid!;
  document.body.classList.toggle(
    "raid-downed",
    state.phase === "playing" && me.hp <= 0,
  );
  if (state.phase !== "playing") {
    const banner = document.getElementById("spectate");
    if (banner) setHudHidden(banner, true);
  }
  let hud = document.getElementById("raid-hud");
  if (!hud) {
    hud = document.createElement("div");
    hud.id = "raid-hud";
    document.getElementById("battle")!.prepend(hud);
  }
  // Each fighter's health is on its overhead nameplate, and who is targeted,
  // sealed or down is told in the callout and on the court, so the HUD shows
  // the boss only.
  raidControls(state, me, request);
  if (paintRaidHud(hud, raidHudView(state, me))) watchCallout(hud);
  paintRaidParty(state, me);
  const overlay = document.getElementById("arena-overlay")!;
  // Fetch saved progress once per result: the caller refreshes frame stars
  // and turns over newly earned reward cards from it.
  if (
    state.phase === "finished" &&
    r.rewardStatus === "saved" &&
    loadProgress
  ) {
    const id = `${me.id}:${r.resultId ?? r.seed}`;
    if (resultProgress.get(overlay) !== id) {
      resultProgress.set(overlay, id);
      void loadProgress().catch(() => {});
    }
  } else resultProgress.delete(overlay);
  // Nothing over the court in play, nor while it shows how the fight ended.
  if (state.phase === "playing" || knockoutPaused()) {
    setOverlayMarks(overlay, {});
    setOverlayMarkup(overlay, "");
    overlay.style.pointerEvents = "none";
    const banner = document.getElementById("spectate")!;
    const down = state.phase === "playing" && me.hp <= 0;
    setHudHidden(banner, !down);
    if (down) setHudMarkup(banner, downedCard(state, me.id));
    return;
  }
  // A story Keeper's own results (story/story-results.ts).
  if (state.phase === "finished" && state.story)
    return renderStoryResults(overlay, state, me);
  overlay.style.pointerEvents = "auto";
  let title = "",
    body = "",
    actions = "";
  // A Spire climb: its own briefing, blessing cards and results (a story
  // stage in a Spire room: its own briefing).
  const spire = r.spire
    ? (storyFloorCard(state, me) ?? spireOverlay(state, me))
    : undefined;
  const kicker =
    spire?.kicker ??
    (state.story
      ? briefingKicker(state.story.stageId, state.story.encore)
      : t("raid.brief.kicker"));
  if (state.phase === "briefing" && arena?.auto) {
    // A solo start, its tips already read in the start's confirm: only the
    // arena loading, then straight into the fight.
    title = spire ? spire.title : briefingTitle(r);
    body = `<p class="rc-solo-start">${escape(t("raid.brief.soloStart"))}</p>`;
    actions = uiActions(
      uiButton(
        arena.loading
          ? t("raid.brief.loading", {
              percent: Math.round(arena.progress * 100),
            })
          : t("raid.brief.starting"),
        { kind: "primary", disabled: true, attrs: { id: "raid-solo-start" } },
      ),
    );
  } else if (spire) ({ title, body, actions } = spire);
  else if (state.phase === "briefing") {
    title = briefingTitle(r);
    const signals = (Object.keys(RAID_PINGS) as RaidPingKind[])
      .map((k) => `<b>${RAID_PINGS[k].key}</b> ${escape(raidPing(k, r.boss))}`)
      .join(" · ");
    body = `<div class="rc-body" tabindex="0" role="region" aria-label="${escape(t("raid.brief.instructions"))}">${stageWhy(state.story?.stageId)}${raidBriefingGuide(r.boss, me.character, r.partySize === 1, stageWin(state.story?.stageId))}${briefingExtra(state, me.id, signals)}</div>`;
    actions = `<p class="ui-note rc-meta">${escape(t(r.partySize === 1 ? (soloRevives(r.boss, r.variant) ? "raid.brief.meta.soloRevive" : "raid.brief.meta.solo") : "raid.brief.meta.team"))}</p>${r.partySize === 1 && !soloRevives(r.boss, r.variant) ? `<p class="raid-solo-warning" role="note">${escape(SOLO_NO_REVIVE)}</p>` : ""}${uiActions(readyButton(t("raid.brief.ready"), t("raid.brief.readyLabel")))}`;
  } else if (state.phase === "countdown") {
    title = LIVE_COUNTDOWN;
    body = `<p>${escape(raidChapterLine(r).objective)}</p>`;
  } else if (state.phase === "paused") {
    title = t("raid.paused.title");
    body = `<p>${escape(t("raid.paused.text"))}</p>`;
  } else if (state.phase === "finished") {
    // A story Keeper's phase ends on its own line ("Cragmuff sits down."),
    // not on a raid's "defeated" (story/keeper-phase.ts).
    title =
      r.result === "victory"
        ? // Only a known story line (our own words): the title is markup.
          keeperHolding(r) && storyLineKey(r.message ?? "")
          ? storyLine(r.message)
          : t("raid.result.won", { boss: raidBossTitle(r) })
        : t(`raid.result.lost.${r.boss}`);
    const heroes = state.players.filter((p) => isRaider(p) && !p.out);
    const readyCount = heroes.filter((p) => p.ready).length;
    const retryWait = me.ready || !heroes.every((p) => p.connected);
    actions = `<p class="ui-note rc-meta">${escape(heroes.length === 1 ? t("raid.result.soloAgain") : t("raid.result.teamAgain", { n: readyCount, all: heroes.length }))}</p>${uiActions(
      uiButton(t("raid.result.exit"), {
        kind: "danger",
        icon: "home",
        attrs: { id: "raid-exit" },
      }),
      uiButton(t("raid.result.change"), {
        icon: "swap",
        attrs: {
          id: "raid-lobby",
          "aria-label": t("raid.result.changeLabel"),
          title: t("raid.result.changeLabel"),
        },
      }),
      uiButton(me.ready ? t("raid.result.waiting") : t("raid.result.again"), {
        kind: "primary",
        icon: me.ready ? undefined : "again",
        disabled: retryWait,
        attrs: {
          id: "raid-retry",
          "aria-label": me.ready
            ? t("raid.result.waitingLabel")
            : t("raid.result.again"),
        },
      }),
    )}`;
    // Saved state and the retry count share one bar under the scoreboard;
    // the next milestone lives in the Raid Hub (the reward reveal still runs).
    const saved =
      r.result === "victory"
        ? r.rewardStatus === "saved"
          ? t("raid.result.saved")
          : r.rewardStatus === "unavailable"
            ? t("raid.result.unsaved")
            : t("raid.result.saving")
        : r.rewardStatus === "saved"
          ? t(`raid.result.savedStats.${r.boss}`)
          : "";
    body = `<div class="rc-summary"><span class="rc-art" aria-hidden="true"><svg viewBox="-65 -65 130 115">${raidGuideBossFor(r.boss)}</svg></span><div class="rc-stats"><span class="rc-stat"><b class="ui-num">${time(r.elapsed)}</b><small>${escape(r.result === "victory" ? t("raid.result.clearTime") : t("raid.result.survived"))}</small></span><span class="rc-stat"><b class="ui-num">${r.revives}</b><small>${escape(t("raid.result.revives"))}</small></span><span class="rc-stat"><b class="ui-num">${r.downs}</b><small>${escape(t("raid.result.downs"))}</small></span></div></div>${raidContributions(state, me.id)}${saved ? `<p class="rc-save${r.rewardStatus === "saved" ? " is-saved" : r.rewardStatus === "unavailable" ? " is-error" : ""}" role="status">${escape(saved)}</p>` : ""}${r.result === "victory" ? "" : `<p class="rc-tip">${escape(defeatTip(state))}</p>`}${!heroes.every((p) => p.connected) ? `<p class="rc-tip">${escape(t("raid.result.disconnected"))}</p>` : ""}`;
  }
  if (state.phase === "finished" && !spire)
    body += resultXp(
      journey,
      r.resultId ? `raid:${r.resultId}` : undefined,
      state.activityStatus,
      state.activityEligible?.includes(me.id) ?? true,
    );
  const previousCard = overlay.querySelector<HTMLElement>(
    ".raid-overlay, .rc-card, .rites-screen",
  );
  const guideExpanded =
    overlay.querySelector<HTMLDetailsElement>("#raid-briefing-extra")?.open ??
    false;
  const previousScroller =
    overlay.querySelector<HTMLElement>(".rc-body") ??
    overlay.querySelector<HTMLElement>(".panel-scroll") ??
    overlay.querySelector<HTMLElement>(".rites-screen > .raid-rite-options") ??
    previousCard;
  const scrollTop =
    overlay.dataset.raidPhase === state.phase
      ? (previousScroller?.scrollTop ?? 0)
      : 0;
  const active = document.activeElement;
  const focusId = active && previousCard?.contains(active) ? active.id : "";
  // The briefing and the results use the hub's shared panel, tags and
  // buttons (UI remodel step 5); the rites, countdown and pause keep the
  // match's own card.
  const shared = state.phase === "briefing" || state.phase === "finished";
  // The rites take the whole screen, as the countdown does
  // (screens/raid-rites.css); so do the Spire's blessings (spire-ui.ts).
  const rites =
    state.phase === "intermission" && (!spire || spire.screen !== undefined);
  // Every mark at once (overlay.ts setOverlayMarks, which says why): what
  // a PvP match left on the overlay goes, and what the raid sets here goes
  // when a PvP match writes its own.
  setOverlayMarks(overlay, {
    // (And body's raid-rites-open with it: the HUD steps aside.)
    "is-rites": rites,
    // The countdown (3, 2, 1) is the PvP one, raids and the Spire alike:
    // the whole screen, one big number, no card (style.css, .is-countdown).
    "is-countdown": state.phase === "countdown",
    // The briefing ("I'm ready") and the results take the whole screen in
    // the PvP Reveal's style, raids and the Spire alike (match-sheet.css):
    // every mode opens and ends the same way (owner, 22 Nov 2026).
    "is-sheet": shared,
    // A clear: the results wait for the boss's collapse (style.css). The
    // mark stays while the results show, so the wait never starts again
    // when the reward status updates.
    "raid-victory-reveal": r.result === "victory" && state.phase === "finished",
  });
  const replaced = setOverlayMarkup(
    overlay,
    rites
      ? (spire?.screen ?? ritesScreen(state, me, kicker))
      : shared
        ? `<div class="ui rc-card ${state.phase === "finished" ? `is-results ${r.result === "victory" ? "is-victory" : "is-defeat"}` : `is-briefing${state.story ? " is-story" : ""}`}" role="dialog" aria-label="${escape(title)}"><header class="rc-head"><span class="ui-kicker">${escape(kicker)}</span><h2 class="ui-title">${title}</h2></header>${state.phase === "finished" ? `<div class="rc-body panel-scroll" tabindex="0" role="region" aria-label="${escape(t("raid.result.details"))}">${body}</div>` : body}<footer class="rc-foot">${actions}</footer></div>`
        : `<div class="overlay-card raid-overlay${state.phase === "intermission" ? " raid-draft action-overlay" : state.phase === "countdown" ? " countdown-card" : ""}"><span class="eyebrow">${escape(kicker)}</span><h2>${title}</h2>${actions ? `<div class="panel-scroll" tabindex="0" role="region" aria-label="${escape(t("raid.result.details"))}">${body}</div><div class="panel-actions">${actions}</div>` : body}</div>`,
    undefined,
    // Picking a rite redraws the same panel: it doesn't pop in again.
    `raid:${state.phase}`,
  );
  overlay.dataset.raidPhase = state.phase;
  const card = overlay.querySelector<HTMLElement>(
    ".raid-overlay, .rc-card, .rites-screen",
  );
  // Leave native touch scrolling alone while snapshots keep the same DOM.
  const scroller =
    overlay.querySelector<HTMLElement>(".rc-body") ??
    overlay.querySelector<HTMLElement>(".panel-scroll") ??
    overlay.querySelector<HTMLElement>(".rites-screen > .raid-rite-options") ??
    card;
  if (replaced && guideExpanded) {
    const extra = overlay.querySelector<HTMLDetailsElement>(
      "#raid-briefing-extra",
    );
    if (extra) extra.open = true;
  }
  if (replaced && scroller) scroller.scrollTop = scrollTop;
  if (replaced && focusId) {
    const button = document.getElementById(focusId);
    if (button && card?.contains(button) && !button.hasAttribute("disabled"))
      button.focus({ preventScroll: true });
  }
  const builds = overlay.querySelector<HTMLElement>(".raid-team-builds");
  if (builds)
    setOverlayMarkup(
      builds,
      state.players
        .filter((p) => isRaider(p) && !p.out)
        .map(
          (p) =>
            `<div><b>${escape(p.name)}</b><span>${escape((r.rites[p.id] ?? []).map((id) => riteName(id)).join(" · ") || t("raid.rites.choosing"))}${r.offers[p.id]?.length && r.rites[p.id]?.length ? ` · ${escape(t("raid.rites.stillChoosing"))}` : ""}</span></div>`,
        )
        .join(""),
    );
  fillLiveSeconds(overlay, state.remaining);
  // The ready button, in its slot (the briefing isn't built again for it).
  fillReadyButton(overlay, state.instructionsReady.includes(me.id), arena);
  if (state.phase === "countdown") fillLiveCountdown(overlay, state.remaining);
  if (rites) fillLiveNumber(overlay, state.remaining);
  overlay
    .querySelector(".raid-choice-timer")
    ?.classList.toggle("is-urgent", state.remaining <= 5);
  bindRaidRiteDetails(overlay);
  const ready = overlay.querySelector<HTMLButtonElement>("#raid-instructions");
  if (ready) ready.onclick = () => void sayReady();
  for (const b of Array.from(
    overlay.querySelectorAll<HTMLButtonElement>("[data-raid-rite]"),
  ))
    b.onclick = () => void request("rite", { id: b.dataset.raidRite });
  const retry = overlay.querySelector<HTMLButtonElement>("#raid-retry");
  if (retry) retry.onclick = () => void request("rematch");
  const lobby = overlay.querySelector<HTMLButtonElement>("#raid-lobby");
  if (lobby) lobby.onclick = () => void request("lobby");
}
/**
 * Watching a raid: the boss's bar and cue, and every raider's health in the
 * party list, as a raider sees them but for no one in particular (cues name
 * whoever is targeted instead of saying "you"). The overlays between fights
 * are the watcher's own (main.ts, renderWatchOverlay).
 */
export function renderRaidWatchHud(state: Snapshot) {
  const nobody = { id: "" } as Fighter;
  let hud = document.getElementById("raid-hud");
  if (!hud) {
    hud = document.createElement("div");
    hud.id = "raid-hud";
    document.getElementById("battle")!.prepend(hud);
  }
  if (paintRaidHud(hud, raidHudView(state, nobody))) watchCallout(hud);
  paintRaidParty(state, nobody);
}
/**
 * The rites choice over the whole screen (screens/raid-rites.css): the
 * title with a pip per pick, the seconds as one big number, six rite tiles,
 * and the rite details and the team's rites as links under them.
 */
function ritesScreen(state: Snapshot, me: Fighter, kicker: string) {
  const r = state.raid!;
  const offers = r.offers[me.id] ?? [];
  const mine = r.rites[me.id] ?? [];
  const order = riteDisplayOrder(offers, mine);
  const picked = Math.min(RAID_RITE_PICKS, mine.length);
  const pips = Array.from(
    { length: RAID_RITE_PICKS },
    (_, i) => `<i${i < picked ? ' class="on"' : ""}></i>`,
  ).join("");
  const team = escape(t("raid.rites.team"));
  return `<div class="rites-screen" role="dialog" aria-label="${escape(t("raid.rites.label", { n: RAID_RITE_PICKS, picked }))}"><header class="rites-head"><div class="rites-lead"><span class="rites-kicker">${escape(t("raid.rites.kicker", { kicker, n: r.phase }))}</span><h2 class="rites-title">${escape(t("raid.rites.choose", { n: RAID_RITE_PICKS }))} <span class="rites-pips" aria-hidden="true">${pips}</span></h2><p class="rites-objective">${escape(raidChapterLine(r).detail)}</p></div><span class="raid-choice-timer" role="timer" aria-label="${escape(t("raid.rites.timer"))}">${LIVE_NUMBER}</span></header><div class="raid-rite-options">${raidRiteChoices(order, mine, !offers.length)}</div><footer class="rites-foot">${offers.length ? "" : `<span class="raid-rite-locked">${escape(t("raid.rites.locked"))}</span>`}${raidRiteDetails(order)}<details class="raid-team-summary"><summary>${team}</summary><div class="raid-team-builds" aria-label="${team}"></div></details></footer></div>`;
}
/** A small magma vent on the floor (a triangle in a dark notch). */
function drawVent(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  color: number,
) {
  g.fillStyle(0x2a130a, 0.9).fillTriangle(
    x - 11,
    y + 9,
    x,
    y - 13,
    x + 11,
    y + 9,
  );
  g.fillStyle(color, 1).fillTriangle(x - 7, y + 6, x, y - 8, x + 7, y + 6);
}
export type DrawnAt = (id: string) => { x: number; y: number } | undefined;
export function drawRaidArena(
  g: Phaser.GameObjects.Graphics,
  state: Snapshot,
  reduced = false,
  clock = performance.now() / 1000,
  /**
   * Layers that sort with the fighters: `boss` for the boss (its depth is set
   * by the scene from where it stands), `at` for standing scenery (posts,
   * lanterns, braziers, mirrors) and for bosses with several bodies. On the
   * Coliseum court (`court`) broken pillars are rubble drawn by the scene.
   */
  layers?: {
    boss: Phaser.GameObjects.Graphics;
    at: LayerAt;
    court: boolean;
    /** Where each raider is drawn (your own predicted, the others
     * smoothed): what follows a raider (curses) goes there, not to the
     * server's last position, which runs ~60 px behind you as you move. */
    drawnAt?: DrawnAt;
    /** The player's own fighter (its id): kept in sight. */
    me?: string;
  },
) {
  const r = state.raid;
  if (!r) return;
  const at = layers?.at;
  const tide = r.boss === "tidewyrm",
    gloom = r.boss === "gloomshade",
    dream = r.boss === "somnara";
  if (r.spire) drawSpireCourt(g, state, reduced);
  // (The Spire's wave and elite floors in a raid's zone: its own court; the
  // raid's arena and its boss's body are the boss floor's.)
  const bossCourt = !r.spire || r.spire.kind === "boss";
  // The Conductor Ring is floor 70's; floor 65's captain borrows only
  // Polarity: its pad and marks on the Spire's court.
  if (r.boss === "storm-twins")
    if (bossCourt) drawConductorRing(g, state, reduced, at, clock);
    else drawPolarityPieces(g, state, reduced, clock);
  if (r.boss === "emberwing" && bossCourt)
    drawSkyTerrace(g, state, reduced, at);
  if (r.boss === "prismatail" && bossCourt)
    drawSunAtrium(g, state, reduced, at, clock);
  // (The Spire's wave and elite floors in Snoozaku's zone: its court, no deck.)
  if (dream && (!r.spire || r.spire.kind === "boss"))
    drawCloudDeck(g, state, reduced, clock);
  if (tide) drawLagoon(g, state, reduced, clock);
  // (The Spire's wave and elite floors in Inkpurr's zone: its court, no yard.)
  if (gloom && (!r.spire || r.spire.kind === "boss"))
    drawLanternYard(g, state, reduced, at, clock, layers?.drawnAt);
  for (const w of r.warnings) {
    if (r.boss === "storm-twins" && drawStormWarning(g, state, w)) continue;
    if (r.boss === "emberwing" && drawEmberwingWarning(g, state, w)) continue;
    if (r.boss === "prismatail" && drawPrismatailWarning(g, state, w)) continue;
    if (dream && drawSomnaraWarning(g, state, w, reduced)) continue;
    if (tide && drawTidewyrmWarning(g, state, w, reduced)) continue;
    if (gloom && drawGloomshadeWarning(g, state, w, reduced)) continue;
    const pulse = reduced ? 1 : 0.86 + Math.sin(state.time * 8) * 0.14;
    const danger = 0xff4059,
      edge = 0xff8c99;
    if (w.kind === "charge" || w.kind === "avalanche") {
      const target = state.players.find((p) => p.id === w.targetId && p.hp > 0);
      const locked = w.lockAt !== undefined && state.time >= w.lockAt;
      if (target) {
        const color = locked ? 0xff4059 : 0xffd982;
        g.lineStyle(3, color, 1).strokeCircle(target.x, target.y - 75, 16);
        g.lineStyle(3, color, 1)
          .lineBetween(
            target.x - 23,
            target.y - 75,
            target.x + 23,
            target.y - 75,
          )
          .lineBetween(target.x, target.y - 98, target.x, target.y - 52);
        if (locked)
          g.fillStyle(color, 1).fillCircle(target.x, target.y - 75, 5);
      }
      const dx = w.tx - w.x,
        dy = w.ty - w.y;
      const length = Math.hypot(dx, dy) || 1;
      const ux = dx / length,
        uy = dy / length;
      const nx = -uy * w.radius,
        ny = ux * w.radius;
      g.lineStyle(w.radius * 2, danger, 0.2 * pulse).lineBetween(
        w.x,
        w.y,
        w.tx,
        w.ty,
      );
      // Exact lane edges and chevrons remain legible without color perception.
      g.lineStyle(3, danger, 1)
        .lineBetween(w.x + nx, w.y + ny, w.tx + nx, w.ty + ny)
        .lineBetween(w.x - nx, w.y - ny, w.tx - nx, w.ty - ny);
      const flow = reduced ? 0 : (state.time * 85) % 90;
      for (let distance = 24 + flow; distance < length - 12; distance += 90) {
        const cx = w.x + ux * distance,
          cy = w.y + uy * distance;
        g.lineStyle(3, edge, 0.95)
          .lineBetween(
            cx - ux * 13 - uy * 15,
            cy - uy * 13 + ux * 15,
            cx + ux * 9,
            cy + uy * 9,
          )
          .lineBetween(
            cx + ux * 9,
            cy + uy * 9,
            cx - ux * 13 + uy * 15,
            cy - uy * 13 - ux * 15,
          );
      }
      // An avalanche will split its lane: magma vents mark the line to come.
      if (w.kind === "avalanche")
        for (let distance = 60; distance < length - 30; distance += 120)
          drawVent(g, w.x + ux * distance, w.y + uy * distance, 0xff8a3d);
    } else if (w.kind === "fissure") {
      // The magma line: exact edges, vents along it (shape, not only colour).
      const lava = 0xff8a3d;
      const dx = w.tx - w.x,
        dy = w.ty - w.y,
        length = Math.hypot(dx, dy) || 1,
        half = (w.width ?? w.radius * 2) / 2;
      const nx = (-dy / length) * half,
        ny = (dx / length) * half;
      g.lineStyle(half * 2, lava, 0.2 * pulse).lineBetween(
        w.x,
        w.y,
        w.tx,
        w.ty,
      );
      g.lineStyle(4, lava, 1)
        .lineBetween(w.x + nx, w.y + ny, w.tx + nx, w.ty + ny)
        .lineBetween(w.x - nx, w.y - ny, w.tx - nx, w.ty - ny);
      for (let distance = 40; distance < length - 20; distance += 110)
        drawVent(
          g,
          w.x + (dx / length) * distance,
          w.y + (dy / length) * distance,
          0xffc46b,
        );
    } else if (w.kind === "twin-slam") {
      // A ring like the slam's, with dots for its order (1, then 2).
      g.fillStyle(danger, 0.18 * pulse).fillCircle(w.x, w.y, w.radius);
      g.lineStyle(4, danger, 1).strokeCircle(w.x, w.y, w.radius);
      g.lineStyle(1, edge, 0.9).strokeCircle(
        w.x,
        w.y,
        Math.max(0, w.radius - 7),
      );
      const order = w.chain === 1 ? 2 : 1;
      for (let i = 0; i < order; i++) {
        const x = w.x + (i - (order - 1) / 2) * 22;
        g.fillStyle(0x2a0d12, 1).fillCircle(x, w.y - w.radius - 16, 9);
        g.fillStyle(0xffd1d6, 1).fillCircle(x, w.y - w.radius - 16, 6);
      }
    } else if (w.kind === "volley") {
      // A cone of stones: exact edges plus stone ticks along the arc.
      const aim = Math.atan2(w.ty - w.y, w.tx - w.x),
        spread = w.spread ?? 0.45;
      g.fillStyle(danger, 0.16 * pulse)
        .slice(w.x, w.y, w.radius, aim - spread, aim + spread, false)
        .fillPath();
      g.lineStyle(4, danger, 1)
        .slice(w.x, w.y, w.radius, aim - spread, aim + spread, false)
        .strokePath();
      for (let i = -2; i <= 2; i++) {
        const a = aim + (spread * i) / 2.5;
        const rr = w.radius - 30;
        g.fillStyle(edge, 0.95).fillCircle(
          w.x + Math.cos(a) * rr,
          w.y + Math.sin(a) * rr,
          6,
        );
      }
    } else if (w.kind === "share") {
      // Shared meteor: gold while it follows (gather!), red once it locks.
      const locked = w.lockAt !== undefined && state.time >= w.lockAt;
      const solo = w.lockAt !== undefined;
      const gold = locked ? danger : 0xffd65b;
      g.fillStyle(gold, 0.16 * pulse).fillCircle(w.x, w.y, w.radius);
      g.lineStyle(4, gold, 1).strokeCircle(w.x, w.y, w.radius);
      if (!solo) {
        // Inward arrows: come here.
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2 + Math.PI / 4;
          const ox = w.x + Math.cos(a) * (w.radius + 26),
            oy = w.y + Math.sin(a) * (w.radius + 26);
          const ix = w.x + Math.cos(a) * (w.radius + 8),
            iy = w.y + Math.sin(a) * (w.radius + 8);
          g.lineStyle(3, 0xffd65b, 1).lineBetween(ox, oy, ix, iy);
          g.fillStyle(0xffd65b, 1).fillTriangle(
            ix,
            iy,
            ix + Math.cos(a + 0.5) * 10,
            iy + Math.sin(a + 0.5) * 10,
            ix + Math.cos(a - 0.5) * 10,
            iy + Math.sin(a - 0.5) * 10,
          );
        }
        // One pip per raider standing in it (up to four); a story
        // Keeper's phase circle lights the boss's own too.
        // Over the circle; inside its bottom edge when over it is off the
        // court (a story Keeper's circle against the north wall).
        const lit = sharePipsLit(r, w),
          over = w.y - w.radius - 16,
          pipY = over >= SHARE_PIPS_TOP ? over : w.y + w.radius - 22;
        for (let i = 0; i < 4; i++)
          g.fillStyle(i < lit ? 0xffd65b : 0x3a3020, 1).fillCircle(
            w.x - 27 + i * 18,
            pipY,
            6,
          );
      } else if (locked)
        g.lineStyle(3, edge, 1)
          .lineBetween(w.x - 10, w.y - 10, w.x + 10, w.y + 10)
          .lineBetween(w.x + 10, w.y - 10, w.x - 10, w.y + 10);
    } else if (w.kind === "eruption") {
      // Orange vents, with a dot for each eruption still to come.
      const lava = 0xff8a3d;
      g.fillStyle(lava, 0.2 * pulse).fillCircle(w.x, w.y, w.radius);
      g.lineStyle(4, lava, 1).strokeCircle(w.x, w.y, w.radius);
      g.fillStyle(0xffc46b, 1).fillTriangle(
        w.x - 9,
        w.y + 8,
        w.x,
        w.y - 12,
        w.x + 9,
        w.y + 8,
      );
      for (let i = 0; i < (w.chain ?? 1) - 1; i++)
        g.fillStyle(lava, 1).fillCircle(
          w.x - 8 + i * 16,
          w.y + w.radius + 14,
          5,
        );
    } else {
      // Keep the boundary fixed at the server's damage radius; pulse opacity only.
      g.fillStyle(danger, 0.18 * pulse).fillCircle(w.x, w.y, w.radius);
      g.lineStyle(4, danger, 1).strokeCircle(w.x, w.y, w.radius);
      g.lineStyle(1, edge, 0.9).strokeCircle(
        w.x,
        w.y,
        Math.max(0, w.radius - 7),
      );
      g.lineStyle(3, edge, 1)
        .lineBetween(w.x - 8, w.y - 8, w.x + 8, w.y + 8)
        .lineBetween(w.x + 8, w.y - 8, w.x - 8, w.y + 8);
    }
    if (w.startedAt !== undefined) {
      const duration = Math.max(0.01, w.at - w.startedAt);
      const progress = Math.max(
        0,
        Math.min(1, (state.time - w.startedAt) / duration),
      );
      if (w.kind === "volley") {
        const aim = Math.atan2(w.ty - w.y, w.tx - w.x);
        g.lineStyle(5, 0xffd1d6, 0.95)
          .beginPath()
          .arc(
            w.x,
            w.y,
            w.radius * progress,
            aim - (w.spread ?? 0.45),
            aim + (w.spread ?? 0.45),
            false,
          )
          .strokePath();
      } else if (
        w.kind === "charge" ||
        w.kind === "avalanche" ||
        w.kind === "fissure"
      ) {
        // A growing center stripe shows time remaining alongside the flowing arrows.
        g.lineStyle(5, edge, 0.65).lineBetween(
          w.x,
          w.y,
          w.x + (w.tx - w.x) * progress,
          w.y + (w.ty - w.y) * progress,
        );
      } else if (progress > 0) {
        g.lineStyle(5, 0xffd1d6, 0.95)
          .beginPath()
          .arc(
            w.x,
            w.y,
            Math.max(0, w.radius - 12),
            -Math.PI / 2,
            -Math.PI / 2 + progress * Math.PI * 2,
            false,
          )
          .strokePath();
      }
    }
  }
  if (tide) drawTideAttacks(g, state, reduced);
  for (const w of r.wards)
    g.lineStyle(3, 0x8beed2, 0.7).strokeCircle(w.x, w.y, 130);
  for (const p of state.players)
    if (r.downed[p.id]) {
      g.fillStyle(0x102d29, 0.95).fillCircle(p.x, p.y - 60, 20);
      g.lineStyle(5, 0x7dffb0, 1)
        .lineBetween(p.x - 10, p.y - 60, p.x + 10, p.y - 60)
        .lineBetween(p.x, p.y - 70, p.x, p.y - 50);
      g.lineStyle(4, 0x7dffb0, 0.7).strokeCircle(p.x, p.y, 70);
      g.lineStyle(7, 0x7dffb0, 1)
        .beginPath()
        .arc(
          p.x,
          p.y,
          74,
          -Math.PI / 2,
          -Math.PI / 2 + Math.max(0.01, r.downed[p.id].progress) * Math.PI * 2,
          false,
        )
        .strokePath();
    }
  for (const p of r.pillars)
    if (p.broken && !layers?.court) {
      g.fillStyle(0x21334e, 0.98).fillRoundedRect(
        p.x - 52,
        p.y - 72,
        104,
        144,
        12,
      );
      for (let i = 0; i < 5; i++)
        g.fillStyle(i % 2 ? 0x76859b : 0x485b75).fillTriangle(
          p.x - 40 + i * 16,
          p.y + 18,
          p.x - 28 + i * 16,
          p.y - 2 - (i % 2) * 10,
          p.x - 13 + i * 16,
          p.y + 25,
        );
    }
  if (r.closingRadius)
    g.lineStyle(6, 0xef6e7e, 0.7).strokeCircle(800, 450, r.closingRadius);
  // Team signals over raiders' heads.
  for (const ping of r.pings ?? []) {
    const p = state.players.find((q) => q.id === ping.playerId);
    if (!p || ping.until <= state.time) continue;
    const y = p.y - 112,
      bob = reduced ? 0 : Math.sin(state.time * 6) * 3;
    const color =
      ping.kind === "stack"
        ? 0xffd65b
        : ping.kind === "revive"
          ? 0x7dffb0
          : 0xffa94d;
    g.fillStyle(0x0c1b32, 0.92).fillCircle(p.x, y + bob, 18);
    g.lineStyle(3, color, 1).strokeCircle(p.x, y + bob, 18);
    if (ping.kind === "stack") {
      g.lineStyle(3, color, 1)
        .lineBetween(p.x, y + bob - 9, p.x, y + bob + 4)
        .lineBetween(p.x - 6, y + bob - 2, p.x, y + bob + 4)
        .lineBetween(p.x + 6, y + bob - 2, p.x, y + bob + 4)
        .lineBetween(p.x - 9, y + bob + 9, p.x + 9, y + bob + 9);
      // A ring on the ground: "here".
      g.lineStyle(2, color, 0.7).strokeEllipse(p.x, p.y + 14, 90, 34);
    } else if (ping.kind === "revive")
      g.lineStyle(4, color, 1)
        .lineBetween(p.x - 8, y + bob, p.x + 8, y + bob)
        .lineBetween(p.x, y + bob - 8, p.x, y + bob + 8);
    else {
      g.lineStyle(2.5, color, 1).strokeCircle(p.x, y + bob, 8);
      g.fillStyle(color, 1).fillCircle(p.x, y + bob, 3);
    }
  }
  // Single-bodied bosses draw on the boss layer; the twins and Gloomshade's
  // copies each get a layer of their own (their memory stays keyed on g).
  const boss = layers?.boss ?? g;
  drawBossBattleEffects(
    r.boss === "storm-twins" || gloom ? g : boss,
    state,
    reduced,
    clock,
  );
  if (r.boss === "storm-twins")
    return bossCourt ? drawStormTwins(g, state, reduced, clock, at) : [];
  // (An elite captain carries the boss bar there: it is drawn as the
  // champion it is, never as the raid's boss.)
  if (r.boss === "emberwing")
    return bossCourt ? drawEmberwing(boss, state, reduced, clock) : [];
  if (r.boss === "prismatail")
    return bossCourt ? drawPrismatail(boss, state, reduced, clock) : [];
  if (dream) return bossCourt ? drawSomnara(boss, state, reduced, clock) : [];
  return tide
    ? drawTidewyrm(boss, state, reduced, clock)
    : gloom
      ? drawGloomshade(
          g,
          state,
          reduced,
          clock,
          at,
          layers?.me === undefined ? undefined : layers.drawnAt?.(layers.me),
        )
      : drawRaidBoss(boss, state, reduced, clock);
}

/** Why the run was lost, from what downed people most. */
function defeatTip(state: Snapshot) {
  const r = state.raid!;
  const causes = new Map<RaidAttack, number>();
  for (const d of Object.values(r.downed))
    if (d.cause) causes.set(d.cause, (causes.get(d.cause) ?? 0) + 1);
  const worst = [...causes].sort((a, b) => b[1] - a[1])[0]?.[0];
  if (worst)
    return t("raid.tip.attack", {
      attack: attackName(worst),
      tip: attackTip(worst),
    });
  if (r.boss === "storm-twins") return t("raid.tip.storm-twins");
  if (r.boss === "emberwing") return t("raid.tip.emberwing");
  if (r.boss === "prismatail") return t("raid.tip.prismatail");
  if (r.boss === "somnara") return t("raid.tip.somnara");
  const later = Object.values(r.contributions ?? {}).some((c) => c.pillars > 0);
  if (r.boss === "gloomshade")
    return later ? t("raid.tip.gloomshade.later") : t("raid.tip.gloomshade");
  if (r.boss === "tidewyrm")
    return later ? t("raid.tip.tidewyrm.later") : t("raid.tip.tidewyrm");
  return later ? t("raid.tip.grumblecrag.later") : t("raid.tip.grumblecrag");
}
/** "What downed you": the attack and how to avoid it next time. */
export function downedCard(state: Snapshot, myId: string) {
  const r = state.raid!;
  const down = r.downed[myId];
  const percent = Math.max(
    0,
    Math.min(100, Math.round((down?.progress ?? 0) * 100)),
  );
  const head = down?.self
    ? t("raid.down.self")
    : percent > 0
      ? t("raid.down.reviving")
      : t("raid.down.downed");
  const instruction = down?.self
    ? t("raid.down.auto")
    : r.partySize > 1
      ? t("raid.down.crawl")
      : t("raid.down.wait");
  const cause = down?.cause;
  const causeText = cause
    ? t("raid.down.hitBy", { attack: attackName(cause) })
    : r.spire
      ? t("spire.down.cause")
      : r.closingRadius
        ? t("raid.down.ring")
        : "";
  const tip = cause
    ? attackTip(cause)
    : r.spire
      ? t("spire.down.tip")
      : t("raid.down.ringTip");
  return `<div class="raid-revive-head">${menuIcon("motion")}<b>${escape(head)}</b><span>${percent}%</span></div><div class="raid-revive-progress" role="progressbar" aria-label="${escape(t("raid.down.progress"))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}"><i style="width:${percent}%"></i></div><p class="raid-revive-instruction">${escape(instruction)}</p>${causeText ? `<small class="raid-revive-cause" title="${escape(tip)}">${escape(causeText)}</small>` : ""}`;
}
/** What the party's champions can do against this boss. */
function perkLines(state: Snapshot, myId: string) {
  const party = state.players.filter((p) => isRaider(p) && !p.out);
  const lines = party
    .map((p) => {
      const perk = raidPerk(state.raid!.boss, p.character);
      return perk
        ? `<li><b>${escape(t("raid.brief.trick", { who: p.id === myId ? t("raid.brief.you") : p.name, fighter: CHARACTERS[p.character].name }))}</b> — ${escape(t("raid.picks.line", { skill: perk.skill, text: perk.text }))}</li>`
        : "";
    })
    .join("");
  return lines
    ? `<div class="raid-perks"><h3>${escape(t("raid.brief.tricks"))}</h3><ul>${lines}</ul></div>`
    : "";
}
/** Ping buttons (Stack, Revive, Bait) and the bosses' own controls. */
function raidControls(
  state: Snapshot,
  me: Fighter,
  request: (event: string, data?: unknown) => Promise<unknown>,
) {
  // The arena frame holds the game canvas (#game).
  const frame = document.getElementById("game")?.parentElement;
  if (!frame) return;
  renderSomnaraControls(state, me, frame, request);
  renderPrismatailControls(state, me, frame);
  renderStormTargets(state, frame);
  // The team signals (Stack, Revive, Bait…) are in the battle's quick chat
  // (chat/battle-chat.ts); Z, X and C still send them from a keyboard.
}
