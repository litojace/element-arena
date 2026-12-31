import { knockoutPaused } from "./battle/knockout-pause";
import { sayReady } from "./battle/say-ready";
import { setHudHidden, setHudMarkup } from "./hud-dom";
import { drawBossBattleEffects } from "./boss-spell-art";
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
import {
  briefingDesign,
  briefingMarkup,
  closeBriefingScene,
  showBriefingScene,
} from "./briefing/show";
import "./screens/raid-cards.css";
import "./screens/raid-rites.css";
import { paintRaidParty } from "./raid-party";
import { paintRaidHud, raidHudView } from "./raid-hud";
import { paintFloorHud, showsFloorHud } from "./story/floor/floor-hud";
import { watchCallout } from "./battle/callout-cover";
import { sharePipsLit } from "./story/keeper-phase";
import { closeScene } from "./story/story-shot";
import { lastPage } from "./story/finale/last-page";
import { storyFloorCard } from "./story/story-floor-card";
import { renderRaidEnd } from "./battle/raid-match-end";
import type { SpireViewer } from "./spire/viewer";
import { renderStoryEnd } from "./battle/story-match-end";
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
import { spireOverlay } from "./spire-ui";
import { isBossCourt } from "./battle/boss-court";
import { drawSpireCourt } from "./spire-battle";
import { raidBriefingGuide } from "./raid-briefing";
import { foughtAlone, knockoutNote, SOLO_NO_REVIVE } from "./raid-solo";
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
export { portraitAvatar } from "./portraits";
/** The result whose saved progress was already fetched, per overlay. */
const resultProgress = new WeakMap<HTMLElement, string>();
/** The raid's own HUD, or a story floor game's in its place. */
function paintBattleHud(hud: HTMLElement, state: Snapshot, me: Fighter) {
  if (showsFloorHud(state)) paintFloorHud(hud, state);
  else if (paintRaidHud(hud, raidHudView(state, me))) watchCallout(hud);
}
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
  /** What your account knows of the Spire. */
  viewer: SpireViewer = {},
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
  // A scene that opens the room ("Shh") has nothing to count yet.
  document.body.classList.toggle(
    "story-opens",
    closeScene(state.story) === "opening",
  );
  paintBattleHud(hud, state, me);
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
  // (Nor while the finale's last pages are read: its results come after.)
  if (state.phase === "playing" || knockoutPaused() || lastPage.open) {
    setOverlayMarks(overlay, {});
    closeBriefingScene();
    setOverlayMarkup(overlay, "");
    overlay.style.pointerEvents = "none";
    const banner = document.getElementById("spectate")!;
    const down = state.phase === "playing" && me.hp <= 0;
    setHudHidden(banner, !down);
    if (down) setHudMarkup(banner, downedCard(state, me.id));
    return;
  }
  // A story Keeper's own end.
  if (state.phase === "finished" && state.story)
    return renderStoryEnd(overlay, state, me.id, journey);
  if (state.phase === "finished")
    return renderRaidEnd(overlay, state, me.id, journey, viewer);
  overlay.style.pointerEvents = "auto";
  let title = "",
    body = "",
    note = "",
    actions = "";
  // A Spire climb: its own briefing, blessing cards and results (a story
  // stage in a Spire room: its own briefing).
  const spire = r.spire
    ? (storyFloorCard(state, me) ?? spireOverlay(state, me, viewer))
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
  } else if (spire) ({ title, body, note, actions } = spire);
  else if (state.phase === "briefing") {
    title = briefingTitle(r);
    const signals = (Object.keys(RAID_PINGS) as RaidPingKind[])
      .map((k) => `<b>${RAID_PINGS[k].key}</b> ${escape(raidPing(k, r.boss))}`)
      .join(" · ");
    body = `<div class="rc-body" tabindex="0" role="region" aria-label="${escape(t("raid.brief.instructions"))}">${stageWhy(state.story?.stageId)}${raidBriefingGuide(r.boss, me.character, r.partySize === 1, stageWin(state.story?.stageId))}${briefingExtra(state, me.id, signals)}</div>`;
    const knockout = knockoutNote(state);
    note = `<p class="ui-note rc-meta">${escape(t(knockout.meta))}</p>${knockout.warn ? `<p class="raid-solo-warning" role="note">${escape(SOLO_NO_REVIVE)}</p>` : ""}`;
    actions = uiActions(
      readyButton(t("raid.brief.ready"), t("raid.brief.readyLabel")),
    );
  } else if (state.phase === "countdown") {
    title = LIVE_COUNTDOWN;
    body = `<p>${escape(raidChapterLine(r).objective)}</p>`;
  } else if (state.phase === "paused") {
    title = t("raid.paused.title");
    body = `<p>${escape(t("raid.paused.text"))}</p>`;
  }
  const previousCard = overlay.querySelector<HTMLElement>(
    ".raid-overlay, .rc-card, .rites-screen",
  );
  const guideExpanded =
    overlay.querySelector<HTMLDetailsElement>("#raid-briefing-extra")?.open ??
    false;
  const previousScroller =
    overlay.querySelector<HTMLElement>(".rc-body") ??
    overlay.querySelector<HTMLElement>(".panel-scroll") ??
    overlay.querySelector<HTMLElement>(".rites-screen > .choice-cards") ??
    previousCard;
  const scrollTop =
    overlay.dataset.raidPhase === state.phase
      ? (previousScroller?.scrollTop ?? 0)
      : 0;
  const active = document.activeElement;
  const focusId = active && previousCard?.contains(active) ? active.id : "";
  // The briefing uses the hub's shared panel, tags and buttons (UI remodel
  // step 5); the rites, countdown and pause keep the match's own card.
  const shared = state.phase === "briefing";
  const design = shared && !arena?.auto ? briefingDesign() : null;
  if (!design) closeBriefingScene();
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
    // The briefing ("I'm ready") takes the whole screen in the PvP Reveal's
    // style, raids and the Spire alike (match-sheet.css).
    "is-sheet": shared,
  });
  const replaced = setOverlayMarkup(
    overlay,
    rites
      ? (spire?.screen ?? ritesScreen(state, me, kicker))
      : design
        ? briefingMarkup(state, me, design, {
            // A story floor's page says all its card does.
            guide: state.story && r.spire ? "" : body,
            note,
          })
        : shared
          ? `<div class="ui rc-card is-briefing${state.story ? " is-story" : state.raid?.spire?.set ? " is-challenge" : ""}" role="dialog" aria-label="${escape(title)}"><header class="rc-head"><span class="ui-kicker">${escape(kicker)}</span><h2 class="ui-title">${title}</h2></header>${body}<footer class="rc-foot">${note}${actions}</footer></div>`
          : `<div class="overlay-card raid-overlay${state.phase === "intermission" ? " raid-draft action-overlay" : state.phase === "countdown" ? " countdown-card" : ""}">${kicker ? `<span class="eyebrow">${escape(kicker)}</span>` : ""}<h2>${title}</h2>${actions ? `<div class="panel-scroll" tabindex="0" role="region" aria-label="${escape(t("raid.result.details"))}">${body}</div><div class="panel-actions">${actions}</div>` : body}</div>`,
    undefined,
    // Picking a rite redraws the same panel: it doesn't pop in again.
    `raid:${state.phase}`,
  );
  if (design) showBriefingScene(overlay, state, me, design);
  overlay.dataset.raidPhase = state.phase;
  const card = overlay.querySelector<HTMLElement>(
    ".raid-overlay, .rc-card, .rites-screen",
  );
  // Leave native touch scrolling alone while snapshots keep the same DOM.
  const scroller =
    overlay.querySelector<HTMLElement>(".rc-body") ??
    overlay.querySelector<HTMLElement>(".panel-scroll") ??
    overlay.querySelector<HTMLElement>(".rites-screen > .choice-cards") ??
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
  paintBattleHud(hud, state, nobody);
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
  return `<div class="rites-screen is-choice" role="dialog" aria-label="${escape(t("raid.rites.label", { n: RAID_RITE_PICKS, picked }))}"><header class="rites-head"><div class="rites-lead"><span class="rites-kicker">${escape(t("raid.rites.kicker", { kicker, n: r.phase }))}</span><h2 class="rites-title">${escape(t("raid.rites.choose", { n: RAID_RITE_PICKS }))} <span class="rites-pips" aria-hidden="true">${pips}</span></h2><p class="rites-objective">${escape(raidChapterLine(r).detail)}</p></div><span class="raid-choice-timer" role="timer" aria-label="${escape(t("raid.rites.timer"))}">${LIVE_NUMBER}</span></header>${raidRiteChoices(order, mine, !offers.length)}<footer class="rites-foot">${offers.length ? "" : `<span class="raid-rite-locked">${escape(t("raid.rites.locked"))}</span>`}${raidRiteDetails(order)}<details class="raid-team-summary"><summary>${team}</summary><div class="raid-team-builds" aria-label="${team}"></div></details></footer></div>`;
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
  const bossCourt = isBossCourt(r);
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
  if (dream && bossCourt) drawCloudDeck(g, state, reduced, clock);
  if (tide) drawLagoon(g, state, reduced, clock);
  // (The Spire's wave and elite floors in Inkpurr's zone: its court, no yard.)
  if (gloom && bossCourt)
    drawLanternYard(g, state, reduced, at, clock, layers?.drawnAt);
  for (const w of r.warnings) {
    if (r.boss === "storm-twins" && drawStormWarning(g, state, w)) continue;
    if (r.boss === "emberwing" && drawEmberwingWarning(g, state, w)) continue;
    if (r.boss === "prismatail" && drawPrismatailWarning(g, state, w, reduced))
      continue;
    if (dream && drawSomnaraWarning(g, state, w, reduced)) continue;
    if (tide && drawTidewyrmWarning(g, state, w, reduced)) continue;
    if (gloom && drawGloomshadeWarning(g, state, w, reduced)) continue;
    const pulse = reduced ? 1 : 0.86 + Math.sin(state.time * 8) * 0.14;
    const danger = 0xff4059,
      edge = 0xff8c99;
    if (w.kind === "charge" || w.kind === "avalanche") {
      // (Its prey is marked over their name: battle/head-marks/.)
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
  // "Stack on me": a ring on the ground, here. (Each signal's badge is over
  // the raider's name plate: battle/raid-ping-badges.ts.)
  for (const ping of r.pings ?? []) {
    if (ping.kind !== "stack" || ping.until <= state.time) continue;
    const p = state.players.find((q) => q.id === ping.playerId);
    if (p) g.lineStyle(2, 0xffd65b, 0.7).strokeEllipse(p.x, p.y + 14, 90, 34);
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
    : foughtAlone(state)
      ? t("raid.down.wait")
      : t("raid.down.crawl");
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
