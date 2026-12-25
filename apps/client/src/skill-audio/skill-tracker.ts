import {
  CHARACTERS,
  seedStage,
  turretShot,
  type Fighter,
  type GameEvent,
  type Snapshot,
  type Zone,
} from "@arena/shared";
import { heldNow, isHeldBy, isMovedBy, LETS_GO, MOVES } from "./held";
import type { ShotTrigger, SkillKit } from "./kit";

/**
 * What the skills in a match do, read from its snapshots: which part of
 * which skill sounds now, and which beds hold. It plays nothing itself
 * (skill-audio.ts does) and keeps no timer: a landing or a pulse is a
 * zone's `nextTick` moving on, a wind-up is the fighter's `charge`, a glide
 * or a rush how long its own move goes on, a breath, a link, a clamp and the
 * like what the snapshot says is held (held.ts), and a skill lasts until its
 * zones' `until`.
 */

/** One part of a skill to play now, where it happens. */
export interface SkillCue {
  part: "windUp" | "cast" | "end" | ShotTrigger;
  ability: string;
  owner: string;
  x: number;
  y: number;
  /** Which time in this use (0 first), a seed's stage, a chain's strike. */
  nth: number;
}
/** A skill still going: its bed holds until `until` (the match's clock). */
export interface SkillBed {
  key: string;
  ability: string;
  owner: string;
  x: number;
  y: number;
  until: number;
}
export interface SkillMoment {
  cues: SkillCue[];
  beds: SkillBed[];
  /** Whose wind-up was broken off before its cast. */
  brokenOff: string[];
}

interface ZoneSeen {
  nextTick: number;
  stage: number;
  /** Where it was last. */
  x: number;
  y: number;
}
/** One use of a skill: its zones together, one move, or what it holds. */
interface Use {
  ability: string;
  owner: string;
  x: number;
  y: number;
  until: number;
  strikes: number;
  zones: Map<number, ZoneSeen>;
  /** A boomerang on its way back. */
  back?: boolean;
  /** Bounces off walls it has left (Shell Ricochet). */
  bounces?: number;
}

/** A piece gone this close to its `until` ended by itself (s): two ticks. */
const ON_TIME = 0.07;
/** A storm's bolt stays this long after it strikes (simulation.ts, s). */
const BOLT_LINGERS = 0.05;
/** A shot burnt by a curtain ends this close to its line (px). */
const CURTAIN_REACH = 34;
/** Whose shot it is, by the shot's own ability: a turret's skill. */
const TURRETS = new Map(
  Object.values(CHARACTERS)
    .flatMap((c) => c.skills)
    .filter((a) => a.turret)
    .map((a) => [turretShot(a).id, a.id]),
);

/** One fighter's use of one skill, and its bed. */
export const keyOf = (owner: string, ability: string) => `${owner}:${ability}`;

/**
 * When a zone's part of its skill ends. A storm's own zone only calls the
 * bolts: it lasts until the last one it has still to call has struck, and
 * calls none once its caster is down.
 */
function zoneEnd(zone: Zone, owner: Fighter | undefined) {
  const a = zone.ability;
  if (!callsBolts(zone)) return zone.until;
  if (!owner || owner.hp <= 0 || owner.out || zone.nextTick >= zone.until)
    return 0;
  const every = a.tickInterval ?? 0.8;
  const calls = Math.ceil((zone.until - zone.nextTick) / every - 0.01) - 1;
  return (
    zone.nextTick +
    Math.max(0, calls) * every +
    (a.tickDelay ?? 0.55) +
    BOLT_LINGERS
  );
}
/** A storm's own zone, which strikes nobody (its bolts are zones too). */
const callsBolts = (zone: Zone) =>
  zone.ability.kind === "storm" && !zone.radius;

const rivals = (a: Fighter | undefined, b: Fighter | undefined) =>
  !!a && !!b && a.id !== b.id && (a.team === undefined || a.team !== b.team);

/** Is this point on the curtain? (The server's onScreen, simulation.ts.) */
function onCurtain(zone: Zone, at: { x: number; y: number }) {
  const angle = zone.angle ?? 0,
    dx = at.x - zone.x,
    dy = at.y - zone.y;
  const along = Math.abs(dx * Math.cos(angle) + dy * Math.sin(angle)),
    across = Math.abs(dy * Math.cos(angle) - dx * Math.sin(angle));
  return along <= zone.radius + 10 && across <= CURTAIN_REACH;
}

export class SkillTracker {
  private lastEvent = 0;
  private room = "";
  private uses = new Map<string, Use>();
  private moves = new Map<string, Use>();
  private held = new Map<string, Use>();
  /** Shots in the air that a turret fired (Haunted Lantern). */
  private turretShots = new Set<number>();
  /** Who is winding up what. */
  private windUps = new Map<string, string>();
  /** `kitOf`: an ability's sound parts, or nothing if it has none. */
  constructor(private kitOf: (ability: string) => SkillKit | undefined) {}

  reset() {
    this.uses.clear();
    this.moves.clear();
    this.held.clear();
    this.turretShots.clear();
    this.windUps.clear();
  }

  observe(next: Snapshot): SkillMoment {
    const moment: SkillMoment = { cues: [], beds: [], brokenOff: [] };
    const newest = next.events.at(-1)?.id ?? 0;
    const room = `${next.code}:${next.round}`;
    // The first look at a room or a round: what happened before is not new.
    // (A round starts in its countdown, with nothing cast yet.)
    if (room !== this.room) {
      this.reset();
      if (this.room.split(":")[0] !== next.code) this.lastEvent = newest;
      this.room = room;
    }
    const fresh = next.events.filter((e) => e.id > this.lastEvent);
    this.lastEvent = Math.max(this.lastEvent, newest);
    const fighters = new Map(next.players.map((p) => [p.id, p]));

    for (const event of fresh)
      this.onEvent(event, fresh, next, fighters, moment);
    // The round's end leaves the zones in the snapshots, frozen: nothing of
    // a skill goes on outside play.
    if (next.phase !== "playing") {
      this.reset();
      return moment;
    }
    this.followWindUps(next, fresh, moment);
    this.followZones(next, fighters, moment);
    this.followMoves(next, fighters, moment);
    this.followHeld(next, moment);
    this.followTurrets(next, moment);
    return moment;
  }

  private onEvent(
    event: GameEvent,
    fresh: GameEvent[],
    next: Snapshot,
    fighters: Map<string, Fighter>,
    moment: SkillMoment,
  ) {
    const ability = event.abilityId,
      // A hit names its dealer as the source.
      owner = event.kind === "hit" ? event.source : event.owner;
    if (event.kind === "hit" && event.target && !event.miss)
      this.onGuard(event.target, event, moment);
    if (!ability || !owner) return;
    const cue = (part: SkillCue["part"], by = owner, of = ability) =>
      moment.cues.push({
        part,
        ability: of,
        owner: by,
        x: event.x,
        y: event.y,
        nth: 0,
      });
    // A boss's blow may borrow a champion's skill for the damage rules
    // (raid-tidewyrm.ts, raid-gloomshade.ts). Its sounds are the boss's own
    // (raid-audio.ts), never that champion's.
    const kit = fighters.get(owner)?.raidBoss ? undefined : this.kitOf(ability);
    if (event.kind === "impact") {
      for (const zone of next.zones)
        if (
          zone.ability.kind === "screen" &&
          this.kitOf(zone.ability.id)?.shots?.eat &&
          rivals(fighters.get(zone.owner), fighters.get(owner)) &&
          onCurtain(zone, event)
        )
          cue("eat", zone.owner, zone.ability.id);
      if (kit?.shots?.land) cue("land");
      return;
    }
    if (!kit) return;
    if (event.kind === "cast") {
      cue("cast");
      // A chain's strikes each say which they are (Mochi Pound).
      const strike = fresh.find(
        (e) =>
          e.kind === "burst" && e.owner === owner && e.abilityId === ability,
      )?.step;
      if (strike) moment.cues.at(-1)!.nth = strike - 1;
      const fighter = fighters.get(owner),
        by = kit.bed?.while;
      if (isMovedBy(by) && fighter)
        this.moves.set(keyOf(owner, ability), {
          ability,
          owner,
          x: fighter.x,
          y: fighter.y,
          until: MOVES[by](fighter),
          strikes: 0,
          zones: new Map(),
          bounces: fighter.ricochet?.left,
        });
    } else if (event.kind === "hit" && kit.shots?.hit && !event.miss) {
      // Hurt by its going off: that is the burst's sound (Leaf Storm).
      const goesOff = (e: GameEvent) =>
        e.kind === "burst" && e.owner === owner && e.abilityId === ability;
      if (kit.shots.burst && fresh.some(goesOff)) return;
      cue("hit");
      // A link's drains are counted, so each can step up from the last.
      const held = this.held.get(keyOf(owner, ability));
      if (held) moment.cues.at(-1)!.nth = held.strikes++;
    } else if (event.kind === "burst" && kit.shots?.burst) {
      cue("burst");
      // A seed bursts at the stage it had grown to.
      moment.cues.at(-1)!.nth = this.stageAt(owner, ability, event);
    }
  }
  /** Somebody is hit: what they hold up against it answers. */
  private onGuard(
    target: string,
    at: { x: number; y: number },
    moment: SkillMoment,
  ) {
    for (const { ability, owner } of this.held.values())
      if (owner === target && this.kitOf(ability)?.shots?.guard)
        moment.cues.push({
          part: "guard",
          ability,
          owner,
          x: at.x,
          y: at.y,
          nth: 0,
        });
  }
  /** The stage of the seed that stood where it went off. */
  private stageAt(
    owner: string,
    ability: string,
    at: { x: number; y: number },
  ) {
    let stage = 0,
      nearest = 60;
    for (const seed of this.uses.get(keyOf(owner, ability))?.zones.values() ??
      []) {
      const d = Math.hypot(seed.x - at.x, seed.y - at.y);
      if (d < nearest) [nearest, stage] = [d, seed.stage];
    }
    return stage;
  }

  private followWindUps(
    next: Snapshot,
    fresh: GameEvent[],
    moment: SkillMoment,
  ) {
    for (const p of next.players) {
      const was = this.windUps.get(p.id);
      const now =
        p.charge && CHARACTERS[p.character].skills[p.charge.skill]?.id;
      if (was && was !== now) {
        this.windUps.delete(p.id);
        const cast = fresh.some(
          (e) => e.kind === "cast" && e.owner === p.id && e.abilityId === was,
        );
        if (!cast) moment.brokenOff.push(p.id);
      }
      if (now && was !== now && this.kitOf(now)?.windUp) {
        this.windUps.set(p.id, now);
        const at = { ability: now, owner: p.id, x: p.x, y: p.y, nth: 0 };
        moment.cues.push({ part: "windUp", ...at });
      }
    }
  }

  private followZones(
    next: Snapshot,
    fighters: Map<string, Fighter>,
    moment: SkillMoment,
  ) {
    const now = next.time;
    const here = new Map<string, Zone[]>();
    for (const zone of next.zones) {
      if (!this.kitOf(zone.ability.id)) continue;
      const key = keyOf(zone.owner, zone.ability.id);
      const zones = here.get(key);
      if (zones) zones.push(zone);
      else here.set(key, [zone]);
    }
    for (const [key, zones] of here) {
      const { owner, ability } = zones[0];
      const caster = fighters.get(owner);
      let use = this.uses.get(key);
      if (!use) {
        use = {
          ability: ability.id,
          owner,
          x: zones[0].x,
          y: zones[0].y,
          until: 0,
          strikes: 0,
          zones: new Map(),
        };
        this.uses.set(key, use);
      }
      this.strikesOf(use, zones, now, moment);
      use.until = Math.max(...zones.map((z) => zoneEnd(z, caster)));
      // It sounds from its newest strike (a storm's latest bolt).
      const at =
        zones.filter((z) => !callsBolts(z)).at(-1) ?? caster ?? zones[0];
      use.x = at.x;
      use.y = at.y;
      if (use.until > now && this.kitOf(use.ability)?.bed?.while === "zone")
        moment.beds.push(bedOf(key, use));
    }
    for (const [key, use] of this.uses)
      if (!here.has(key)) {
        this.strikesOf(use, [], now, moment);
        this.uses.delete(key);
        if (use.until <= now + ON_TIME && use.until > 0) this.end(use, moment);
      }
  }
  /** The zones' strikes and growth since the last snapshot. */
  private strikesOf(use: Use, zones: Zone[], now: number, moment: SkillMoment) {
    const cue = (part: ShotTrigger, at: ZoneSeen, nth: number) => {
      if (this.kitOf(use.ability)?.shots?.[part])
        moment.cues.push({
          part,
          ability: use.ability,
          owner: use.owner,
          x: at.x,
          y: at.y,
          nth,
        });
    };
    const present = new Set<number>();
    for (const zone of zones) {
      present.add(zone.id);
      if (callsBolts(zone)) continue;
      const seen = use.zones.get(zone.id);
      const { x, y, nextTick } = zone,
        sees = { x, y, nextTick, stage: seedStage(zone, now) };
      if (seen && nextTick > seen.nextTick) cue("tick", sees, use.strikes++);
      if (seen && sees.stage > seen.stage) cue("grow", sees, sees.stage);
      use.zones.set(zone.id, sees);
    }
    for (const [id, seen] of use.zones)
      if (!present.has(id)) {
        use.zones.delete(id);
        // Struck and gone between two snapshots.
        if (seen.nextTick <= now && seen.nextTick > now - 0.5)
          cue("tick", seen, use.strikes++);
      }
  }

  private followMoves(
    next: Snapshot,
    fighters: Map<string, Fighter>,
    moment: SkillMoment,
  ) {
    for (const [key, move] of this.moves) {
      const by = this.kitOf(move.ability)?.bed?.while;
      const p = fighters.get(move.owner);
      const standing = p && p.hp > 0 && !p.out;
      const until = p && isMovedBy(by) ? MOVES[by](p) : 0;
      // A plain dash out of a rush is not the rush any more.
      const dashedOff = by === "rush" && until > move.until + ON_TIME;
      if (standing && !dashedOff && until > next.time) {
        move.x = p.x;
        move.y = p.y;
        move.until = until;
        const left = p.ricochet?.left;
        if (left !== undefined && left < (move.bounces ?? left))
          moment.cues.push({ part: "bounce", ...placeOf(move), nth: 0 });
        move.bounces = left;
        moment.beds.push(bedOf(key, move));
        continue;
      }
      this.moves.delete(key);
      if (standing && !dashedOff) this.end(move, moment);
    }
  }
  private followHeld(next: Snapshot, moment: SkillMoment) {
    for (const p of next.players)
      CHARACTERS[p.character].skills.forEach(({ id: ability }, slot) => {
        const by = this.kitOf(ability)?.bed?.while;
        if (!isHeldBy(by)) return;
        const key = keyOf(p.id, ability);
        const hold = heldNow(by, p, slot, next);
        const use = this.held.get(key);
        if (hold) {
          if (use && hold.back && !use.back && this.kitOf(ability)?.shots?.turn)
            moment.cues.push({
              part: "turn",
              ability,
              owner: p.id,
              x: hold.x,
              y: hold.y,
              nth: 0,
            });
          const now = use
            ? Object.assign(use, hold)
            : { ability, owner: p.id, strikes: 0, zones: new Map(), ...hold };
          this.held.set(key, now);
          moment.beds.push(bedOf(key, now));
        } else if (use) {
          this.held.delete(key);
          const standing = by === "double" || (p.hp > 0 && !p.out);
          if (standing && (LETS_GO.has(by) || use.until <= next.time + ON_TIME))
            this.end(use, moment);
        }
      });
  }
  /** A turret's shot: it sounds where the turret stands, as it leaves. */
  private followTurrets(next: Snapshot, moment: SkillMoment) {
    const flying = new Set<number>();
    for (const shot of next.projectiles) {
      const ability = TURRETS.get(shot.ability.id);
      if (!ability || !this.kitOf(ability)?.shots?.fire) continue;
      flying.add(shot.id);
      if (!this.turretShots.has(shot.id))
        moment.cues.push({
          part: "fire",
          ...placeOf({ ability, owner: shot.owner, x: shot.x, y: shot.y }),
          nth: 0,
        });
    }
    this.turretShots = flying;
  }
  private end(use: Use, moment: SkillMoment) {
    if (this.kitOf(use.ability)?.end)
      moment.cues.push({ part: "end", ...placeOf(use), nth: 0 });
  }
}
/** Whose it is, and where. */
const placeOf = ({
  ability,
  owner,
  x,
  y,
}: Pick<Use, "ability" | "owner" | "x" | "y">) => ({ ability, owner, x, y });
const bedOf = (key: string, use: Use): SkillBed => ({
  key,
  ability: use.ability,
  owner: use.owner,
  x: use.x,
  y: use.y,
  until: use.until,
});
