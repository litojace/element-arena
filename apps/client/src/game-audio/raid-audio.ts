import type { Snapshot } from "@arena/shared";
import type { RaidBossId } from "../../../../packages/shared/src/raid";
import { heardAt } from "../battle-sounds";
import type { ClipVoice } from "../skill-audio/skill-audio";
import type { BossAttack } from "./boss-kit";
import { BOSS_SOUNDS } from "./bosses";
import type { FightSoundId } from "./fight-sounds";
import { longestWarning, type GameAudio, type PlayHow } from "./game-audio";
import { RaidTracker, type RaidCue } from "./raid-tracker";

/**
 * A raid's sounds: the boss's from its own recordings, the party's from the
 * fight's. What happens comes from the tracker; this decides who hears it
 * and how. A boss without recordings keeps its cues (audio.ts playRaid).
 */

/** A warning called off, or a run stopped, is gone in this long (s). */
const CUT = 0.09;
/** You help somebody up within this of them (RAID.reviveRange, and a bit). */
const BESIDE = 130;
const SAME_MOMENT = 0.05;

export class RaidAudio {
  private tracker = new RaidTracker((attack) => {
    const warning =
      this.boss && BOSS_SOUNDS[this.boss]?.attacks[attack]?.warning;
    return warning ? longestWarning(this.boss!, warning.clips) : 0;
  });
  /** The boss heard from its recordings now. */
  private boss?: RaidBossId;
  /** A Spire captain fights with that boss's attack: an Echo, not the boss. */
  private captain = false;
  private warnings = new Map<string, ClipVoice>();
  private run?: { attack: BossAttack; voice: ClipVoice };

  constructor(
    private game: GameAudio,
    /** Hold the mix down under a warning, whose blow is `left` seconds away. */
    private onWarning: (left: number) => void,
  ) {}

  /** This raid's boss sounds from its recordings: its old cues are silent. */
  get recorded() {
    return !!this.boss;
  }
  observe(next: Snapshot, me: string | null | undefined) {
    const raid = next.raid;
    this.captain = raid?.spire?.kind === "elite";
    this.boss = raid && this.game.hasBoss(raid.boss) ? raid.boss : undefined;
    const cues = this.tracker.observe(next);
    if (!cues.length) return;
    const ear = next.players.find((p) => p.id === me);
    for (const cue of cues) this.hear(cue, me, ear);
  }
  /** Out of the raid, or a new audio context. */
  quiet() {
    this.tracker.reset();
    this.boss = undefined;
    this.warnings.clear();
    this.run = undefined;
  }

  private hear(
    cue: RaidCue,
    me: string | null | undefined,
    ear?: { x: number; y: number },
  ) {
    switch (cue.what) {
      case "calledOff":
        this.warnings.get(cue.key)?.fade(CUT);
        this.warnings.delete(cue.key);
        return;
      case "stopped":
        if (this.run?.attack !== cue.attack) return;
        this.run.voice.fade(CUT);
        this.run = undefined;
        return;
      case "open":
        return void this.party("open", cue, ear, 1);
      case "down":
        return void this.party(
          cue.who === me ? "down-you" : "down-mate",
          cue,
          ear,
          1,
        );
      case "reviving":
        // Only for who is being helped up, and who helps.
        if (cue.who === me || (ear && apart(cue, ear) < BESIDE))
          this.party("reviving", cue, ear, 1, cue.nth);
        return;
      case "revived":
        return void this.party("revived", cue, ear, cue.who === me ? 1 : 0.7);
      case "moment":
        return this.captain ? undefined : this.hearBoss(cue, me, ear);
      case "prop":
        if (cue.who === undefined || cue.who === me)
          this.hearBoss(cue, me, ear);
        return;
      default:
        this.hearBoss(cue, me, ear);
    }
  }
  private hearBoss(
    cue: Extract<
      RaidCue,
      { what: "begins" | "warning" | "hit" | "run" | "moment" | "prop" }
    >,
    me: string | null | undefined,
    ear?: { x: number; y: number },
  ) {
    const boss = this.boss;
    if (!boss) return;
    const sounds = BOSS_SOUNDS[boss]!;
    // What it leaves (a copy, a lantern) is on screen; where it is, is not.
    const hidden = sounds.hides && cue.what !== "prop";
    const pan = hidden ? 0 : heardAt(cue, ear ?? {}).pan;
    const play = (
      name: string,
      part: Parameters<GameAudio["playPart"]>[2] | undefined,
      how: Partial<PlayHow>,
    ) =>
      part &&
      this.game.playPart(boss, name, part, {
        key: `boss:${name}`,
        gap: SAME_MOMENT,
        priority: 2,
        volume: 1,
        pan: pan * 0.5,
        ...how,
      });
    if (cue.what === "hit") this.warnings.delete(cue.key);
    if (cue.what === "moment")
      return void play(cue.moment, sounds.moments[cue.moment], {});
    if (cue.what === "prop") {
      const part = sounds.props?.[cue.prop];
      const gap = part?.gap ?? SAME_MOMENT;
      return void play(cue.prop, part, { nth: cue.nth, gap });
    }
    const attack = sounds.attacks[cue.attack];
    const name = `${cue.attack}:${cue.what}`;
    if (cue.what === "begins")
      return void play(name, attack?.begins, { priority: 3 });
    if (cue.what === "warning") {
      if (attack?.own && !(me && cue.targets.includes(me))) return;
      const voice = play(name, attack?.warning, { fit: cue.left, priority: 3 });
      if (!voice) return;
      this.warnings.set(cue.key, voice);
      this.onWarning(cue.left);
    } else if (cue.what === "run") {
      const voice = play(name, attack?.run, {});
      if (voice) this.run = { attack: cue.attack, voice };
    } else if (cue.nth % (attack?.every ?? 1) === 0)
      play(name, attack?.hit, { nth: cue.nth });
  }
  private party(
    part: FightSoundId,
    at: { x: number; y: number },
    ear: { x: number; y: number } | undefined,
    volume: number,
    nth = 0,
  ) {
    const { pan } = heardAt(at, ear ?? {});
    this.game.play(
      { sheet: "fight", part },
      {
        key: `raid:${part}`,
        gap: 0.25,
        priority: 3,
        volume,
        pan: pan * 0.5,
        nth,
      },
    );
  }
}
const apart = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);
