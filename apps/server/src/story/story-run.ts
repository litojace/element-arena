/**
 * One story stage being fought: who plays it, what its room counts, and
 * the ally rule's dizzy spells (docs/story/04-systems.md, sections 3 and
 * 3a). The room calls `observe` after every tick; the facts it fills are
 * all the server's own (the simulation's state and events), and they
 * become the stage's stars once the room is finished (fight-facts.ts).
 * Nothing a client sends reaches them.
 */
import {
  CHARACTERS,
  ULT_SLOT,
  maxHealth,
  type Fighter,
  type GameEvent,
} from "../../../../packages/shared/src/index.js";
import { STORY_ALLY } from "../../../../packages/shared/src/story/allies.js";
import {
  freshDeeds,
  freshFightFacts,
  judgeStars,
  type StoryFightFacts,
  type StoryRoundFacts,
} from "../../../../packages/shared/src/story/fight-facts.js";
import { storyEchoName } from "../../../../packages/shared/src/story/names.js";
import type { StoryRunStatus } from "../../../../packages/shared/src/story/result.js";
import type { StoryStageRecorded } from "../../../../packages/shared/src/story/rewards.js";
import type {
  StoryRoomPlan,
  StorySnapshot,
} from "../../../../packages/shared/src/story/room-plan.js";
import type {
  StoryChapter,
  StoryStage,
} from "../../../../packages/shared/src/story/types.js";
import { RaidArena } from "../raid.js";
import type { Arena } from "../simulation.js";
import { isSpireArena } from "../spire.js";
import { DeedCounter } from "./story-deeds.js";

/** Who fights a stage, and in which room. */
export interface StoryRunStart {
  accountId: string;
  /** The player's fighter id in the room. */
  playerId: string;
  chapter: StoryChapter;
  stage: StoryStage;
  plan: StoryRoomPlan;
}

export class StoryRun {
  readonly facts: StoryFightFacts;
  status: StoryRunStatus = "fighting";
  /** The star bits the fight earned (0 until it is won). */
  stars = 0;
  /** What the database answered for a saved win. */
  recorded?: StoryStageRecorded;
  /** The player's game has been told the result. */
  told = false;
  /** The allies' fighter ids, in the plan's order. */
  readonly allyIds: string[] = [];
  /** The foes seated at the start (a Spire room's Echoes come with its waves). */
  readonly foeIds = new Set<string>();
  /** What the room adds to the story's part of a snapshot (a floor game). */
  view?: () => Partial<StorySnapshot>;
  /** The stage's clock stopped before the room's end (stopClock). */
  private stoppedAt?: number;
  /** The foes who are captains of a match room (story-captain.ts). */
  readonly captainIds: string[] = [];
  /** What the player themselves did (the room's own hooks count here too). */
  readonly deeds = new DeedCounter();
  /** What the room adds to the story's part of a snapshot (an escort). */
  view?: () => Partial<StorySnapshot>;
  private lastEvent = 0;
  private lastPhase = "";
  private round: StoryRoundFacts | null = null;
  private readonly standing = new Map<string, boolean>();
  private readonly dizzySince = new Map<string, number>();
  /** Casts of each fighter's ultimate that hit someone. */
  private readonly landed = new Map<string, number>();
  /** A Spire room's wave under way: its number and when it came. */
  private wave = { number: 0, since: 0, cleared: false };

  constructor(readonly start: StoryRunStart) {
    this.facts = freshFightFacts("voltkit");
  }

  /** The player's fighter in the room. */
  player(arena: Arena) {
    return arena.players.find((p) => p.id === this.start.playerId);
  }

  /**
   * Stop the stage's clock here: what follows (First Tussle's last note)
   * isn't part of its time. Only the first call counts.
   */
  stopClock(arena: Arena) {
    this.stoppedAt ??= arena.playTime;
  }

  /** Count what the last tick did. Called after every tick of the room. */
  observe(arena: Arena) {
    const me = this.player(arena);
    if (!me || this.status !== "fighting") return;
    const phase = arena.phase;
    // The tick that ends a round ends it out of "playing": what it did
    // still counts (the knockout that ended it, the health it left).
    const fought = phase === "playing" || this.lastPhase === "playing";
    // Rounds are a match room's; a raid or Spire room is one fight.
    if (phase === "playing" && !this.round && !(arena instanceof RaidArena))
      this.round = this.newRound(me);
    this.readEvents(arena, me);
    this.countWaves(arena);
    if (fought && this.round) {
      const share = Math.max(0, me.hp) / this.full(arena, me);
      this.round.lowest = Math.min(this.round.lowest, share);
    }
    for (const p of [me, ...this.allies(arena)])
      this.countDown(arena, p, fought);
    if (phase === "playing") this.standUpAllies(arena);
    if (
      this.round &&
      this.lastPhase === "playing" &&
      (phase === "intermission" || phase === "finished")
    )
      this.closeRound(arena, me);
    this.lastPhase = phase;
    if (phase === "finished") this.finish(arena, me);
  }

  private newRound(me: Fighter): StoryRoundFacts {
    return {
      won: false,
      healthLeft: 1,
      lowest: 1,
      kosByPlayer: 0,
      foes: this.foeIds.size,
      onCircle: false,
      playerUltimates: 0,
      allyUltimates: this.allyIds.map(() => 0),
      champion: me.character,
      deeds: freshDeeds(),
    };
  }

  private allies(arena: Arena) {
    return arena.players.filter((p) => this.allyIds.includes(p.id));
  }

  private full(arena: Arena, p: Fighter) {
    return maxHealth(p.character, arena.mode, arena.players.length);
  }

  /** What the tick's events say: the player's deeds, knockouts, landed ultimates. */
  private readEvents(arena: Arena, me: Fighter) {
    for (const e of arena.events) {
      if (e.id <= this.lastEvent) continue;
      this.lastEvent = e.id;
      if (e.kind === "dash" && e.owner === me.id) this.deeds.dash();
      if (e.kind === "burst" && e.abilityId === "gem-bank" && e.owner === me.id)
        this.deeds.gemsBanked(e.value ?? 0);
      if (e.kind !== "hit") continue;
      if (!e.source) {
        this.countHazard(e, me);
        continue;
      }
      const source = arena.players.find((p) => p.id === e.source);
      if (!source) continue;
      const target = arena.players.find((p) => p.id === e.target);
      const onFoe = !!target && arena.teamOf(target) !== arena.teamOf(me);
      if (e.ko && source.id === me.id && onFoe && this.round)
        this.round.kosByPlayer++;
      if (e.ko && onFoe && arena.teamOf(source) === arena.teamOf(me))
        this.facts.foeDowns.push(arena.time);
      if (
        target?.id === me.id &&
        arena.teamOf(source) !== arena.teamOf(me) &&
        e.abilityId &&
        (e.value ?? 0) > 0
      )
        this.deeds.skillHit(e.abilityId);

      const ult = arena.kit(source).skills[ULT_SLOT]?.id;
      if (!ult || e.abilityId !== ult) continue;
      // One landed ultimate per cast, however many it hit.
      const casts = source.stats.ults ?? 0;
      if ((this.landed.get(source.id) ?? 0) >= casts) continue;
      this.landed.set(source.id, (this.landed.get(source.id) ?? 0) + 1);
      if (source.id === me.id) {
        this.facts.ultimatesLanded++;
        if (this.round) this.round.playerUltimates++;
      } else {
        const i = this.allyIds.indexOf(source.id);
        if (i >= 0 && this.round) this.round.allyUltimates[i]++;
      }
    }
  }

  /** A hit nobody is credited with: the court's own hazard (Arena.stepArena). */
  private countHazard(e: GameEvent, me: Fighter) {
    if (!e.abilityId?.startsWith("hazard-") || !e.target) return;
    if (e.target === me.id) this.facts.hazardHits++;
    else if (this.foeIds.has(e.target)) this.facts.hazardOnFoes++;
  }

  /** A Spire room's waves: each from when it came to when its last Echo fell. */
  private countWaves(arena: Arena) {
    if (!isSpireArena(arena)) return;
    const s = arena.spire.state;
    if (s.wave !== this.wave.number) {
      this.wave = { number: s.wave, since: arena.time, cleared: false };
      return;
    }
    if (s.wave > 0 && !this.wave.cleared && s.echoesLeft === 0) {
      this.wave.cleared = true;
      this.facts.waves.push(
        Math.round((arena.time - this.wave.since) * 1000) / 1000,
      );
    }
  }

  /** A fighter of the player's side going down: a down, or an ally's dizzy spell. */
  private countDown(arena: Arena, p: Fighter, fought: boolean) {
    const up = p.hp > 0;
    const was = this.standing.get(p.id) ?? true;
    this.standing.set(p.id, up);
    if (up) {
      this.dizzySince.delete(p.id);
      return;
    }
    if (!was || !fought) return;
    if (p.id === this.start.playerId) this.facts.downs++;
    else {
      const champion = p.character;
      this.facts.allyDowns[champion] =
        (this.facts.allyDowns[champion] ?? 0) + 1;
      this.dizzySince.set(p.id, arena.time);
    }
  }

  /** The ally rule: a dizzy ally stands up after its spell, at part of its health. */
  private standUpAllies(arena: Arena) {
    for (const p of this.allies(arena)) {
      const since = this.dizzySince.get(p.id);
      if (since === undefined || p.out) continue;
      if (arena.time - since < STORY_ALLY.dizzySeconds) continue;
      this.dizzySince.delete(p.id);
      this.standing.set(p.id, true);
      // A raid also forgets the down (no revive is owed).
      if (arena instanceof RaidArena) arena.standUp(p, STORY_ALLY.standsAt);
      else {
        p.hp = this.full(arena, p) * STORY_ALLY.standsAt;
        p.statuses = [];
        arena.event("heal", p, 0x7dffb0, Math.round(p.hp), p.id);
      }
    }
  }

  private closeRound(arena: Arena, me: Fighter) {
    const round = this.round!;
    const side = arena.teamOf(me);
    round.won = arena.roundWinnerTeam === side;
    round.deeds = this.deeds.endRound();
    round.healthLeft = Math.max(0, me.hp) / this.full(arena, me);
    round.onCircle =
      round.won &&
      arena.rule("crown") &&
      (arena.crown[side] ?? 0) >= arena.crownZone.holdSeconds;
    this.facts.rounds.push(round);
    this.round = null;
  }

  /** The room is finished: the facts are whole, and the stars follow. */
  private finish(arena: Arena, me: Fighter) {
    const f = this.facts;
    f.champion = me.character;
    f.won =
      !me.out &&
      (arena instanceof RaidArena
        ? arena.raid.result === "victory"
        : arena.winnerTeam !== null &&
          arena.winnerTeam !== undefined &&
          arena.winnerTeam === arena.teamOf(me));
    const seconds = this.stoppedAt ?? arena.playTime;
    f.seconds = Math.max(0.001, Math.round(seconds * 1000) / 1000);
    f.ultimatesCast = me.stats.ults ?? 0;
    f.deeds = this.deeds.stage;
    if (arena instanceof RaidArena) {
      // A Spire elite's only raid attack is the move it borrowed.
      f.borrowedHits = arena.attackHits[me.id] ?? 0;
      f.borrowedAnswers = arena.attackAnswers[me.id] ?? 0;
      // The Keeper's signature move, as its raid counts it for each raider
      // (the allies do their own: the star is the player's).
      f.pillars = arena.raid.contributions?.[me.id]?.pillars ?? 0;
      f.keeperFeat = arena.feat();
      f.phaseMisses = arena.raid.story?.tries ?? 0;
    }
    this.stars = judgeStars(this.start.stage.goals, f);
    this.status = f.won ? "won" : "lost";
  }
}

/** A fighter's display name in a story room: its champion's, an Echo's. */
export const storyFighterName = (
  champion: Fighter["character"],
  echo: boolean,
) =>
  echo ? storyEchoName(CHARACTERS[champion].name) : CHARACTERS[champion].name;
