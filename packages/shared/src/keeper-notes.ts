/**
 * The Keepers' notes (docs/keeper-notes.md): winning a story chapter's last
 * stage gives you its Keeper's note of the scale, DO to TI, and the finale's
 * the high DO. Sounded by the Plaza's fountain, a note rings on there for a
 * while; all eight ringing at once wake it.
 *
 * Nothing is granted or stored: the won stage is the proof (as the Keepers
 * in your den, docs/den-keepers.md). The server holds the rules
 * (apps/server/src/plaza-notes.ts); the browser plays and draws them.
 */
import { elementTone } from "./element-tones.js";
import { PLAZA_FOUNTAIN } from "./plaza.js";
import { RAID_BOSSES, type RaidBossId } from "./raid-roster.js";
import type { StoryChapterId, StoryStageId } from "./story/types.js";

interface Note<Id extends string> {
  id: Id;
  /** The chapter whose last stage gives it. */
  chapter: StoryChapterId;
  /** Its Keeper; null: the finale's, told only by the story itself. */
  keeper: RaidBossId | null;
  /** Its Keeper's element's (--el-*), as the story shows it everywhere. */
  color: string;
  /** Semitones above the low DO (C5). */
  semitone: number;
}
const of = <Id extends string>(
  id: Id,
  chapter: StoryChapterId,
  boss: RaidBossId,
  semitone: number,
) => ({
  id,
  chapter,
  keeper: boss,
  color: elementTone(RAID_BOSSES[boss].element),
  semitone,
});

/** The scale, low to high: the order the story meets the Keepers in. */
export const KEEPER_NOTES = [
  of("do", "c1", "grumblecrag", 0),
  of("re", "c2", "tidewyrm", 2),
  of("mi", "c3", "gloomshade", 4),
  of("fa", "c4", "somnara", 5),
  of("sol", "c5", "prismatail", 7),
  of("la", "c6", "emberwing", 9),
  of("ti", "c7", "storm-twins", 11),
  // The finale's, in Nature's green.
  {
    id: "high-do",
    chapter: "finale",
    keeper: null,
    color: elementTone("Nature"),
    semitone: 12,
  },
] as const satisfies readonly Note<string>[];
export type KeeperNoteId = (typeof KEEPER_NOTES)[number]["id"];
export type KeeperNote = Note<KeeperNoteId>;
export const NOTE_IDS: readonly KeeperNoteId[] = KEEPER_NOTES.map((n) => n.id);
export const isNoteId = (v: unknown): v is KeeperNoteId =>
  (NOTE_IDS as readonly unknown[]).includes(v);
export const keeperNote = (id: KeeperNoteId) =>
  KEEPER_NOTES.find((n) => n.id === id)!;

/** The notes won with these stages, given each chapter's last one. */
export function notesWon(
  wonStages: Iterable<StoryStageId>,
  chapters: readonly { id: StoryChapterId; finale: StoryStageId }[],
): KeeperNoteId[] {
  const won = new Set(wonStages);
  const done = new Set(
    chapters.filter((c) => won.has(c.finale)).map((c) => c.id),
  );
  return KEEPER_NOTES.filter((n) => done.has(n.chapter)).map((n) => n.id);
}

/** Who hears the notes you play: your party (without one, only you), or
 * everyone near. You choose on the keys; the server sends the sound. */
export const NOTE_AUDIENCES = ["party", "plaza"] as const;
export type NoteAudience = (typeof NOTE_AUDIENCES)[number];
/** An app from before the choice names none: everyone near, as it was. */
export const noteAudience = (v: unknown): NoteAudience =>
  v === "party" ? "party" : "plaza";

/** One player's notes: this long between two, and at most `most` in `within`. */
export interface NotePaceRule {
  gapMs: number;
  most: number;
  withinMs: number;
}
/**
 * For everyone near, slow: nobody there asked for a concert. For your party,
 * as fast as two thumbs play a tune: no gap (the two notes of a chord arrive
 * together), and the most that real tunes and a shaky phone network ask for
 * (docs/keeper-notes.md, "How fast"; tests/unit/note-pace.test.ts plays them).
 */
export const NOTE_PACE: Record<NoteAudience, NotePaceRule> = {
  plaza: { gapMs: 300, most: 8, withinMs: 8000 },
  party: { gapMs: 0, most: 40, withinMs: 3000 },
};

export const NOTE_RULES = {
  /** How near the fountain you play (px from its middle; y counts 1.3). */
  reach: 240,
  /** A note rings on at the fountain this long, waiting for the others. */
  ringMs: 20_000,
  /** How many notes ringing at once the fountain answers. */
  answers: [3, 5, 8],
  /** After the whole scale, how long until notes ring on again: its show. */
  restMs: 18_000,
  /** The fountain lets a party finish its tune: it answers once they have
   * played nothing for this long. */
  tuneEndsMs: 2000,
  /** Those who only see a party's tune get one of its notes this often. */
  seenEveryMs: 330,
} as const;
export type NoteAnswer = (typeof NOTE_RULES.answers)[number];

export const nearFountain = (p: { x: number; y: number }) =>
  Math.hypot(p.x - PLAZA_FOUNTAIN.x, (p.y - PLAZA_FOUNTAIN.y) * 1.3) <
  NOTE_RULES.reach;

/**
 * What the server tells those in the Plaza about one note: who should hear it
 * gets `plaza-note`, everybody else `plaza-note-seen`, which an app shows
 * without a sound (one from before the choice doesn't know it).
 */
export interface PlazaNoteHeard {
  /** Who sounded it (their walker id). */
  by: number;
  note: KeeperNoteId;
  /** Played for a party: the Plaza's song steps back for those who hear it,
   * and the fountain's answer waits for the tune to end. */
  party?: true;
  /** The notes ringing at the fountain now, and for how long still (ms). */
  ringing: [KeeperNoteId, number][];
  /** The fountain answers: how many notes woke it, and whose they were
   * (walker ids, one for each player). */
  answer?: { notes: NoteAnswer; crew: number[] };
}

/** One note of the fountain's answer, `at` seconds in. */
export interface ScoreNote {
  at: number;
  note: KeeperNoteId;
}
const tune = (step: number, notes: (KeeperNoteId | null)[], from = 0) =>
  notes.flatMap((note, i) => (note ? [{ at: from + i * step, note }] : []));

/**
 * What the fountain plays back, its jets rising on each note. Three or five:
 * the notes that ring, low to high and the top one again. The whole scale: up
 * it, then a tune of its own (written for the game), and the chord to end.
 * On your own the tune is left out: that part takes company.
 */
export function fountainScore(
  answer: NoteAnswer,
  ringing: readonly KeeperNoteId[],
  company: boolean,
): ScoreNote[] {
  const lit = NOTE_IDS.filter((id) => ringing.includes(id));
  if (answer < 8) return tune(0.18, [...lit, null, lit.at(-1)!], 0.5);
  const scale = tune(0.22, [...NOTE_IDS], 0.6);
  const chord = (at: number): ScoreNote[] =>
    (["do", "mi", "sol", "high-do"] as const).map((note, i) => ({
      at: at + i * 0.05,
      note,
    }));
  if (!company) return [...scale, ...chord(2.9)];
  return [
    ...scale,
    ...tune(
      0.3,
      [
        ...(["sol", null, "mi", "sol", "la", null, "sol", null] as const),
        ...(["fa", null, "re", "fa", "sol", null, "mi", null] as const),
        ...(["la", null, "fa", "la", "high-do", null, "ti", "la"] as const),
        ...(["sol", "la", "ti", null, "high-do", null] as const),
      ],
      2.9,
    ),
    ...chord(12.2),
  ];
}
