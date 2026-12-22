/**
 * The Octave's conductor (docs/story/finale.md, "T4"): seven notes one after
 * another on Fawnfare's beat. A Keeper lights up, you do its move
 * (note-moves.ts), its note rings and is held; a miss hums sour and the note
 * comes again, wider from the second. After TI the chord hangs and the stage
 * ends. Nothing here hurts you and nothing can be lost.
 */
import type {
  Fighter,
  Vec,
} from "../../../../../../packages/shared/src/index.js";
import {
  STORY_LINES,
  type StoryLine,
} from "../../../../../../packages/shared/src/story/lines.js";
import {
  OCTAVE,
  OCTAVE_PARTY,
  octaveEase,
  type OctaveSnapshot,
  type OctaveStep,
} from "../../../../../../packages/shared/src/story/octave-game.js";
import { BasicHits } from "../basic-hits.js";
import type { FloorContext, FloorGame } from "../floor-game.js";
import { FawnAtHeel } from "./fawn-at-heel.js";
import { NOTE_MOVES, type NoteMove } from "./note-moves.js";

/** What the HUD says each note asks, DO to TI. */
const ASKS: readonly StoryLine[] = [
  STORY_LINES.finaleNoteDo,
  STORY_LINES.finaleNoteRe,
  STORY_LINES.finaleNoteMi,
  STORY_LINES.finaleNoteFa,
  STORY_LINES.finaleNoteSol,
  STORY_LINES.finaleNoteLa,
  STORY_LINES.finaleNoteTi,
];
/** What you hit has health to spare: a hit counts, never its size. */
const TARGET_HEALTH = 100_000;

export const octave = (context: FloorContext): FloorGame => new Octave(context);

class Octave implements FloorGame {
  private note = 0;
  private doing: OctaveStep = "see";
  private since: number;
  /** When this go of the note began: the beat counts from here. */
  private noteAt: number;
  private misses = 0;
  /** The bell has gone: the countdown before it is not the first note's time. */
  private rung = false;
  private move!: NoteMove;
  /** Whom the note has you hit, while there is someone, and where its move put them. */
  private target?: Fighter;
  private targetAt: Vec = OCTAVE.start;
  private readonly hits: BasicHits;
  private readonly fawn: FawnAtHeel;

  constructor(private readonly c: FloorContext) {
    const { arena, player } = c;
    Object.assign(player, OCTAVE.start, { angle: -Math.PI / 2 });
    this.fawn = new FawnAtHeel(c);
    // Everyone looks at the middle; SOL's light is for Lumoth.
    for (const { champion, x, y } of OCTAVE_PARTY)
      Object.assign(c.stand(champion), {
        x,
        y,
        angle: Math.atan2(OCTAVE.start.y - y, OCTAVE.start.x - x),
      });
    this.hits = new BasicHits(arena, player);
    this.since = this.noteAt = arena.time;
    this.begin();
  }

  damageLimit() {
    return this.target ? TARGET_HEALTH : 0;
  }

  snapshot() {
    return { octave: this.told() };
  }
  private told(): OctaveSnapshot {
    return {
      note: this.note,
      step: this.doing,
      since: this.rung ? this.since : this.c.arena.time,
      misses: this.misses,
      ...this.move.told?.(this.doing !== "do"),
    };
  }

  step(dt: number) {
    const { arena } = this.c;
    if (!this.rung) {
      this.rung = true;
      this.since = this.noteAt = arena.time;
    }
    this.fawn.step(dt);
    const reached = this.hits.read();
    const age = arena.time - this.since;
    switch (this.doing) {
      case "see":
        if (age >= OCTAVE.see) this.go("do");
        break;
      case "do":
        this.act(age, dt, reached);
        break;
      case "ring":
        if (arena.time >= this.nextBeat(this.since + OCTAVE.hear)) this.next();
        break;
      case "sour":
        if (age >= OCTAVE.sour) this.begin();
        break;
      case "hang":
        if (age >= OCTAVE.hang) this.c.finish();
        break;
    }
    this.holdTarget();
  }

  private go(step: OctaveStep) {
    this.doing = step;
    this.since = this.c.arena.time;
  }

  /** A go at the note: its Keeper lights up and its move is set out. */
  private begin() {
    const { arena, player } = this.c;
    this.go("see");
    this.noteAt = this.since;
    this.c.say(ASKS[this.note]);
    this.move = NOTE_MOVES[this.note]({
      note: this.note,
      player,
      ease: octaveEase(this.misses),
      pick: (of) => Math.floor(Math.random() * of),
      seat: (id, name, body) => this.seat(id, name, body),
      told: () => this.told(),
      time: () => arena.time,
    });
    this.keepTargetAt();
  }

  private act(age: number, dt: number, reached: readonly string[]) {
    const { target } = this;
    const hits = target ? reached.filter((id) => id === target.id).length : 0;
    this.holdTarget();
    const verdict =
      this.move.step(age, dt, hits) ??
      (age >= this.move.seconds ? "sour" : undefined);
    this.keepTargetAt();
    if (!verdict) return;
    this.go(verdict === "rings" ? "ring" : "sour");
    this.clearTarget();
    if (verdict === "sour") {
      this.misses++;
      this.c.run.facts.notesMissed++;
    } else if (this.note === NOTE_MOVES.length - 1)
      // All seven are held: how long the chord hangs is not your time.
      this.c.run.stopClock(this.c.arena);
  }

  /** The first beat of this note at or after `at` (the room's time). */
  private nextBeat(at: number) {
    const beats = Math.ceil((at - this.noteAt) / OCTAVE.beat - 1e-6);
    return this.noteAt + beats * OCTAVE.beat;
  }
  private next() {
    if (this.note === NOTE_MOVES.length - 1) {
      this.c.say("");
      return this.go("hang");
    }
    this.note++;
    this.misses = 0;
    this.begin();
  }

  // ------------------------------------------------- Whom the note has you hit

  private seat(id: string, name: string, body: NonNullable<Fighter["body"]>) {
    this.target = this.c.seat(id, name, body, "theirs");
    return this.target;
  }
  /** Its move has just put it somewhere: it stays there. */
  private keepTargetAt() {
    if (this.target) this.targetAt = { x: this.target.x, y: this.target.y };
  }
  /** No hit pushes or wears down what you are asked to hit. */
  private holdTarget() {
    if (!this.target) return;
    Object.assign(this.target, {
      ...this.targetAt,
      hp: TARGET_HEALTH,
      vx: 0,
      vy: 0,
      statuses: [],
    });
  }
  private clearTarget() {
    if (this.target) this.c.leave(this.target);
    this.target = undefined;
  }
}
