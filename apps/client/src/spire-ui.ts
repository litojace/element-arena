/**
 * The Spire's battle overlay cards (raid-ui.ts shows them for a climb): the
 * briefing before the first floor, the blessing cards between floors (the
 * raid rite flow and its "rite" message), and the countdown.
 */
import { CHARACTERS, type Fighter, type Snapshot } from "@arena/shared";
import { readyButton } from "./briefing-ready";
import { isRaider } from "../../../packages/shared/src/raid";
import {
  SPIRE_FLOORS,
  spireEliteFloor,
  spireZoneStart,
  type SpireBlessingId,
  type SpireBlessings,
  type SpireFloor,
} from "../../../packages/shared/src/spire";
import { t } from "./i18n";
import { ascendantOf, floorName, held, nextClimb, zoneOf } from "./spire-climb";
import {
  spireBlessingLine,
  spireBlessingName,
  spireBlessingTag,
  spireBossLead,
  spireBossReads,
  spireEliteName,
  spireGuideTitle,
  spireMechanicBorrowed,
  spireMechanicHint,
  spireRoleName,
  spireZoneName,
} from "./spire-words";
import { menuIcon } from "./menu-icons";
import { raidBriefingGuide } from "./raid-briefing";
import { attackName, attackSummary } from "./raid-words";
import { foughtAlone, soloRevives } from "./raid-solo";
import { LIVE_COUNTDOWN, LIVE_NUMBER, LIVE_SECONDS } from "./overlay";
import {
  challengeOf,
  challengeTitle,
  shownFloor,
} from "./spire/weekly/challenge";
import { nextPrizeIn, nextPrizeMark } from "./spire/prize/next";
import type { SpireViewer } from "./spire/viewer";
import { challengeBriefing, challengeFloor } from "./spire/weekly/briefing";
import {
  blessingPicture,
  isRareBlessing,
  pairLine,
  pairWords,
  rareRibbon,
} from "./spire/rare-card";
import { secondTryCountdown, secondTryRule } from "./spire/second-try";
import { actions } from "./ui/components";
import "./spire-battle.css";

const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

/** Who is climbing: "Solo" or "3 climbers". */
const who = (size: number) =>
  size === 1 ? t("spire.solo") : t("spire.climbers", { n: size });
/** What the Ascendant brings that its raid didn't (the boss floor's briefing). */
const ascendantNew = (f: SpireFloor) => zoneOf(f).ascendantMoves;

/** The briefing's line on the checkpoint after the zone's elite. */
function eliteCheckpointLine(
  s: NonNullable<NonNullable<Snapshot["raid"]>["spire"]>,
) {
  const elite = spireEliteFloor(s.zone);
  if (elite === undefined || s.startFloor > elite || elite >= s.ceiling)
    return "";
  return ` ${t("spire.brief.eliteCheckpoint", { floor: elite, next: elite + 1 })}`;
}

/** What losing a floor costs, after the climb's second try (secondTryRule). */
function lossLine(
  s: NonNullable<NonNullable<Snapshot["raid"]>["spire"]>,
  /** The line of a room without second tries (an older server). */
  without: "spire.brief.defeatEnds" | "spire.brief.defeatRestart",
) {
  // Spent: its own line says the next loss ends the climb.
  if (s.secondTry?.used) return "";
  return t(s.secondTry ? "spire.brief.secondTryRestart" : without, {
    floor: nextClimb(s),
  });
}

/** Who a floor sends: each wave's Echoes and their roles. */
export function spireFloorPlan(f: SpireFloor | undefined) {
  if (!f) return "";
  if (f.kind === "boss")
    return `<ol class="spire-waves spire-new-attacks" aria-label="${t("spire.brief.newAttacks")}">${ascendantNew(
      f,
    )
      .map(
        (k) =>
          `<li><b>${escape(attackName(k))}</b><span>${escape(attackSummary(k))}</span></li>`,
      )
      .join("")}</ol>`;
  if (f.kind === "elite" && f.elite) {
    const id = f.elite.mechanic;
    const captain = t("spire.plan.captainLine", {
      captain: escape(spireEliteName(f.elite)),
      borrowed: `<b>${escape(spireMechanicBorrowed(id))}</b>`,
      hint: escape(spireMechanicHint(id)),
    });
    const escorts = f.elite.escorts
      .map((e) =>
        t("spire.plan.escort", {
          fighter: escape(CHARACTERS[e.character].name),
          role: escape(spireRoleName(e.role)),
        }),
      )
      .join(t("spire.listSep"));
    return `<ol class="spire-waves"><li><b>${t("spire.plan.captain")}</b><span>${captain}</span></li><li><b>${t("spire.plan.halfHealth")}</b><span>${t("spire.plan.escorts", { escorts })}</span></li></ol>`;
  }
  return `<ol class="spire-waves">${f.waves
    .map(
      (w, i) =>
        `<li><b>${t("spire.plan.wave", { n: i + 1 })}</b><span>${w.map((e) => `${escape(CHARACTERS[e.character].name)} <small>${escape(spireRoleName(e.role))}</small>`).join(" · ")}</span></li>`,
    )
    .join("")}</ol>`;
}
/** Who a floor sends, in one line ("Terradon, Tidefin · Pangrove, …"). */
export function spireFloorLine(f: SpireFloor | undefined) {
  if (!f) return "";
  if (f.kind === "boss")
    return ascendantNew(f).length
      ? `${ascendantOf(f)} · ${ascendantNew(f)
          .map(attackName)
          .join(t("spire.listSep"))}`
      : ascendantOf(f);
  if (f.kind === "elite" && f.elite)
    return t("spire.plan.eliteLine", {
      captain: spireEliteName(f.elite),
      borrowed: spireMechanicBorrowed(f.elite.mechanic),
    });
  return f.waves
    .map((w) =>
      w.map((e) => CHARACTERS[e.character].name).join(t("spire.listSep")),
    )
    .join(" · ");
}
/** One blessing card (picked: checked and greyed, like a rite). */
export function spireBlessingCard(
  id: SpireBlessingId,
  hand: SpireBlessings,
  o: { picked?: boolean; locked?: boolean } = {},
) {
  const name = spireBlessingName(id);
  const stacks = hand[id] ?? 0;
  const off = o.picked || o.locked;
  const text = spireBlessingLine(id, stacks);
  const stack =
    stacks > 0
      ? `<i class="spire-stack" aria-label="${escape(t("spire.pick.stackLabel", { n: stacks + 1 }))}">×${stacks + 1}</i>`
      : "";
  const label = t(
    o.picked ? "spire.pick.cardLabelChosen" : "spire.pick.cardLabel",
    { name, text: [text, pairWords(id, hand)?.text].filter(Boolean).join(" ") },
  );
  const kind = `${isRareBlessing(id) ? " is-rare" : ""}${o.picked ? " is-picked" : ""}`;
  return `<button data-raid-rite="${id}" class="secondary spire-blessing-card${kind}"${off ? " disabled" : ""} aria-pressed="${!!o.picked}" title="${escape(text)}" aria-label="${escape(label)}"><span class="raid-rite-icon spire-blessing-badge">${blessingPicture(id)}</span>${rareRibbon(id)}<span class="raid-rite-copy"><b>${escape(name)} ${stack}</b><small>${escape(text)}</small>${pairLine(id, hand)}<small class="spire-blessing-tag">${escape(spireBlessingTag(id))}</small></span>${o.picked ? '<span class="raid-rite-check" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>' : ""}</button>`;
}
/** The cards offered this intermission (remembered after a pick). */
let offered: {
  key: string;
  ids: SpireBlessingId[];
  before: SpireBlessings;
} = { key: "", ids: [], before: {} };

/**
 * The overlay for a climb in this phase: its title, body and actions (the
 * same ids and data attributes as a raid's, so raid-ui.ts binds them).
 */
export function spireOverlay(
  state: Snapshot,
  me: Fighter,
  viewer: SpireViewer = {},
) {
  const r = state.raid!,
    s = r.spire!;
  const floor = SPIRE_FLOORS[s.floor],
    challenge = challengeOf(s),
    n = shownFloor(s);
  const heroes = state.players.filter((p) => isRaider(p) && !p.out);
  let title = "",
    body = "",
    acts = "",
    kicker = challenge
      ? challengeTitle(challenge)
      : t("spire.kicker", { floor: n }),
    // The blessing choice: the raid's rites screen, the whole screen like
    // the countdown (screens/raid-rites.css); raid-ui.ts shows it instead of
    // the card.
    screen: string | undefined;
  if (state.phase === "briefing" && floor?.kind === "boss") {
    // The top of the zone: the Ascendant, what is new, then ready (on a clock).
    const solo = foughtAlone(state);
    const revive = t(
      solo
        ? soloRevives(r.boss, r.variant)
          ? "spire.brief.reviveOne"
          : "spire.brief.reviveNone"
        : "spire.brief.reviveAlly",
    );
    const zone = zoneOf(floor);
    title = t("spire.floorTitle", {
      floor: s.floor,
      name: escape(ascendantOf(floor)),
    });
    body = `<div class="rc-body spire-briefing spire-boss-briefing" tabindex="0" role="region" aria-label="${t("spire.brief.bossLabel")}"><p class="spire-lead">${t("spire.brief.bossLead", { zone: escape(spireZoneName(zone)), lead: escape(spireBossLead(zone)) })}</p>${ascendantNew(floor).length ? `<span class="ui-kicker">${t("spire.brief.newAttacks")}</span>${spireFloorPlan(floor)}` : ""}<ul class="spire-rules"><li>${menuIcon("motion")}<span><b>${t("spire.brief.readsYou")}</b> ${escape(spireBossReads(zone))}</span></li><li>${menuIcon("sparkle")}<span>${t("spire.brief.blessingsFight", { blessings: `<b>${t("spire.brief.blessingsWord")}</b>` })}</span></li>${secondTryRule(s)}<li>${menuIcon("again")}<span>${revive} ${lossLine(s, "spire.brief.defeatEnds")}</span></li></ul><details class="rc-extra" id="raid-briefing-extra"><summary>${escape(spireGuideTitle(zone))}</summary>${raidBriefingGuide(r.boss, me.character, r.partySize === 1)}</details></div>`;
    acts = `<p class="ui-note rc-meta">${t("spire.brief.bossMeta", { time: `<span class="spire-briefing-timer">${LIVE_SECONDS}</span>`, who: who(r.partySize) })}</p>${actions(readyButton(t("spire.brief.ready"), t("spire.brief.readyBoss", { boss: ascendantOf(floor) })))}`;
  } else if (state.phase === "briefing" && challenge) {
    ({
      kicker,
      title,
      body,
      actions: acts,
    } = challengeBriefing(challenge, s, {
      plan: spireFloorPlan(challengeFloor(challenge, floor)),
      who: who(r.partySize),
      solo: r.partySize === 1,
      floor,
    }));
  } else if (state.phase === "briefing") {
    title = t("spire.floorTitle", {
      floor: s.floor,
      name: escape(floor ? floorName(floor) : t("spire.name")),
    });
    const blessings = s.catchUp
      ? t("spire.brief.catchUp", {
          picks: `<b>${t("spire.brief.catchUpPicks", { n: s.catchUp.of })}</b>`,
        })
      : t("spire.brief.blessingAfter", {
          blessing: `<b>${t("spire.brief.blessingWord")}</b>`,
        });
    body = `<div class="rc-body spire-briefing" tabindex="0" role="region" aria-label="${t("spire.brief.floorLabel")}"><p class="spire-lead">${t("spire.brief.lead")}</p>${spireFloorPlan(floor)}<ul class="spire-rules"><li>${menuIcon("sparkle")}<span>${blessings}</span></li><li>${menuIcon("save")}<span>${t("spire.brief.saved", { saved: `<b>${t("spire.brief.savedWord")}</b>` })}</span></li>${secondTryRule(s)}<li>${menuIcon("again")}<span>${t(r.partySize > 1 ? "spire.brief.reviveAlly" : "spire.brief.reviveFloor")} ${lossLine(s, "spire.brief.defeatRestart")}${eliteCheckpointLine(s)}</span></li></ul></div>`;
    acts = `<p class="ui-note rc-meta">${t("spire.brief.climbMeta", { floor: s.startFloor, who: who(r.partySize) })}</p>${actions(readyButton(t("spire.brief.ready"), t("spire.brief.readyClimb")))}`;
  } else if (state.phase === "intermission") {
    const offers = s.offers[me.id] ?? [];
    const mine = s.blessings[me.id] ?? {};
    // The server drops the offer once one is picked: the cards stay put,
    // the picked one checked (like rites), from what was first offered.
    // A climb resumed past the elite deals several choices before one
    // floor: each is its own (the same three cards may come twice).
    const catchUp = s.catchUp && s.catchUp.round > 0 ? s.catchUp : undefined;
    const key = `${s.floor}:${catchUp?.round ?? 0}:${me.id}`;
    if (
      offers.length &&
      (offered.key !== key || offers.join() !== offered.ids.join())
    )
      offered = { key, ids: [...offers], before: { ...mine } };
    if (offered.key !== key) offered = { key, ids: [], before: { ...mine } };
    const picked = offered.ids.find(
      (id) => (mine[id] ?? 0) > (offered.before[id] ?? 0),
    );
    const locked = !offers.length;
    // The elite's gift: three rares.
    const rares = offered.ids.length > 0 && offered.ids.every(isRareBlessing);
    const cards = offered.ids
      .map((id) =>
        spireBlessingCard(id, offered.before, {
          picked: id === picked,
          locked,
        }),
      )
      .join("");
    const kind =
      floor?.kind === "boss"
        ? t("spire.kind.bossFloor")
        : floor?.kind === "elite"
          ? t("spire.kind.eliteFloor")
          : t("spire.kind.waves", { n: s.waves });
    const heading = t(
      locked
        ? "spire.pick.chosen"
        : rares
          ? "spire.pick.chooseRare"
          : "spire.pick.choose",
    );
    const done = picked || locked;
    // Catching up: one pip per skipped floor, filled as they are chosen.
    const pips = catchUp
      ? Array.from(
          { length: catchUp.of },
          (_, i) =>
            `<i${i < catchUp.round - 1 || (i === catchUp.round - 1 && done) ? ' class="on"' : ""}></i>`,
        ).join("")
      : `<i${done ? ' class="on"' : ""}></i>`;
    const kicker = catchUp
      ? t("spire.pick.kickerCatchUp", {
          round: catchUp.round,
          of: catchUp.of,
        })
      : t("spire.pick.kicker", { floor: n });
    const label = catchUp
      ? t("spire.pick.labelCatchUp", {
          heading,
          round: catchUp.round,
          of: catchUp.of,
          floor: s.floor,
        })
      : t("spire.pick.label", { heading, floor: n });
    const lockedLine = t("spire.pick.locked");
    screen = `<div class="rites-screen is-spire" role="dialog" aria-label="${label}"><header class="rites-head"><div class="rites-lead"><span class="rites-kicker">${t("spire.name")} · ${kicker}</span><h2 class="rites-title">${heading} <span class="rites-pips" aria-hidden="true">${pips}</span></h2><p class="rites-objective"><b>${escape(floorName(floor))}</b> · ${kind} · ${escape(spireFloorLine(floor))}</p></div><span class="raid-choice-timer" role="timer" aria-label="${t("spire.pick.timer")}">${LIVE_NUMBER}</span></header><div class="raid-rite-options spire-blessings${offered.ids.some(isRareBlessing) ? " has-rare" : ""}">${cards || `<p>${lockedLine}</p>`}</div><footer class="rites-foot">${locked ? `<span class="raid-rite-locked">${lockedLine}</span>` : catchUp ? `<span>${t("spire.pick.skipped", { floor: spireZoneStart(s.zone) + catchUp.round })}</span>` : `<span>${t(rares ? "spire.pick.elite" : "spire.pick.stack")}</span>`}${nextPrizeMark(state.story ? undefined : nextPrizeIn(s, viewer), "pick-prize")}<details class="raid-team-summary"><summary>${t("spire.pick.yours")}</summary><div class="spire-team" aria-label="${t("spire.pick.team")}">${heroes.map((p) => `<div><b>${escape(p.name)}</b><span>${escape(held(state, p.id))}${s.offers[p.id]?.length ? ` · ${t("spire.pick.choosing")}` : ""}</span></div>`).join("")}</div></details></footer></div>`;
  } else if (state.phase === "countdown") {
    ({ title, body, kicker } = secondTryCountdown(s, state.phase) ?? {
      kicker,
      title: LIVE_COUNTDOWN,
      body: `<p>${t("spire.floorTitle", { floor: n, name: escape(floorName(floor)) })}</p>`,
    });
  } else if (state.phase === "paused") {
    title = t("spire.paused.title");
    body = `<p>${t("spire.paused.text")}</p>`;
  }
  return {
    title,
    body,
    actions: acts,
    screen,
    kicker,
  };
}
