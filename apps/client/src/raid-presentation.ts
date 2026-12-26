import { framedAvatar } from "./portraits";
import { ascendantPrismellCue } from "./ascendant-prismell-art";
import { ascendantLumiwickCue } from "./ascendant-lumiwick-art";
import { ascendantStormTwinsCue } from "./ascendant-storm-twins-art";
import { CHARACTERS, meters, type Snapshot } from "@arena/shared";
import { t } from "./i18n";
import {
  raidBossTitle,
  raidChapterLine,
  raidPing,
  rewardGoal,
  rewardName,
  runeName,
} from "./raid-words";
import {
  RAID_REWARDS,
  EMBERWING,
  type RaidBossId,
  type RaidWarning,
  type RaidContribution,
  type RaidProgress,
  type RaidReward,
  isRaider,
} from "../../../packages/shared/src/raid";
import { inCompany } from "../../../packages/shared/src/raid-company";
const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

/**
 * With several attacks live at once, the warning to call out: the soonest
 * one aimed at me, else the soonest to land.
 */
export function cueWarning(
  state: Snapshot,
  myId: string,
): RaidWarning | undefined {
  const all = state.raid?.warnings ?? [];
  if (all.length < 2) return all[0];
  const mine = all.filter((w) => w.targetId === myId);
  return (mine.length ? mine : all).reduce((a, b) => (b.at < a.at ? b : a));
}

/** The line for the latest teammate's signal still up, or "". */
function signalLine(state: Snapshot, myId: string) {
  const r = state.raid!;
  const ping = [...(r.pings ?? [])]
    .reverse()
    .find((q) => q.until > state.time && q.playerId !== myId);
  if (!ping) return "";
  return t("raid.cue.ping", {
    name:
      state.players.find((p) => p.id === ping.playerId)?.name ??
      t("raid.cue.allyName"),
    signal: raidPing(ping.kind, r.boss),
  });
}

/**
 * Wraps a line that can wait (what to do between attacks, an opening, a
 * puzzle's rules): a teammate's signal takes its place while it is up. A
 * line returned without it always wins: an attack about to land or landing,
 * or one that already has me (haunted, asleep, dazzled, in a bubble).
 */
type Hint = (line: string) => string;

/** The one line under the boss bar: what this raider should do now. */
export function raidCue(state: Snapshot, myId: string) {
  const r = state.raid!;
  const signal = signalLine(state, myId);
  const hint: Hint = (line) => signal || line;
  if (state.phase !== "playing") return hint(raidChapterLine(r).objective);
  if (r.staggerUntil > state.time) return hint(t("raid.cue.coreExposed"));
  // The soft enrage is announced for a few seconds when it starts or grows.
  if ((r.enrage ?? 0) > 0 && state.time - (r.enrageAt ?? -99) < 3)
    return hint(
      r.enrage === 1
        ? t("raid.cue.furious", { boss: raidBossTitle(r) })
        : t("raid.cue.fury", { boss: raidBossTitle(r), n: r.enrage! }),
    );
  const w = cueWarning(state, myId);
  if (r.boss === "storm-twins") {
    const fallen = r.twins?.find(
      (t) => (state.players.find((p) => p.id === t.id)?.hp ?? 0) <= 0,
    );
    if (fallen && state.players.some((p) => p.raidBoss && p.hp > 0))
      return hint(
        t("raid.cue.twinRevives", {
          twin: fallen.name,
          n: Math.max(
            0,
            Math.ceil((fallen.reviveAt ?? state.time) - state.time),
          ),
        }),
      );
    const ascendant = ascendantStormTwinsCue(state, myId, w);
    if (ascendant) return ascendant;
    const mark = r.polarities?.find((m) => m.playerId === myId && !m.cancelled);
    if (mark)
      return r.polarityPad ? t("raid.cue.polarityPad") : t("raid.cue.polarity");
    if (w?.kind === "link-beam" || r.stormBeam) return t("raid.cue.linkBeam");
    if (w?.kind === "chain-lightning")
      return t("raid.cue.chain", { distance: meters(200) });
    if (w?.kind === "twin-rush") return t("raid.cue.twinRush");
    if (w?.kind === "thunderclap") return t("raid.cue.thunderclap");
    if (w?.kind === "static-field") return t("raid.cue.staticField");
    const exposed = r.twins?.find((x) => x.exposedUntil > state.time);
    if (exposed)
      return hint(t("raid.cue.twinStaggered", { twin: exposed.name }));
    return hint(
      r.phase === 3 ? t("raid.cue.twinsFinish") : t("raid.cue.twinsBalance"),
    );
  }
  if (r.boss === "emberwing") {
    if (r.permanentGround && !w && !r.flameRings?.length)
      return hint(t("raid.cue.wingsBroken"));
    if (r.exposedUntil > state.time) return hint(t("raid.cue.grounded"));
    const ascendant = ascendantLumiwickCue(state, myId, w);
    if (ascendant) return ascendant;
    if (w?.kind === "heat-mark") return t("raid.cue.heatMark");
    if (w?.kind === "dive-bomb") return t("raid.cue.diveLocked");
    if (w?.kind === "wing-gust") return t("raid.cue.hotGust");
    if ((r.flameRings?.length ?? 0) > 0 || w?.kind === "flame-ring")
      return t("raid.cue.flameRing");
    if (w?.kind === "ember-rain") return t("raid.cue.emberRain");
    if (w?.kind === "scorched-earth") return t("raid.cue.fireSpreading");
    if (
      r.airborne &&
      r.trait === "updraft" &&
      state.time - (r.takeoffAt ?? 0) < 2
    )
      return hint(
        t("raid.cue.updraft", {
          n: Math.ceil(2 - (state.time - (r.takeoffAt ?? 0))),
        }),
      );
    if (r.airborne) {
      const lit = (r.braziers ?? []).filter(
        (b) => b.litUntil > state.time,
      ).length;
      return hint(
        r.phase === 3
          ? t("raid.cue.airborneGroundings", {
              lit,
              n: r.chapterGroundings ?? 0,
              max: EMBERWING.permanentGround.after,
            })
          : t("raid.cue.airborne", { lit }),
      );
    }
    return hint(t("raid.cue.emberwing"));
  }
  if (r.boss === "prismatail") {
    if (r.exposedUntil > state.time) return hint(t("raid.cue.heartExposed"));
    if ((r.blinded?.[myId] ?? 0) > state.time) return t("raid.cue.dazzled");
    const ascendant = ascendantPrismellCue(state, myId, w);
    if (ascendant) return ascendant;
    if (w?.kind === "glare") return t("raid.cue.glare");
    if (w?.kind === "fan-display")
      return t("raid.cue.fan", { n: (w.prismIndex ?? 0) + 1 });
    if (w?.kind === "halo-crush") return t("raid.cue.halo");
    if (w?.kind === "refraction") return t("raid.cue.refraction");
    if (w?.kind === "prism-lance") return t("raid.cue.lance");
    if (r.mirrors?.some((m) => (m.scrambleAt ?? 0) > state.time))
      return hint(t("raid.cue.mirrors"));
    const arrivals = (r.lightArrivals ?? []).filter((x) => x >= 0);
    if (r.phase === 3 && r.partySize > 1 && arrivals.length)
      return hint(
        t("raid.cue.splitLight", {
          n: arrivals.length,
          s: Math.max(0, Math.ceil(3 - (state.time - Math.min(...arrivals)))),
        }),
      );
    return hint(
      r.phase === 3
        ? r.partySize === 1
          ? t("raid.cue.holdLight", {
              n: Math.min(2, r.lightHold ?? 0).toFixed(1),
            })
          : t("raid.cue.splitLightAll")
        : t("raid.cue.relay"),
    );
  }
  const tide =
    somnaraCue(state, myId, hint) ||
    tidewyrmCue(state, myId, hint) ||
    gloomshadeCue(state, myId, hint);
  if (tide) return tide;
  if (w?.kind === "charge") {
    const locked = w.lockAt !== undefined && state.time >= w.lockAt;
    if (locked) return t("raid.cue.chargeLocked");
    if (w.targetId === myId)
      return t(w.teach ? "raid.cue.chargeYouTeach" : "raid.cue.chargeYou");
    return t(w.teach ? "raid.cue.chargeTeach" : "raid.cue.charge", {
      name:
        state.players.find((p) => p.id === w.targetId)?.name ??
        t("raid.cue.allyName"),
    });
  }
  if (w?.kind === "avalanche")
    return w.targetId === myId
      ? t("raid.cue.avalancheYou")
      : t("raid.cue.avalanche");
  if (w?.kind === "fissure") return t("raid.cue.fissure");
  if (w?.kind === "twin-slam")
    return !r.warnings.some((v) => v.kind === "twin-slam" && v.chain === 2)
      ? t("raid.cue.secondRing")
      : t("raid.cue.twinSlam");
  if (w?.kind === "slam")
    return w.followUp
      ? t("raid.cue.secondSlam")
      : w.teach
        ? t("raid.cue.slamTeach")
        : t("raid.cue.slam");
  if (w?.kind === "debris")
    return w.teach ? t("raid.cue.debrisTeach") : t("raid.cue.debris");
  const name = (id?: string) =>
    id === myId
      ? t("raid.cue.you")
      : (state.players.find((p) => p.id === id)?.name ?? t("raid.cue.ally"));
  if (w?.kind === "volley")
    return w.teach ? t("raid.cue.volleyTeach") : t("raid.cue.volley");
  if (w?.kind === "eruption")
    return w.targetId === myId
      ? t("raid.cue.eruptionYou")
      : t("raid.cue.eruption", { name: name(w.targetId) });
  if (w?.kind === "share") {
    if (w.lockAt !== undefined)
      return state.time >= w.lockAt
        ? t("raid.cue.meteorLocked")
        : t("raid.cue.meteorWait");
    return w.targetId === myId
      ? t("raid.cue.meteorYou", { n: w.sharers ?? 1 })
      : t("raid.cue.meteor", { name: name(w.targetId), n: w.sharers ?? 1 });
  }
  if (signal) return signal;
  const down = state.players.find(
    (p) => !p.out && r.downed[p.id] && p.id !== myId,
  );
  if (down) return t("raid.cue.revive", { name: down.name });
  if (r.exposedUntil > state.time)
    return r.boss === "tidewyrm"
      ? t("raid.cue.stranded")
      : r.boss === "gloomshade"
        ? t("raid.cue.found")
        : t("raid.cue.armorBroken");
  return raidChapterLine(r).objective;
}
/** Tidewyrm's callouts, most urgent first. */
function tidewyrmCue(state: Snapshot, myId: string, hint: Hint) {
  const r = state.raid!;
  if (r.boss !== "tidewyrm") return "";
  const name = (id?: string) =>
    id === myId
      ? t("raid.cue.you")
      : (state.players.find((p) => p.id === id)?.name ?? t("raid.cue.ally"));
  const together = inCompany(r, state.players.filter(isRaider).length);
  const prison = r.prisons?.[0];
  if (prison)
    return prison.playerId === myId
      ? together
        ? t("raid.cue.bubbleTeam")
        : t("raid.cue.bubbleSolo")
      : hint(t("raid.cue.trapped", { name: name(prison.playerId) }));
  if ((r.floodUntil ?? 0) > state.time)
    return together ? t("raid.cue.highTideTeam") : t("raid.cue.highTide");
  if (r.undertow) return t("raid.cue.undertowNow");
  const wave = (r.waves ?? [])[0];
  if (wave)
    return wave.gaps
      ? t("raid.cue.breakerNow")
      : wave.high
        ? t("raid.cue.highWaveNow")
        : t("raid.cue.lowWaveNow");
  const w = cueWarning(state, myId);
  if (!w) return "";
  if (w.kind === "breaker") return t("raid.cue.breaker");
  if (w.kind === "geyser")
    return w.targetId === myId
      ? t("raid.cue.geyserYou")
      : t("raid.cue.geyser", { name: name(w.targetId) });
  if (w.kind === "dive") {
    const locked = w.lockAt !== undefined && state.time >= w.lockAt;
    if (locked)
      return w.targetId === myId
        ? t("raid.cue.diveLockedYou")
        : t("raid.cue.splash");
    return w.targetId === myId
      ? w.teach
        ? t("raid.cue.rippleTeach")
        : t("raid.cue.rippleYou")
      : t("raid.cue.ripple", { name: name(w.targetId) });
  }
  if (w.kind === "wave")
    return w.high ? t("raid.cue.highWave") : t("raid.cue.lowWave");
  if (w.kind === "bubbles")
    return w.teach ? t("raid.cue.bubblesTeach") : t("raid.cue.bubbles");
  if (w.kind === "hightide") return t("raid.cue.rising");
  if (w.kind === "undertow") return t("raid.cue.whirlpool");
  if (w.kind === "prison")
    return w.targetId === myId
      ? t("raid.cue.prisonYou")
      : t("raid.cue.prison", { name: name(w.targetId) });
  return "";
}

/** Gloomshade's callouts, most urgent first. */
function gloomshadeCue(state: Snapshot, myId: string, hint: Hint) {
  const r = state.raid!;
  if (r.boss !== "gloomshade") return "";
  const name = (id?: string) =>
    id === myId
      ? t("raid.cue.you")
      : (state.players.find((p) => p.id === id)?.name ?? t("raid.cue.ally"));
  const mine = r.curses?.[myId];
  if (mine && mine.hauntedUntil > state.time) return t("raid.cue.haunted");
  const w = cueWarning(state, myId);
  // Ascendant Inkpurr's Nightfall and Shade Pounce.
  if (w?.kind === "nightfall") return t("raid.cue.nightfall");
  if (w?.kind === "pounce")
    return w.targetId === myId
      ? t("raid.cue.pounceYou")
      : t("raid.cue.pounce", { name: name(w.targetId) });
  if (w?.kind === "hands")
    return w.shiftAt !== undefined && state.time < w.shiftAt
      ? t("raid.cue.handsFlip")
      : t("raid.cue.hands");
  if (w?.kind === "pulse")
    return w.teach ? t("raid.cue.pulseTeach") : t("raid.cue.pulse");
  if (w?.kind === "lunge")
    return w.targetId === myId
      ? t("raid.cue.lungeYou")
      : t("raid.cue.lunge", { name: name(w.targetId) });
  if (mine && mine.stacks > 0)
    return hint(
      r.partySize > 1 ? t("raid.cue.cursedTeam") : t("raid.cue.cursed"),
    );
  if (w?.kind === "snuff") return t("raid.cue.snuff");
  if (w?.kind === "curse")
    return w.targetId === myId
      ? t("raid.cue.curseYou")
      : t("raid.cue.curse", { name: name(w.targetId) });
  if (w?.kind === "split") return t("raid.cue.split");
  if (r.exposedUntil > state.time) return "";
  if ((r.revealUntil ?? 0) > state.time) return hint(t("raid.cue.marked"));
  if ((r.decoys?.length ?? 0) > 0) return hint(t("raid.cue.findReal"));
  if ((r.lanterns ?? []).some((l) => !l.lit))
    return hint(t("raid.cue.lanternOut"));
  return "";
}

/** Somnara's private cues use only the recipient's view. */
function somnaraCue(state: Snapshot, myId: string, hint: Hint) {
  const r = state.raid!;
  if (r.boss !== "somnara") return "";
  const drowsy = r.drowsy?.[myId];
  if (drowsy && drowsy.sleepUntil > state.time) return t("raid.cue.asleep");
  if (r.quietZone) return t("raid.cue.snore");
  // Ascendant Snoozaku's Dream Tide: the Seer calls, everyone runs.
  const tide = r.warnings.find((w) => w.kind === "dream-tide");
  if (tide) {
    const view = state.raidDream;
    if (view?.tide && view.id === tide.id)
      return t("raid.cue.tideSeer", { rune: runeName(view.runes[0]) });
    const call = [...(r.runeCalls ?? [])]
      .reverse()
      .find((q) => q.step === -1 && q.playerId === tide.targetId);
    const seer = state.players.find((p) => p.id === tide.targetId);
    return call
      ? t("raid.cue.tideCalled", { rune: runeName(call.rune) })
      : t("raid.cue.tideListen", { name: seer?.name ?? t("raid.cue.seer") });
  }
  if (r.warnings.some((w) => w.kind === "falling-stars"))
    return t("raid.cue.stars");
  const dream = r.dream,
    view = state.raidDream;
  if (dream) {
    const twin = !!dream.partnerId;
    const mine = dream.dreamerId === myId || dream.partnerId === myId;
    const steps = { step: dream.step, length: dream.length };
    if (view?.id === dream.id && view.full && twin && mine)
      return hint(t("raid.cue.twinDream", steps));
    if (view?.id === dream.id && view.full) {
      const faded = !!view.hidden?.length;
      return hint(
        t(
          mine
            ? view.backwards
              ? faded
                ? "raid.cue.dreamerBackwardsFaded"
                : "raid.cue.dreamerBackwards"
              : faded
                ? "raid.cue.dreamerFaded"
                : "raid.cue.dreamer"
            : view.backwards
              ? faded
                ? "raid.cue.revealedBackwardsFaded"
                : "raid.cue.revealedBackwards"
              : faded
                ? "raid.cue.revealedFaded"
                : "raid.cue.revealed",
          steps,
        ),
      );
    }
    const called = [...(r.runeCalls ?? [])]
      .reverse()
      .find(
        (q) =>
          q.until > state.time &&
          q.step === dream.step &&
          (q.playerId === dream.dreamerId || q.playerId === dream.partnerId),
      );
    return called
      ? t("raid.cue.runeCalled", { rune: runeName(called.rune), ...steps })
      : hint(t("raid.cue.listen"));
  }
  if (r.exposedUntil > state.time) return hint(t("raid.cue.solved"));
  if (r.warnings.some((w) => w.kind === "lullaby") || r.dreamRings?.length)
    return t("raid.cue.lullaby");
  if (r.warnings.some((w) => w.kind === "tail-splash"))
    return t("raid.cue.trunk");
  if (r.dreamBubbles?.length) return t("raid.cue.dreamBubbles");
  return "";
}
type RaidStat = "damage" | "revives" | "pillars";
/** A fun award for the raider who led one stat (top damage, revives …). */
export interface RaidRole {
  stat: RaidStat;
  label: string;
}
/** One fun role per raider who stood out (top damage, revives, pillars). */
export function raidRoles(
  contributions: Record<string, RaidContribution>,
  boss: RaidBossId = "grumblecrag",
) {
  const roles: Record<string, RaidRole[]> = {};
  const best = (stat: RaidStat, label: string) => {
    const top = Object.entries(contributions).sort(
      (a, b) => b[1][stat] - a[1][stat],
    )[0];
    if (top && top[1][stat] > 0) (roles[top[0]] ??= []).push({ stat, label });
  };
  best("damage", t("raid.role.damage"));
  best("revives", t("raid.role.revives"));
  best("pillars", t(`raid.role.${boss}`));
  return roles;
}
/** What the boss-feature column counts (pillars baited, strands …). */
export const featureLabel = (boss: RaidBossId) => t(`raid.feature.${boss}`);
/** The boss-feature column's full name, for its header tooltip. */
const featureTitle = (boss: RaidBossId) => t(`raid.feature.title.${boss}`);
/** Small stroke icons for each stat's award chip. */
const STAT_ICONS: Record<RaidStat, string> = {
  damage:
    '<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/>',
  revives: '<path d="M12 5v14M5 12h14"/>',
  pillars:
    '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/>',
};
const statIcon = (stat: RaidStat) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${STAT_ICONS[stat]}</svg>`;
const number = (n: number) => Math.round(n).toLocaleString("en-US");
/**
 * The post-raid scoreboard: you first, then the party in join order. With a
 * team, each column's leader is lit gold and damage shows its share of the
 * team's total; solo runs skip both (they would always be "best").
 */
export function raidContributions(state: Snapshot, myId?: string) {
  const r = state.raid!;
  const roles = raidRoles(r.contributions ?? {}, r.boss);
  const raiders = state.players
    .filter((p) => isRaider(p))
    .map((p, i) => ({
      p,
      i,
      stats: r.contributions?.[p.id] ?? { damage: 0, revives: 0, pillars: 0 },
    }))
    .sort(
      (a, b) => Number(b.p.id === myId) - Number(a.p.id === myId) || a.i - b.i,
    );
  const team = raiders.length > 1;
  // Compare what is shown (damage is fractional), so ties light together.
  const top = (stat: RaidStat) =>
    Math.max(0, ...raiders.map((x) => Math.round(x.stats[stat])));
  const lead = {
    damage: top("damage"),
    revives: top("revives"),
    pillars: top("pillars"),
  };
  const total = raiders.reduce((sum, x) => sum + x.stats.damage, 0);
  const cell = (stat: RaidStat, raw: number, extra = "") => {
    const value = Math.round(raw);
    const best = team && value > 0 && value === lead[stat];
    const cls = [best ? "is-best" : "", value > 0 ? "" : "is-zero"]
      .filter(Boolean)
      .join(" ");
    return `<td${cls ? ` class="${cls}"` : ""} data-stat="${stat}">${number(value)}${best ? `<span class="sr-only"> ${escape(t("raid.score.best"))}</span>` : ""}${extra}</td>`;
  };
  const rows = raiders
    .map(({ p, stats }) => {
      const share =
        team && total > 0 ? Math.round((stats.damage / total) * 100) : -1;
      const notes = [
        CHARACTERS[p.character].name,
        p.out ? t("raid.score.left") : "",
        r.standIns?.includes(p.id) ? t("raid.score.standIn") : "",
      ]
        .filter(Boolean)
        .join(" · ");
      const chips = (roles[p.id] ?? [])
        .map(
          (role) =>
            `<em class="ui-tag rc-role" data-stat="${role.stat}">${statIcon(role.stat)}${escape(role.label)}</em>`,
        )
        .join("");
      return `<tr class="rc-score-row${p.id === myId ? " is-me" : ""}${p.out ? " is-out" : ""}"><th scope="row"><div class="rc-player"><span class="rc-portrait"><span class="raid-score-avatar" aria-hidden="true">${framedAvatar(p, "raid-result-" + p.id)}</span></span><span class="rc-id"><span class="rc-name" title="${escape(p.name)}"><b>${escape(p.name)}</b>${p.id === myId ? `<small class="ui-tag is-mark rc-you">${escape(t("raid.score.you"))}</small>` : ""}</span><span class="rc-sub"><small class="rc-champ" title="${escape(notes)}">${escape(notes)}</small>${chips ? `<span class="rc-roles">${chips}</span>` : ""}</span></span></div></th>${cell(
        "damage",
        stats.damage,
        share >= 0
          ? `<span class="rc-share" title="${escape(t("raid.score.share", { n: share }))}"><span class="rc-share-bar" aria-hidden="true"><i style="width:${share}%"></i></span><small>${share}%</small></span>`
          : "",
      )}${cell("revives", stats.revives)}${cell("pillars", stats.pillars)}</tr>`;
    })
    .join("");
  const meta = team
    ? t("raid.score.team", { n: raiders.length, damage: number(total) })
    : t("raid.score.solo", { damage: number(total) });
  const title = escape(t("raid.score.title"));
  return `<section class="rc-contrib" aria-label="${title}"><div class="rc-contrib-top"><h3 class="ui-h">${title}</h3><span class="ui-note">${escape(meta)}</span></div><table class="rc-score"><thead><tr><th scope="col">${escape(t("raid.score.raider"))}</th><th scope="col" title="${escape(t("raid.score.damageTitle"))}">${escape(t("raid.score.damage"))}</th><th scope="col">${escape(t("raid.score.revives"))}</th><th scope="col" title="${escape(featureTitle(r.boss))}">${escape(featureLabel(r.boss))}</th></tr></thead><tbody>${rows}</tbody></table><p class="ui-note rc-score-note">${escape(t(`raid.feature.note.${r.boss}`))}</p></section>`;
}

export interface RaidGoal {
  id: string;
  reward: RaidReward;
  name: string;
  value: number;
  max: number;
  text: string;
  done: boolean;
}
/** Has the player earned a reward? Uses the server's list when it has one. */
function earnedReward(p: RaidProgress, reward: RaidReward, computed: boolean) {
  if (p.earned) return p.earned.includes(reward.id);
  // Before migration 009: titles and cosmetics are listed by name / id.
  return (
    computed ||
    p.cosmetics.includes(reward.id) ||
    (reward.slot === "title" && p.titles.includes(reward.name))
  );
}
/** A saved count, or 0 when the record has none: a boss record from an
 *  older save can lack a field, and "NaN/5 clears" was printed for it. */
const count = (v: unknown) =>
  typeof v === "number" && Number.isFinite(v) ? v : 0;
/** One reward's exact progress from saved records (never invented). */
export function raidGoal(p: RaidProgress, reward: RaidReward): RaidGoal {
  const boss = reward.boss ?? "grumblecrag";
  const saved =
    p.bosses?.[boss] ??
    (boss === "grumblecrag"
      ? { clears: p.clears, highestPeril: p.highestPeril }
      : { clears: 0, highestPeril: 0 });
  const record = {
    clears: count(saved?.clears),
    highestPeril: count(saved?.highestPeril),
  };
  const rule = reward.rule;
  const label =
    reward.slot === "title"
      ? t("raid.reward.titleName", { name: rewardName(reward) })
      : rewardName(reward);
  const goal = (value: number, max: number, text: string) => {
    const done = earnedReward(p, reward, value >= max);
    return {
      id: reward.id,
      reward,
      name: label,
      value: done ? max : Math.min(value, max),
      max,
      text,
      done,
    };
  };
  switch (rule.kind) {
    case "clears":
      return goal(
        record.clears,
        rule.n,
        rule.n === 1
          ? rewardGoal(reward)
          : t("raid.goal.progress", {
              n: Math.min(record.clears, rule.n),
              max: rule.n,
            }),
      );
    case "peril":
      return goal(
        Math.min(record.highestPeril, rule.n),
        rule.n,
        rewardGoal(reward),
      );
    case "stat": {
      const stats = p.stats?.[boss];
      const known =
        stats !== undefined ||
        (boss === "grumblecrag" && p.pillars !== undefined);
      const have = count(
        stats?.[rule.stat] ??
          (boss === "grumblecrag" ? (p[rule.stat] ?? 0) : 0),
      );
      return goal(
        have,
        rule.n,
        known
          ? t(
              rule.stat === "pillars"
                ? STAT_GOAL[boss]
                : "raid.goal.statRevives",
              { n: Math.min(have, rule.n), max: rule.n },
            )
          : t("raid.goal.statLater"),
      );
    }
    case "total-clears": {
      const total = count(p.totalClears ?? p.clears);
      return goal(
        total,
        rule.n,
        t("raid.goal.total", { n: Math.min(total, rule.n), max: rule.n }),
      );
    }
    default:
      return goal(0, 1, rewardGoal(reward));
  }
}
/** A boss's own count on a stat goal ("12/25 pillars baited …"). */
const STAT_GOAL = {
  grumblecrag: "raid.goal.statPillars",
  tidewyrm: "raid.goal.statStrands",
  gloomshade: "raid.goal.statRelights",
  "storm-twins": "raid.goal.statPairs",
  emberwing: "raid.goal.statBraziers",
  prismatail: "raid.goal.statRelays",
  somnara: "raid.goal.statRunes",
} as const satisfies Record<RaidBossId, string>;
/** Every reward for a boss (and the cross-boss ones), with exact progress. */
export function raidGoals(p: RaidProgress, boss: RaidBossId = "grumblecrag") {
  return RAID_REWARDS.filter((r) => r.boss === boss).map((r) => raidGoal(p, r));
}
export function raidRewardProgress(
  progress: RaidProgress | null | undefined,
  boss: RaidBossId = "grumblecrag",
) {
  if (!progress)
    return `<div class="raid-next-reward"><b>${escape(t("raid.next.title"))}</b><p>${escape(progress === null ? t("raid.next.open") : t("raid.next.loading"))}</p></div>`;
  // Rare Gilded encounters are never "next": they can't be worked towards.
  const goal = raidGoals(progress, boss).find(
    (g) => !g.done && g.reward.rule.kind !== "gilded",
  ) ?? {
    name: t("raid.next.allName"),
    text: t("raid.next.allText"),
    value: 1,
    max: 1,
  };
  return `<div class="raid-next-reward"><span>${escape(t("raid.next.milestone"))}</span><b>${escape(goal.name)}</b><progress aria-label="${escape(goal.name)}" value="${goal.value}" max="${goal.max}"></progress><p>${escape(goal.text)}</p></div>`;
}
