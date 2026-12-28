import type { RaidBossId } from "../../../../packages/shared/src/raid";
import { ClipPicker, gainFor } from "../skill-audio/clip-picker";
import type { Clip, SoundPart, SoundSheet } from "../skill-audio/kit";
import { SheetLibrary, type SheetFetcher } from "../skill-audio/sheet-library";
import type { ClipCall, ClipVoice } from "../skill-audio/skill-audio";
import { BOSS_SOUNDS } from "./bosses";
import { COURT_SOUNDS, type CourtSoundId } from "./court-sounds";
import { MATCH_SOUNDS, type MatchSoundId } from "./match-sounds";
import { FIGHT_SOUNDS, type FightSoundId } from "./fight-sounds";
import { FISHING_SOUNDS, type FishingSoundId } from "./fishing-sounds";
import { MENU_SOUNDS, type MenuSoundId } from "./menu-sounds";
import { PITCH_SOUNDS, type PitchSoundId } from "./pitch-sounds";

/**
 * The game's recorded sounds that are not a champion's skills: a sheet for
 * every fight, one for the courts' hazards, one for what else a match says,
 * one for the menus, two for the Plaza (its pitch, and fishing), one for
 * each raid boss. All but the last stay decoded from launch; a boss's comes
 * with its raid. While a sheet isn't there, its sounds are synthesized as
 * before (battle-sounds.ts, playRaid) or, on the Plaza, silent.
 */

/** One recorded sound: which sheet, which of its parts. */
export type RecordedSound =
  | { sheet: "fight"; part: FightSoundId }
  | { sheet: "courts"; part: CourtSoundId }
  | { sheet: "match"; part: MatchSoundId }
  | { sheet: "menus"; part: MenuSoundId }
  | { sheet: "pitch"; part: PitchSoundId }
  | { sheet: "fishing"; part: FishingSoundId };
type GameSheet = RecordedSound["sheet"] | RaidBossId;

/** The sheets every player has from launch. */
const LISTS: Record<
  RecordedSound["sheet"],
  { sheet: SoundSheet; parts: Readonly<Record<string, SoundPart>> }
> = {
  fight: FIGHT_SOUNDS,
  courts: COURT_SOUNDS,
  match: MATCH_SOUNDS,
  menus: MENU_SOUNDS,
  pitch: PITCH_SOUNDS,
  fishing: FISHING_SOUNDS,
};
const ALWAYS = Object.keys(LISTS) as RecordedSound["sheet"][];
const isList = (name: GameSheet): name is RecordedSound["sheet"] =>
  name in LISTS;
const sheetOf = (name: GameSheet): { sheet: SoundSheet } | undefined =>
  isList(name) ? LISTS[name] : BOSS_SOUNDS[name];

/** How this one is played: the rest of a ClipCall. */
export type PlayHow = Pick<ClipCall, "key" | "gap" | "priority" | "pan"> & {
  volume: number;
  /** Which of a "nth" part's clips. */
  nth?: number;
  /** Fit it into this many seconds, by the speed it is played at. */
  fit?: number;
};

/** Repeats differ by up to this much in pitch and speed, either way. */
const VARY = 0.03;
/** A warning is played at most this much slower or faster to fit. */
const SLOWEST = 0.8,
  FASTEST = 1.25;

export class GameAudio {
  readonly sheets: SheetLibrary<GameSheet>;
  private picker = new ClipPicker();

  /** The raid's boss, whose sheet is kept. */
  private boss?: RaidBossId;
  constructor(
    private playClip: (call: ClipCall) => ClipVoice | undefined,
    fetcher?: SheetFetcher,
  ) {
    this.sheets = new SheetLibrary(sheetOf, fetcher);
  }

  /** Have the sheets of every fight and, in a raid, its boss's. */
  want(context: BaseAudioContext, boss?: RaidBossId) {
    this.boss = boss;
    return this.sheets.want(context, this.names(boss));
  }
  /** What was wanted last, the raid's boss still among it. */
  again(context: BaseAudioContext) {
    return this.want(context, this.boss);
  }
  get loading() {
    return this.sheets.busy;
  }
  settled(boss?: RaidBossId) {
    return this.sheets.settled(this.names(boss));
  }
  /** Is this boss heard from its recordings? */
  hasBoss(boss: RaidBossId) {
    return !!this.sheets.ready(boss);
  }
  has(sound: RecordedSound) {
    return !!this.sheets.ready(sound.sheet);
  }
  play(sound: RecordedSound, how: PlayHow) {
    const part = LISTS[sound.sheet].parts[sound.part];
    return this.playPart(sound.sheet, sound.part, part, how);
  }
  /** Where a sound's loop is and how loud, for what holds it (a BedWanted's
   * part). Nothing while its sheet isn't there. */
  loopOf(sound: RecordedSound) {
    const buffer = this.sheets.ready(sound.sheet);
    if (!buffer) return undefined;
    const { sheet, parts } = LISTS[sound.sheet],
      part = parts[sound.part],
      clip = sheet.clips[part.clips[0]];
    return {
      buffer,
      from: clip.at,
      to: clip.at + clip.length,
      gain: gainFor(part.db, clip),
    };
  }
  /** A boss's part, which has its own list (bosses/). */
  playPart(sheet: GameSheet, name: string, part: SoundPart, how: PlayHow) {
    const buffer = this.sheets.ready(sheet);
    if (!buffer) return undefined;
    const clips: Readonly<Record<string, Clip>> = sheetOf(sheet)!.sheet.clips;
    const id = how.fit
      ? nearestLength(part.clips, clips, how.fit)
      : this.picker.pick(part, `${sheet}:${name}`, how.nth ?? 0);
    const clip = clips[id];
    return this.playClip({
      buffer,
      span: { at: clip.at, length: clip.length },
      gain: gainFor(part.db, clip) * how.volume,
      rate: how.fit
        ? Math.min(FASTEST, Math.max(SLOWEST, clip.length / how.fit))
        : 1 + (Math.random() * 2 - 1) * VARY,
      pan: how.pan,
      key: how.key,
      gap: how.gap,
      priority: how.priority,
      basic: false,
    });
  }
  private names(boss?: RaidBossId): readonly GameSheet[] {
    return boss && BOSS_SOUNDS[boss] ? [...ALWAYS, boss] : ALWAYS;
  }
}

/** The clip whose length is nearest, as a speed (twice as long = half). */
function nearestLength(
  ids: readonly string[],
  clips: Readonly<Record<string, Clip>>,
  seconds: number,
) {
  const off = (id: string) => Math.abs(Math.log(clips[id].length / seconds));
  return ids.reduce((best, id) => (off(id) < off(best) ? id : best));
}
/** The longest a warning of these clips can be, slowed down all it may be. */
export const longestWarning = (boss: RaidBossId, ids: readonly string[]) => {
  const { clips } = BOSS_SOUNDS[boss]!.sheet;
  return Math.max(...ids.map((id) => clips[id].length)) / SLOWEST;
};
