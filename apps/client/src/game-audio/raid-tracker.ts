import type { Snapshot } from "@arena/shared";
import type { RaidState } from "../../../../packages/shared/src/raid";
import type { BossAttack, BossMoment, BossProp } from "./boss-kit";
import { propCues } from "./raid-props";

/**
 * What happens in a raid, read from its snapshots: which warnings start,
 * land or are called off, when the boss opens, changes chapter or falls,
 * who goes down and gets up. It plays nothing itself (raid-audio.ts does)
 * and keeps no timer: a warning is as long as the raid says it is.
 */

interface Place {
  x: number;
  y: number;
}
export type RaidCue =
  /** A warning longer than its sound begins: it lies on somebody till then. */
  | ({ what: "begins"; attack: BossAttack } & Place)
  /** Get ready: the blow lands in `left` seconds. */
  | ({
      what: "warning";
      attack: BossAttack;
      key: string;
      left: number;
      /** The raiders this attack is meant for, if it names any. */
      targets: string[];
    } & Place)
  /** That warning was called off (the boss is staggered, or changes its mind). */
  | { what: "calledOff"; key: string }
  /** It lands; `nth` in a chain of them. */
  | ({ what: "hit"; attack: BossAttack; key: string; nth: number } & Place)
  /** The boss is running with this attack; and it stands still again. */
  | ({ what: "run"; attack: BossAttack } & Place)
  | { what: "stopped"; attack: BossAttack }
  | ({ what: "moment"; moment: BossMoment } & Place)
  /** Something it left behind comes, goes or takes a step; `who`: only theirs. */
  | ({ what: "prop"; prop: BossProp; nth: number; who?: string } & Place)
  /** The boss can be hurt now: hit it. */
  | ({ what: "open" } & Place)
  | ({ what: "down"; who: string } & Place)
  /** Somebody is being helped up: another quarter of the way. */
  | ({ what: "reviving"; who: string; nth: number } & Place)
  | ({ what: "revived"; who: string } & Place);

/**
 * Warnings of one attack that land this close together are one (s): a Twin
 * Slam's two rings are 0.6 apart.
 */
const TOGETHER = 0.65;
/** A chain's next blow comes within this of the last (s). */
const CHAIN = 1.4;
/** Two snapshots: a warning gone this close to its blow has landed (s). */
const ON_TIME = 0.07;
/** A boss faster than this is running (px/s); a knock moves it less. */
const RUNNING = 240;
/** A run starts this soon after its warning, or it never does (s). */
const RUN_STARTS = 0.3;
const QUARTERS = 4;

interface Warned extends Place {
  attack: BossAttack;
  key: string;
  at: number;
  /** Its sound has started (or another's, for them both). */
  sounded: boolean;
}

export class RaidTracker {
  private last?: { snapshot: Snapshot; raid: RaidState };
  private warned = new Map<number, Warned>();
  private lastHit = new Map<BossAttack, { at: number; nth: number }>();
  /** The attack whose warning just ended, and whether the boss runs with it. */
  private run?: { attack: BossAttack; since: number; on: boolean };

  /**
   * `reach`: how long before its blow an attack's sound can start (s); a
   * longer warning waits for that.
   */
  constructor(private reach: (attack: BossAttack) => number) {}

  reset() {
    this.last = undefined;
    this.warned.clear();
    this.lastHit.clear();
    this.run = undefined;
  }

  observe(next: Snapshot): RaidCue[] {
    const raid = next.raid;
    if (!raid) {
      this.reset();
      return [];
    }
    const last = this.last;
    this.last = { snapshot: next, raid };
    // The first look at a raid, or another try: what stands is not new.
    if (
      !last ||
      last.raid.seed !== raid.seed ||
      next.time < last.snapshot.time ||
      (last.raid.result && !raid.result)
    ) {
      this.reset();
      this.last = { snapshot: next, raid };
      return this.warnings(next, raid);
    }
    const cues = this.warnings(next, raid);
    // The Spire's waves have no boss, but a party.
    const boss = next.players.find((p) => p.id === raid.bossId);
    if (boss) {
      const was = last.snapshot.time;
      cues.push(...this.running(next, last.snapshot, boss));
      cues.push(...propCues({ next, was, last: last.raid, raid, boss }));
      cues.push(...bossMoments(next, last, raid, boss));
    }
    cues.push(...partyMoments(next, last.raid, raid));
    return cues;
  }

  private warnings(next: Snapshot, raid: RaidState): RaidCue[] {
    const cues: RaidCue[] = [];
    const now = next.time;
    const standing = new Set(raid.warnings.map((w) => w.id));
    for (const [id, w] of this.warned) {
      if (standing.has(id)) continue;
      this.warned.delete(id);
      if (now >= w.at - ON_TIME && !raid.result) {
        cues.push({
          what: "hit",
          attack: w.attack,
          key: w.key,
          nth: this.nth(w.attack, now),
          x: w.x,
          y: w.y,
        });
        // Another blow that lands while it runs is not the run.
        if (!this.run?.on)
          this.run = { attack: w.attack, since: now, on: false };
      } else if (w.sounded && !this.alike(w, true))
        cues.push({ what: "calledOff", key: w.key });
    }
    if (next.phase !== "playing") return cues;
    for (const w of raid.warnings) {
      const { id, x, y, at } = w;
      const attack = attackOf(w);
      // It may move (it follows its raider) or land later than it said.
      let warned = this.warned.get(id);
      if (!warned) {
        warned = { attack, key: `${id}`, at, x, y, sounded: false };
        const other = this.alike(warned);
        this.warned.set(id, warned);
        if (at - now > this.reach(attack) && !other)
          cues.push({ what: "begins", attack, x, y });
      }
      Object.assign(warned, { x, y, at });
      const left = at - now;
      if (warned.sounded || left <= 0 || left > this.reach(attack)) continue;
      const twin = this.alike(warned, true);
      warned.sounded = true;
      if (twin) warned.key = twin.key;
      else {
        const { key } = warned;
        const targets = targetsOf(raid, attack);
        cues.push({ what: "warning", attack, key, left, targets, x, y });
      }
    }
    return cues;
  }
  /** Another warning of the same blow (one that sounds already, if asked). */
  private alike(w: Warned, sounded = false) {
    for (const other of this.warned.values())
      if (
        other !== w &&
        (other.sounded || !sounded) &&
        other.attack === w.attack &&
        Math.abs(other.at - w.at) < TOGETHER
      )
        return other;
    return undefined;
  }
  private nth(attack: BossAttack, now: number) {
    const before = this.lastHit.get(attack);
    // Rocks that land in the same moment are one blow.
    const same = before && now - before.at < ON_TIME;
    const nth =
      before && now - before.at < CHAIN ? before.nth + (same ? 0 : 1) : 0;
    this.lastHit.set(attack, { at: now, nth });
    return nth;
  }

  private running(next: Snapshot, last: Snapshot, boss: Place): RaidCue[] {
    const run = this.run;
    if (!run) return [];
    const was = last.players.find((p) => p.id === next.raid!.bossId);
    const seconds = next.time - last.time;
    if (!was || seconds <= 0) return [];
    const fast =
      next.phase === "playing" &&
      Math.hypot(boss.x - was.x, boss.y - was.y) / seconds > RUNNING;
    if (!run.on && fast) {
      run.on = true;
      return [{ what: "run", attack: run.attack, x: boss.x, y: boss.y }];
    }
    if (run.on ? !fast : next.time - run.since > RUN_STARTS) {
      this.run = undefined;
      if (run.on) return [{ what: "stopped", attack: run.attack }];
    }
    return [];
  }
}

/** A twin that was not discharged bursts under its charge's own name. */
const attackOf = (w: RaidState["warnings"][number]): BossAttack =>
  w.overload ? "overload" : w.kind;
/** Everyone the standing warnings of this attack are meant for. */
const targetsOf = (raid: RaidState, attack: BossAttack) =>
  raid.warnings.flatMap((w) =>
    attackOf(w) === attack && w.targetId ? [w.targetId] : [],
  );
/** Until when the boss can be hurt for more. */
const openUntil = (raid: RaidState) =>
  Math.max(
    raid.exposedUntil,
    raid.staggerUntil,
    ...(raid.twins ?? []).map((t) => t.exposedUntil),
  );

function bossMoments(
  next: Snapshot,
  last: { snapshot: Snapshot; raid: RaidState },
  raid: RaidState,
  boss: Place & { hp: number },
): RaidCue[] {
  const cues: RaidCue[] = [];
  const moment = (name: BossMoment, at: Place = boss) =>
    cues.push({ what: "moment", moment: name, x: at.x, y: at.y });
  const before = last.snapshot.players.find((p) => p.id === raid.bossId);
  const beaten =
    (raid.result === "victory" && last.raid.result !== "victory") ||
    // One twin down is not the end of them.
    (!raid.twins && boss.hp <= 0 && !!before && before.hp > 0);
  if (beaten) {
    moment("beaten");
    return cues;
  }
  if (raid.result) return cues;
  raid.pillars.forEach((pillar, i) => {
    const was = last.raid.pillars[i];
    if (pillar.broken && was && !was.broken) moment("pillar", pillar);
  });
  if (
    openUntil(raid) > next.time &&
    openUntil(last.raid) <= last.snapshot.time &&
    next.phase === "playing"
  )
    cues.push({ what: "open", x: boss.x, y: boss.y });
  if (raid.phase > last.raid.phase) moment("chapter");
  if (raid.closingRadius !== undefined && last.raid.closingRadius === undefined)
    moment("ring", { x: 800, y: 450 });
  return cues;
}

function partyMoments(
  next: Snapshot,
  last: RaidState,
  raid: RaidState,
): RaidCue[] {
  const cues: RaidCue[] = [];
  for (const { id, x, y, hp } of next.players) {
    const was = last.downed[id],
      down = raid.downed[id];
    if (down && !was) cues.push({ what: "down", who: id, x, y });
    else if (was && !down && hp > 0)
      cues.push({ what: "revived", who: id, x, y });
    else if (was && down) {
      const quarter = Math.floor(down.progress * QUARTERS);
      if (quarter > Math.floor(was.progress * QUARTERS) && quarter < QUARTERS)
        cues.push({ what: "reviving", who: id, nth: quarter - 1, x, y });
    }
  }
  return cues;
}
