/**
 * The Keepers' notes at the Plaza's fountain (docs/keeper-notes.md): who may
 * sound one now, which ring on, and when enough ring together for the
 * fountain to answer. Pure state, one FountainNotes for each Plaza copy;
 * handlers/plaza-notes.ts wires it to connections.
 */
import {
  NOTE_RULES,
  type KeeperNoteId,
  type NoteAnswer,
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
  /** Whether `player` may sound one now; if so it counts. */
  take(player: string, now: number) {
    const lately = (this.played.get(player) ?? []).filter(
      (at) => now - at < NOTE_RULES.withinMs,
    );
    if (
      lately.length >= NOTE_RULES.most ||
      now - (lately.at(-1) ?? -Infinity) < NOTE_RULES.gapMs
    )
      return false;
    this.played.delete(player);
    this.played.set(player, [...lately, now]);
    // Whoever played longest ago comes first: out once their notes are old.
    for (const [who, at] of this.played) {
      if (now - at.at(-1)! < NOTE_RULES.withinMs) break;
      this.played.delete(who);
    }
    return true;
  }
}

/** The most notes in NOTE_RULES.answers that `ringing` reaches; 0: none. */
const answerFor = (ringing: number) =>
  NOTE_RULES.answers.filter((n) => n <= ringing).at(-1) ?? 0;

export class FountainNotes {
  /** Each note ringing: until when (ms), and who sounded it last. */
  private ringing = new Map<KeeperNoteId, { until: number; by: Player }>();
  /** The answer given for the notes ringing now: not given twice. */
  private answered = 0;
  private restUntil = 0;

  /** `by` sounds `note`: what everyone in this Plaza is told. */
  sound(note: KeeperNoteId, by: Player, now: number): PlazaNoteHeard {
    if (now < this.restUntil) return { by: by.walker, note, ringing: [] };
    for (const [id, n] of this.ringing)
      if (n.until <= now) this.ringing.delete(id);
    this.answered = Math.min(this.answered, answerFor(this.ringing.size));
    this.ringing.set(note, { until: now + NOTE_RULES.ringMs, by });
    const answer = answerFor(this.ringing.size);
    const heard: PlazaNoteHeard = {
      by: by.walker,
      note,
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
    }
    return heard;
  }
}
