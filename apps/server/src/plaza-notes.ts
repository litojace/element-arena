/**
 * The Keepers' notes at the Plaza's fountain (docs/keeper-notes.md): who may
 * sound one now, which ring on, and when enough ring together for the
 * fountain to answer. Pure state, one FountainNotes for each Plaza copy;
 * handlers/plaza-notes.ts wires it to connections.
 */
import {
  NOTE_PACE,
  NOTE_RULES,
  type KeeperNoteId,
  type NoteAnswer,
  type NoteAudience,
  type NotePaceRule,
  type PlazaNoteHeard,
} from "../../../packages/shared/src/keeper-notes.js";

/** Who sounded a note: their account, and their walker in the Plaza. */
export interface Player {
  account: string;
  walker: number;
}

/** One player's notes lately: not too quick, not without end. */
export class NotePace {
  private played = new Map<string, number[]>();
  constructor(private rule: NotePaceRule = NOTE_PACE.plaza) {}
  /** Whether `player` may sound one now; if so it counts. */
  take(player: string, now: number) {
    const { gapMs, most, withinMs } = this.rule;
    const lately = (this.played.get(player) ?? []).filter(
      (at) => now - at < withinMs,
    );
    if (lately.length >= most || now - (lately.at(-1) ?? -Infinity) < gapMs)
      return false;
    this.played.delete(player);
    this.played.set(player, [...lately, now]);
    // Whoever played longest ago comes first: out once their notes are old.
    for (const [who, at] of this.played) {
      if (now - at.at(-1)! < withinMs) break;
      this.played.delete(who);
    }
    return true;
  }
}

/**
 * What those who only see a party's tune are sent: a note of each player's
 * now and then (NOTE_RULES.seenEveryMs), and every one that changes what the
 * fountain shows. All of a fast tune would be a flicker, and a message to
 * everybody in the Plaza for each note.
 */
export class SeenNotes {
  /** Each player's last one shown: when, and what rang then. */
  private shown = new Map<string, { at: number; rang: Set<KeeperNoteId> }>();
  take(player: string, heard: PlazaNoteHeard, now: number) {
    const last = this.shown.get(player),
      rang = new Set(heard.ringing.map(([id]) => id)),
      changes = rang.has(heard.note) !== last?.rang.has(heard.note);
    if (
      last &&
      heard.party &&
      !heard.answer &&
      !changes &&
      now - last.at < NOTE_RULES.seenEveryMs
    )
      return false;
    this.shown.delete(player);
    this.shown.set(player, { at: now, rang });
    // Whoever was shown longest ago comes first: out once it rings no more.
    for (const [who, { at }] of this.shown) {
      if (now - at < NOTE_RULES.ringMs) break;
      this.shown.delete(who);
    }
    return true;
  }
}

/** The most notes in `answers` that `ringing` reaches; 0: none. */
const answerFor = (ringing: number, answers: readonly NoteAnswer[]) =>
  answers.filter((n) => n <= ringing).at(-1) ?? 0;
/** A party's tune isn't answered in the middle: only the whole scale is. */
const ANSWERS: Record<NoteAudience, readonly NoteAnswer[]> = {
  plaza: NOTE_RULES.answers,
  party: NOTE_RULES.answers.slice(-1),
};

export class FountainNotes {
  /** Each note ringing: until when (ms), and who sounded it last. */
  private ringing = new Map<KeeperNoteId, { until: number; by: Player }>();
  /** The answer given for the notes ringing now: not given twice. */
  private answered = 0;
  private restUntil = 0;
  /** A party woke it and plays on: until when it still waits for the tune to
   * end. Its show, and so its rest, start from the last note. */
  private listensUntil = 0;

  /** `by` sounds `note`: what those in this Plaza are told. */
  sound(
    note: KeeperNoteId,
    by: Player,
    now: number,
    audience: NoteAudience = "plaza",
  ): PlazaNoteHeard {
    const party = audience === "party";
    const told = {
      by: by.walker,
      note,
      ...(party ? { party: true as const } : {}),
    };
    if (now < this.restUntil) {
      if (party && now < this.listensUntil) this.listen(now);
      return { ...told, ringing: [] };
    }
    for (const [id, n] of this.ringing)
      if (n.until <= now) this.ringing.delete(id);
    this.answered = Math.min(
      this.answered,
      answerFor(this.ringing.size, NOTE_RULES.answers),
    );
    this.ringing.set(note, { until: now + NOTE_RULES.ringMs, by });
    const answer = answerFor(this.ringing.size, ANSWERS[audience]);
    const heard: PlazaNoteHeard = {
      ...told,
      ringing: [...this.ringing].map(([id, n]) => [id, n.until - now]),
    };
    if (answer <= this.answered) return heard;
    this.answered = answer;
    heard.answer = {
      notes: answer as NoteAnswer,
      // One for each account: coming back as a new walker is no company.
      crew: [
        ...new Map(
          [...this.ringing.values()].map(({ by }) => [by.account, by.walker]),
        ).values(),
      ],
    };
    if (answer === NOTE_RULES.answers.at(-1)) {
      this.ringing.clear();
      this.answered = 0;
      this.restUntil = now + NOTE_RULES.restMs;
      if (party) this.listen(now);
    }
    return heard;
  }
  private listen(now: number) {
    this.listensUntil = now + NOTE_RULES.tuneEndsMs;
    this.restUntil = this.listensUntil + NOTE_RULES.restMs;
  }
}
