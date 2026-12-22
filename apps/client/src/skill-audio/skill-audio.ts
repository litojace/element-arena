import {
  CHARACTERS,
  type CharacterId,
  type Fighter,
  type GameEvent,
  type Snapshot,
} from "@arena/shared";
import { heardAt, OTHERS_VOLUME } from "../battle-sounds";
import { BedVoices, type BedWanted } from "./bed-voices";
import { isHidden } from "./held";
import type { Clip, SkillKit, SoundPart } from "./kit";
import { CHAMPION_SOUNDS } from "./kits";
import { Crowd, OTHERS_TAIL, OwnRings, type Weight } from "./make-room";
import { SheetLibrary, type SheetFetcher } from "./sheet-library";
import {
  keyOf,
  SkillTracker,
  type SkillBed,
  type SkillCue,
} from "./skill-tracker";

/**
 * The champions' recorded skill sounds in a match: what the tracker reads
 * from the snapshots, played from the champions' sheets. A champion without
 * recorded sounds, or whose sheet isn't decoded, keeps its synthesized cast
 * (battle-sounds.ts): `plays` says which.
 */

/** One stretch of a recording to play once (audio.ts `playClip`). */
export interface ClipCall {
  buffer: AudioBuffer;
  /** Its place in the recording (s); the whole of it without one. */
  span?: { at: number; length: number };
  gain: number;
  rate: number;
  pan: number;
  /** As a SoundCall's (battle-sounds.ts). */
  key: string;
  gap: number;
  priority: 1 | 2;
  /** A basic attack: others' give way before their skills do. */
  basic: boolean;
  /** Only this much of it (s), then a fade. The whole of it without one. */
  tail?: { keep: number; fade: number };
}
/** A sound under way: to end before its time, or to drop to `to` of itself. */
export interface ClipVoice {
  fade(seconds: number, to?: number): void;
}
/** What this needs of the audio manager: its effects bus and voices. */
export interface SkillOutput {
  /** The running context and the effects bus, or nothing while silent. */
  effects(): { ctx: AudioContext; bus: AudioNode } | undefined;
  playClip(call: ClipCall): ClipVoice | undefined;
}

/**
 * Beds at once: yours always, then others' up to this many. One already
 * playing keeps its place (else two as far away would take turns, each
 * chopped up), and a free place goes to the nearest.
 */
export const MAX_BEDS = 3;
/**
 * Others' beds while you only watch (knocked out, or a spectator): 5 dB
 * lower. None of your own sounds stand out of them then, so at full level
 * they run together into one carpet over the others' hits.
 */
export const WATCHING_BEDS = 10 ** (-5 / 20);
/** A press waits this long for the server's cast before it is forgotten. */
const PRESS_WAITS = 2.5;
/** A refused cast's sound, or a wind-up broken off, is gone in this long. */
const BREAK_FADE = 0.08;
/** Repeats differ by up to this much in pitch and speed, either way. */
const VARY = 0.025;
const SAME_MOMENT = 0.05;

const HOME = new Map<string, CharacterId>(
  Object.values(CHAMPION_SOUNDS).flatMap((sounds) =>
    Object.keys(sounds.skills).map((id) => [id, sounds.champion] as const),
  ),
);
const BASICS = new Set(Object.values(CHARACTERS).map((c) => c.basic.id));
const ULTIMATES = new Set(
  Object.values(CHARACTERS).map((c) => c.skills.at(-1)!.id),
);
/** What a part of a skill is worth when there isn't room for everything. */
const weightOf = (ability: string, part: string): Weight => {
  if (part === "windUp") return "warning";
  if (BASICS.has(ability) || (part !== "cast" && part !== "end"))
    return "small";
  return ULTIMATES.has(ability) ? "warning" : "skill";
};
/** An ability's sound parts, if its champion has recorded ones. */
export const kitOf = (ability: string): SkillKit | undefined =>
  CHAMPION_SOUNDS[HOME.get(ability)!]?.skills[ability];

/**
 * The gain that plays a clip at a part's level. A mono sound in the middle
 * of a stereo panner loses 3 dB a side; the levels (kits/levels.ts) are what
 * comes out of it, as for the synthesized casts, so that is given back.
 */
const gainFor = (db: number, clip: Clip) =>
  Math.SQRT2 * 10 ** ((db - clip.db) / 20);

interface Press {
  at: number;
  voice?: ClipVoice;
}

export class SkillAudio {
  readonly sheets: SheetLibrary;
  readonly beds = new BedVoices();
  private tracker = new SkillTracker(kitOf);
  /** Your casts and wind-ups already heard on the press, by what they are. */
  private presses = new Map<string, Press>();
  /** Wind-ups under way, by who is winding up. */
  private windUps = new Map<string, ClipVoice>();
  /** Your chain under way (Mochi Pound), as the last snapshot had it. */
  private chain?: Fighter["pound"];
  private crowd = new Crowd();
  private rings = new OwnRings();
  /** The clip each part played last, so it is not played twice running. */
  private lastClip = new Map<string, string>();

  constructor(
    private out: SkillOutput,
    fetcher?: SheetFetcher,
  ) {
    this.sheets = new SheetLibrary((c) => CHAMPION_SOUNDS[c], fetcher);
  }

  /** Is this ability heard from its recordings (else it is synthesized)? */
  plays(ability: string | undefined) {
    const champion = HOME.get(ability ?? "");
    return !!champion && !!this.sheets.ready(champion);
  }
  /** This event's sound is a skill's part, which `observe` plays. */
  takes(event: GameEvent) {
    return (
      (event.kind === "cast" ||
        event.kind === "beam" ||
        event.kind === "burst") &&
      this.plays(event.abilityId)
    );
  }
  /** Your own press: its cast, or its wind-up. False: no recording here. */
  press(ability: string, me: string) {
    if (!this.plays(ability)) return false;
    const kit = kitOf(ability)!;
    const name = kit.windUp ? "windUp" : "cast";
    const voice = this.play(kit[name]!, name, ability, me, {
      volume: 1,
      pan: 0,
      priority: 2,
      nth: this.strikeOf(ability),
    });
    this.presses.set(pressKey(name, ability), { at: this.now(), voice });
    return true;
  }
  /** Which strike of its chain your press of this ability is (0 first). */
  private strikeOf(ability: string) {
    const skills = CHARACTERS[HOME.get(ability)!].skills;
    return this.chain && skills[this.chain.skill]?.id === ability
      ? this.chain.step
      : 0;
  }
  /**
   * The server never took your press of this ability: its sound ends early.
   * No ability: a wind-up (cast-prediction.ts doesn't say which).
   */
  refused(ability?: string) {
    for (const [key, press] of this.presses)
      if (
        ability ? key === pressKey("cast", ability) : key.startsWith("windUp")
      )
        press.voice?.fade(BREAK_FADE);
  }
  /** A room's snapshot: play what its skills do, hold the beds they need. */
  observe(next: Snapshot, me: string | null | undefined) {
    const { cues, beds, brokenOff } = this.tracker.observe(next);
    for (const owner of brokenOff) this.windUps.get(owner)?.fade(BREAK_FADE);
    const listener = next.players.find((p) => p.id === me);
    this.chain = listener?.pound;
    const ear = { x: listener?.x, y: listener?.y };
    // Winding up doesn't show a hidden fighter yet (the cast does).
    const hidden = new Set(next.players.filter(isHidden).map((p) => p.id));
    for (const cue of cues)
      if (cue.part !== "windUp" || cue.owner === me || !hidden.has(cue.owner))
        this.cue(cue, me, ear);
    const watching = !listener || listener.hp <= 0 || !!listener.out;
    this.hold(beds, next.time, me, ear, watching ? WATCHING_BEDS : 1);
  }
  /** Out of the match, or a new audio context: nothing goes on. */
  quiet() {
    this.beds.quiet(this.out.effects()?.ctx);
    this.tracker.reset();
    this.presses.clear();
    this.windUps.clear();
    this.crowd.clear();
    this.rings.clear();
    this.chain = undefined;
  }

  private now() {
    return this.out.effects()?.ctx.currentTime ?? 0;
  }
  private cue(
    cue: SkillCue,
    me: string | null | undefined,
    ear: { x?: number; y?: number },
  ) {
    if (!this.plays(cue.ability)) return;
    const mine = cue.owner === me;
    if (mine && (cue.part === "cast" || cue.part === "windUp")) {
      // Heard on the press already: the server's word for it is its echo.
      const key = pressKey(cue.part, cue.ability),
        press = this.presses.get(key);
      this.presses.delete(key);
      if (press && this.now() - press.at < PRESS_WAITS) {
        if (cue.part === "windUp" && press.voice)
          this.windUps.set(cue.owner, press.voice);
        return;
      }
    }
    const kit = kitOf(cue.ability)!;
    const part =
      cue.part === "windUp" || cue.part === "cast" || cue.part === "end"
        ? kit[cue.part]
        : kit.shots?.[cue.part];
    if (!part || (part.yoursOnly && !mine)) return;
    const { pan, near } = heardAt(cue, ear);
    const voice = this.play(part, cue.part, cue.ability, cue.owner, {
      volume: mine ? 1 : OTHERS_VOLUME * near,
      pan: mine ? pan * 0.5 : pan,
      priority: mine ? 2 : 1,
      nth: cue.nth,
    });
    if (cue.part === "windUp" && voice) this.windUps.set(cue.owner, voice);
  }
  private play(
    part: SoundPart,
    name: string,
    ability: string,
    owner: string,
    how: { volume: number; pan: number; priority: 1 | 2; nth: number },
  ) {
    const { buffer, clips } = this.sheetOf(ability)!;
    const clip = clips[this.pick(part, `${ability}:${name}`, how.nth)];
    const mine = how.priority === 2,
      now = this.now(),
      room = this.crowd.join(now, weightOf(ability, name));
    if (mine) this.rings.yieldTo(ability, now);
    const ctx = this.out.effects()?.ctx;
    if (ctx) this.beds.dip(ctx, keyOf(owner, ability));
    const voice = this.out.playClip({
      buffer,
      span: { at: clip.at, length: clip.length },
      gain: gainFor(part.db, clip) * how.volume * (mine ? 1 : room),
      rate: 1 + (Math.random() * 2 - 1) * VARY,
      pan: how.pan,
      key: `skill:${owner}:${ability}:${name}`,
      gap: SAME_MOMENT,
      priority: how.priority,
      basic: BASICS.has(ability),
      // (A wind-up lasts as long as what it warns of.)
      tail: mine || name === "windUp" ? undefined : OTHERS_TAIL,
    });
    // An ultimate rings out, whatever comes after it.
    if (mine && voice && !ULTIMATES.has(ability))
      this.rings.add(ability, now, voice);
    return voice;
  }
  private pick(part: SoundPart, name: string, nth: number) {
    const { clips } = part;
    if (part.pick === "nth") return clips[Math.min(nth, clips.length - 1)];
    const others = clips.filter((c) => c !== this.lastClip.get(name));
    const from = others.length ? others : clips;
    const clip = from[Math.floor(Math.random() * from.length)];
    this.lastClip.set(name, clip);
    return clip;
  }
  private sheetOf(ability: string) {
    const champion = HOME.get(ability);
    const buffer = champion && this.sheets.ready(champion);
    if (!champion || !buffer) return undefined;
    const clips: Readonly<Record<string, Clip>> =
      CHAMPION_SOUNDS[champion]!.sheet.clips;
    return { buffer, clips };
  }
  private hold(
    beds: SkillBed[],
    time: number,
    me: string | null | undefined,
    ear: { x?: number; y?: number },
    /** On others' beds, over their usual place under yours. */
    others: number,
  ) {
    const effects = this.out.effects();
    if (!effects) return;
    const playing = this.beds.playing;
    const heard = beds
      .filter((bed) => this.plays(bed.ability))
      .map((bed) => ({ bed, mine: bed.owner === me }))
      .filter((h) => h.mine || !kitOf(h.bed.ability)!.bed!.yoursOnly)
      .map(({ bed, mine }) => ({
        bed,
        mine,
        playing: playing.includes(bed.key),
        ...heardAt(bed, ear),
      }))
      .sort(
        (a, b) =>
          Number(b.mine) - Number(a.mine) ||
          Number(b.playing) - Number(a.playing) ||
          b.near - a.near,
      )
      .filter((h, i) => h.mine || i < MAX_BEDS);
    const wanted = heard.map(({ bed, mine, pan, near }): BedWanted => {
      const { buffer, clips } = this.sheetOf(bed.ability)!;
      const part = kitOf(bed.ability)!.bed!;
      const clip = clips[part.clip];
      return {
        key: bed.key,
        buffer,
        from: clip.at,
        to: clip.at + clip.length,
        gain:
          gainFor(part.db, clip) * (mine ? 1 : OTHERS_VOLUME * near * others),
        pan: mine ? pan * 0.5 : pan,
        left: bed.until - time,
        rise: part.rise,
        fall: part.fall,
      };
    });
    this.beds.sync(effects.ctx, effects.bus, wanted);
  }
}
const pressKey = (part: string, ability: string) => `${part}:${ability}`;
