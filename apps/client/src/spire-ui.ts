/**
 * The Spire's battle overlay cards (raid-ui.ts shows them for a climb): the
 * briefing before the first floor, the blessing cards between floors (the
 * raid rite flow and its "rite" message), the countdown, and the results.
 */
import { CHARACTERS, type Fighter, type Snapshot } from "@arena/shared";
import { readyButton, type ArenaLoad } from "./briefing-ready";
import { RAID_ATTACKS } from "../../../packages/shared/src/raid";
import {
  SPIRE_BLESSING_IDS,
  SPIRE_FLOORS,
  SPIRE_ZONES,
  spireCatchUpPicks,
  spireEliteFloor,
  spireStartCheckpoint,
  spireZoneStart,
  type SpireBlessingId,
  type SpireFloor,
  SPIRE_BUILT_TOP,
} from "../../../packages/shared/src/spire";
import { t } from "./i18n";
import {
  spireAscendantName,
  spireBlessingLine,
  spireBlessingName,
  spireBlessingTag,
  spireBossLead,
  spireBossReads,
  spireEliteName,
  spireFinishTip,
  spireFloorName,
  spireGuideTitle,
  spireMechanicBorrowed,
  spireMechanicHint,
  spireRoleName,
  spireZoneName,
} from "./spire-words";
import { menuIcon } from "./menu-icons";
import { raidBriefingGuide } from "./raid-briefing";
import { soloRevives } from "./raid-solo";
import { LIVE_COUNTDOWN, LIVE_NUMBER, LIVE_SECONDS } from "./overlay";
import { spireBlessingIcon } from "./spire-art";
import { actions, button } from "./ui/components";
import "./spire-battle.css";

const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const clock = (s: number) =>
  `${Math.floor(s / 60)}:${Math.floor(s % 60)
    .toString()
    .padStart(2, "0")}`;

/** The floor's zone (its Ascendant, what it brings, how it reads you). */
const zoneOf = (f: SpireFloor) => SPIRE_ZONES[f.zone] ?? SPIRE_ZONES[1];
/** The zone's Ascendant boss for a boss floor. */
const ascendantOf = (f: SpireFloor) => spireAscendantName(zoneOf(f));
/** A floor's name in the player's language. */
const floorName = (f: SpireFloor | undefined) =>
  f ? spireFloorName(f, zoneOf(f)) : "";
/** Who is climbing: "Solo" or "3 climbers". */
const who = (size: number) =>
  size === 1 ? t("spire.solo") : t("spire.climbers", { n: size });
/** What the Ascendant brings that its raid didn't (the boss floor's briefing). */
const ascendantNew = (f: SpireFloor) => zoneOf(f).ascendantMoves;

/**
 * Where this party's next climb starts (the server's count, past the elite
 * once everyone has beaten it); an older server's zone start otherwise.
 */
const nextClimb = (s: NonNullable<NonNullable<Snapshot["raid"]>["spire"]>) =>
  s.checkpoint ??
  spireStartCheckpoint(Math.max(s.startFloor, s.best + 1), s.ceiling);
/** The briefing's line on the checkpoint after the zone's elite. */
function eliteCheckpointLine(
  s: NonNullable<NonNullable<Snapshot["raid"]>["spire"]>,
) {
  const elite = spireEliteFloor(s.zone);
  if (elite === undefined || s.startFloor > elite || elite >= s.ceiling)
    return "";
  return ` ${t("spire.brief.eliteCheckpoint", { floor: elite, next: elite + 1 })}`;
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
          `<li><b>${escape(RAID_ATTACKS[k].name)}</b><span>${escape(RAID_ATTACKS[k].summary)}</span></li>`,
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
          .map((k) => RAID_ATTACKS[k].name)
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
  stacks: number,
  o: { picked?: boolean; locked?: boolean } = {},
) {
  const name = spireBlessingName(id);
  const off = o.picked || o.locked;
  const text = spireBlessingLine(id, stacks);
  const stack =
    stacks > 0
      ? `<i class="spire-stack" aria-label="${escape(t("spire.pick.stackLabel", { n: stacks + 1 }))}">×${stacks + 1}</i>`
      : "";
  const label = t(
    o.picked ? "spire.pick.cardLabelChosen" : "spire.pick.cardLabel",
    { name, text },
  );
  return `<button data-raid-rite="${id}" class="secondary spire-blessing-card${o.picked ? " is-picked" : ""}"${off ? " disabled" : ""} aria-pressed="${!!o.picked}" title="${escape(text)}" aria-label="${escape(label)}"><span class="raid-rite-icon spire-blessing-badge">${spireBlessingIcon(id)}</span><span class="raid-rite-copy"><b>${escape(name)} ${stack}</b><small>${escape(text)}</small><small class="spire-blessing-tag">${escape(spireBlessingTag(id))}</small></span>${o.picked ? '<span class="raid-rite-check" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>' : ""}</button>`;
}
/** The blessings a raider holds, as a short list. */
function held(state: Snapshot, id: string) {
  const mine = state.raid?.spire?.blessings[id] ?? {};
  const list = SPIRE_BLESSING_IDS.filter((b) => (mine[b] ?? 0) > 0);
  return list.length
    ? list
        .map(
          (b) =>
            `${spireBlessingName(b)}${(mine[b] ?? 0) > 1 ? ` ×${mine[b]}` : ""}`,
        )
        .join(" · ")
    : t("spire.pick.none");
}
/** The cards offered this intermission (remembered after a pick). */
let offered: {
  key: string;
  ids: SpireBlessingId[];
  before: Partial<Record<SpireBlessingId, number>>;
} = { key: "", ids: [], before: {} };

/**
 * The overlay for a climb in this phase: its title, body and actions (the
 * same ids and data attributes as a raid's, so raid-ui.ts binds them).
 */
export function spireOverlay(state: Snapshot, me: Fighter, arena?: ArenaLoad) {
  const r = state.raid!,
    s = r.spire!;
  const floor = SPIRE_FLOORS[s.floor];
  const heroes = state.players.filter((p) => !p.raidBoss && !p.echo && !p.out);
  let title = "",
    body = "",
    acts = "",
    // The blessing choice: the raid's rites screen, the whole screen like
    // the countdown (screens/raid-rites.css); raid-ui.ts shows it instead of
    // the card.
    screen: string | undefined;
  if (state.phase === "briefing" && floor?.kind === "boss") {
    // The top of the zone: the Ascendant, what is new, then ready (on a clock).
    const waiting = state.instructionsReady.includes(me.id);
    const solo = r.partySize === 1;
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
    body = `<div class="rc-body spire-briefing spire-boss-briefing" tabindex="0" role="region" aria-label="${t("spire.brief.bossLabel")}"><p class="spire-lead">${t("spire.brief.bossLead", { zone: escape(spireZoneName(zone)), lead: escape(spireBossLead(zone)) })}</p>${ascendantNew(floor).length ? `<span class="ui-kicker">${t("spire.brief.newAttacks")}</span>${spireFloorPlan(floor)}` : ""}<ul class="spire-rules"><li>${menuIcon("motion")}<span><b>${t("spire.brief.readsYou")}</b> ${escape(spireBossReads(zone))}</span></li><li>${menuIcon("sparkle")}<span>${t("spire.brief.blessingsFight", { blessings: `<b>${t("spire.brief.blessingsWord")}</b>` })}</span></li><li>${menuIcon("again")}<span>${revive} ${t("spire.brief.defeatEnds")}</span></li></ul><details class="rc-extra" id="raid-briefing-extra"><summary>${escape(spireGuideTitle(zone))}</summary>${raidBriefingGuide(r.boss, me.character, solo)}</details></div>`;
    acts = `<p class="ui-note rc-meta">${t("spire.brief.bossMeta", { time: `<span class="spire-briefing-timer">${LIVE_SECONDS}</span>`, who: who(r.partySize) })}</p>${actions(readyButton(waiting, arena, t("spire.brief.ready"), t("spire.brief.readyBoss", { boss: ascendantOf(floor) })))}`;
  } else if (state.phase === "briefing") {
    const waiting = state.instructionsReady.includes(me.id);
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
    body = `<div class="rc-body spire-briefing" tabindex="0" role="region" aria-label="${t("spire.brief.floorLabel")}"><p class="spire-lead">${t("spire.brief.lead")}</p>${spireFloorPlan(floor)}<ul class="spire-rules"><li>${menuIcon("sparkle")}<span>${blessings}</span></li><li>${menuIcon("save")}<span>${t("spire.brief.saved", { saved: `<b>${t("spire.brief.savedWord")}</b>` })}</span></li><li>${menuIcon("again")}<span>${t(r.partySize > 1 ? "spire.brief.reviveAlly" : "spire.brief.reviveFloor")} ${t("spire.brief.defeatRestart", { floor: nextClimb(s) })}${eliteCheckpointLine(s)}</span></li></ul></div>`;
    acts = `<p class="ui-note rc-meta">${t("spire.brief.climbMeta", { floor: s.startFloor, who: who(r.partySize) })}</p>${actions(readyButton(waiting, arena, t("spire.brief.ready"), t("spire.brief.readyClimb")))}`;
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
    const cards = offered.ids
      .map((id) =>
        spireBlessingCard(id, offered.before[id] ?? 0, {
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
    const heading = t(locked ? "spire.pick.chosen" : "spire.pick.choose");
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
      : t("spire.pick.kicker", { floor: s.floor });
    const label = catchUp
      ? t("spire.pick.labelCatchUp", {
          heading,
          round: catchUp.round,
          of: catchUp.of,
          floor: s.floor,
        })
      : t("spire.pick.label", { heading, floor: s.floor });
    const lockedLine = t("spire.pick.locked");
    screen = `<div class="rites-screen is-spire" role="dialog" aria-label="${label}"><header class="rites-head"><div class="rites-lead"><span class="rites-kicker">${t("spire.name")} · ${kicker}</span><h2 class="rites-title">${heading} <span class="rites-pips" aria-hidden="true">${pips}</span></h2><p class="rites-objective"><b>${escape(floorName(floor))}</b> · ${kind} · ${escape(spireFloorLine(floor))}</p></div><span class="raid-choice-timer" role="timer" aria-label="${t("spire.pick.timer")}">${LIVE_NUMBER}</span></header><div class="raid-rite-options spire-blessings">${cards || `<p>${lockedLine}</p>`}</div><footer class="rites-foot">${locked ? `<span class="raid-rite-locked">${lockedLine}</span>` : catchUp ? `<span>${t("spire.pick.skipped", { floor: spireZoneStart(s.zone) + catchUp.round })}</span>` : `<span>${t("spire.pick.stack")}</span>`}<details class="raid-team-summary"><summary>${t("spire.pick.yours")}</summary><div class="spire-team" aria-label="${t("spire.pick.team")}">${heroes.map((p) => `<div><b>${escape(p.name)}</b><span>${escape(held(state, p.id))}${s.offers[p.id]?.length ? ` · ${t("spire.pick.choosing")}` : ""}</span></div>`).join("")}</div></details></footer></div>`;
  } else if (state.phase === "countdown") {
    title = LIVE_COUNTDOWN;
    body = `<p>${t("spire.floorTitle", { floor: s.floor, name: escape(floorName(floor)) })}</p>`;
  } else if (state.phase === "paused") {
    title = t("spire.paused.title");
    body = `<p>${t("spire.paused.text")}</p>`;
  } else if (state.phase === "finished") {
    const won = r.result === "victory";
    const top = SPIRE_FLOORS[s.best];
    // The zone's boss beaten: the zone is conquered (a climb ends there).
    const conquered = won && top?.kind === "boss";
    const nextZone = conquered ? SPIRE_FLOORS[s.best + 1] : undefined;
    // The last zone's boss: the summit, and the whole Spire with it.
    const summit = conquered && !nextZone;
    title = summit
      ? t("spire.end.summit", { zone: top.zone })
      : conquered
        ? t("spire.end.conquered", { zone: top.zone })
        : won
          ? t("spire.end.cleared", { floor: s.best })
          : floor?.kind === "boss"
            ? t("spire.end.bossHeld", {
                boss: escape(ascendantOf(floor)),
                floor: s.floor,
              })
            : t("spire.end.echoesHeld", { floor: s.floor });
    const mine = s.saves.flatMap((v) =>
      (v.claims ?? []).filter((c) => c.playerId === me.id),
    );
    const coins = mine.reduce((n, c) => n + c.coins, 0);
    const titles = mine.flatMap((c) => c.titles);
    const saving = s.saves.some((v) => v.status === "saving");
    const failed = s.saves.some((v) => v.status === "unavailable");
    const saved = !s.saves.length
      ? ""
      : saving
        ? t("spire.end.saving")
        : failed
          ? t("spire.end.saveFailed")
          : t(
              s.saves.length === 1
                ? "spire.end.saved.one"
                : "spire.end.saved.other",
              { n: s.saves.length },
            );
    const rewards =
      coins || titles.length
        ? `<div class="spire-rewards" role="status"><span class="ui-kicker">${t("spire.end.firstClears")}</span>${coins ? `<span class="ui-price"><i class="ui-coin" aria-hidden="true"></i><span>${coins}<span class="sr-only"> ${t("spire.coins")}</span></span></span>` : ""}${titles.map((t) => `<span class="ui-tag">${menuIcon("leaderboard")}${escape(t)}</span>`).join("")}</div>`
        : "";
    // This room climbs its zone again from its start; the account's
    // checkpoint moves on to the next zone once this one is conquered.
    // (Past the elite, the checkpoint stays there until the zone falls.)
    const next = nextClimb(s);
    const checkpoint = conquered ? spireStartCheckpoint(s.best + 1) : next;
    const owed = spireCatchUpPicks(s.zone, next);
    const banner = conquered
      ? `<p class="spire-conquered" role="status">${menuIcon("leaderboard")}<span><b>${t("spire.end.defeated", { boss: escape(ascendantOf(top)) })}</b> ${t("spire.end.zoneYours", { zone: escape(spireZoneName(zoneOf(top))) })} ${nextZone ? (nextZone.floor <= SPIRE_BUILT_TOP ? t("spire.end.nextZone", { zone: nextZone.zone, floor: nextZone.floor }) : t("spire.end.moreSoon")) : t("spire.end.summitText", { n: zoneOf(top).id })}</span></p>`
      : "";
    body = `${banner}<div class="rc-summary spire-summary"><div class="rc-stats"><span class="rc-stat"><b class="ui-num">${s.best || "—"}</b><small>${t("spire.end.best")}</small></span><span class="rc-stat"><b class="ui-num">${checkpoint}</b><small>${t("spire.end.checkpoint")}</small></span><span class="rc-stat"><b class="ui-num">${clock(s.climbSeconds)}</b><small>${t("spire.end.time")}</small></span><span class="rc-stat"><b class="ui-num">${r.downs}</b><small>${t("spire.end.downs")}</small></span></div></div>${rewards}<p class="spire-held"><span class="ui-kicker">${t("spire.end.blessings")}</span>${escape(held(state, me.id))}</p>${saved ? `<p class="rc-save${!saving && !failed ? " is-saved" : failed ? " is-error" : ""}" role="status">${saved}</p>` : ""}${conquered ? "" : `<p class="rc-tip">${escape(spireFinishTip(r.message))}</p>`}`;
    const readyCount = heroes.filter((p) => p.ready).length;
    const retryWait = me.ready || !heroes.every((p) => p.connected);
    const again = t("spire.end.climbAgain");
    acts = `<p class="ui-note rc-meta">${heroes.length === 1 ? t("spire.end.again", { floor: next, owed: owed ? t("spire.end.owed", { n: owed }) : t("spire.end.noBlessings") }) : t("spire.end.ready", { ready: readyCount, total: heroes.length })}</p>${actions(
      button(t("spire.end.menu"), {
        kind: "danger",
        icon: "home",
        attrs: { id: "raid-exit" },
      }),
      button(t("spire.end.setup"), {
        icon: "swap",
        attrs: { id: "raid-lobby", "aria-label": t("spire.end.setupLabel") },
      }),
      button(me.ready ? t("spire.end.waiting") : again, {
        kind: "primary",
        icon: me.ready ? undefined : "again",
        disabled: retryWait,
        attrs: {
          id: "raid-retry",
          "aria-label": me.ready ? t("spire.end.waitingLabel") : again,
        },
      }),
    )}`;
  }
  return {
    title,
    body,
    actions: acts,
    screen,
    kicker: t("spire.kicker", { floor: s.floor }),
  };
}
