/**
 * The Octave on the screen (docs/story/finale.md, "T4"): seven Keepers round
 * the floor, one awake at a time (octave-keeper.ts); the note's cue
 * (note-cues.ts); the notes already sounded, held on their spots; and what
 * each Keeper says. Everything comes from the room's snapshots
 * (octave-timeline.ts); what moves with your own steps is drawn on your time.
 */
import type Phaser from "phaser";
import {
  OCTAVE,
  OCTAVE_BUBBLE_ID,
  type OctaveSnapshot,
  fizzSpot,
} from "../../../../../packages/shared/src/story/octave-game";
import {
  OCTAVE_NOTES,
  noteSpot,
} from "../../../../../packages/shared/src/story/octave";
import { prewarmBossAtlas } from "../../boss-vector-prewarm";
import { t } from "../../i18n";
import { ramp } from "../fawnfare/step-line";
import type { FloorDrawing, FloorFrame } from "../floor/floor-drawing";
import { lightHall } from "./hall-light";
import { heldNote } from "./held-note";
import { barkAt } from "./keeper-barks";
import { KEEPER_ROWS, type Spot } from "./keeper-table";
import { NOTE_CUES } from "./note-cues";
import { prepareNotePictures } from "./note-pictures";
import { noteName } from "./note-words";
import { OctaveKeeper } from "./octave-keeper";
import { OctaveSounds } from "./octave-sounds";
import { KEEPER_COUNT, OctaveTimeline } from "./octave-timeline";

const BUBBLE_NOTE = OCTAVE_NOTES.findIndex((n) => n.name === "RE");
const TWINS_NOTE = OCTAVE_NOTES.findIndex((n) => n.name === "TI");
/** Crackle hovers this far past Fizz while the ribbon is up. */
const CRACKLE_PAST = { x: -170, y: -58 };

/** Each note is lettered in the middle of the floor: nobody stands there. */
const LETTERED = { x: OCTAVE.start.x, y: OCTAVE.start.y };

/** A word that couldn't be shown within this long of its moment never is (s). */
const LATE = 1;

/** What one scene has of the Octave. */
class Stage {
  readonly timeline = new OctaveTimeline();
  private readonly keepers: OctaveKeeper[];
  private drawnAt?: number;
  private bubbleAt: Spot = noteSpot(BUBBLE_NOTE);
  private sounds?: OctaveSounds;
  /** What has been said, sounded or burst already, each once. */
  private readonly told = new Set<string>();

  constructor(scene: Phaser.Scene, depthOf: (y: number) => number) {
    this.keepers = Array.from(
      { length: KEEPER_COUNT },
      (_, note) => new OctaveKeeper(scene, note, depthOf),
    );
  }

  draw(frame: FloorFrame) {
    const { fx, state, time, clock, reduced } = frame;
    const octave = state.story?.octave;
    if (!octave) return;
    this.timeline.hear(octave);
    this.sound(frame, octave);
    const dt = Math.max(0, Math.min(0.1, clock - (this.drawnAt ?? clock)));
    this.drawnAt = clock;
    const bubble = frame.drawnAt(OCTAVE_BUBBLE_ID);
    if (bubble) this.bubbleAt = { ...bubble };
    for (let note = 0; note < KEEPER_COUNT; note++) {
      this.keepers[note].draw(
        this.timeline.keeper(note, time),
        dt,
        reduced,
        this.outAt(note),
      );
      this.drawHeld(frame, note);
      this.say(frame, note);
    }
    const moment = this.timeline.moment(octave.note, time);
    if (moment && octave.step !== "hang" && frame.you)
      NOTE_CUES[octave.note]({
        fx,
        note: octave.note,
        told: octave,
        moment,
        time,
        clock,
        reduced,
        you: frame.you,
        keeper: this.keepers[octave.note].at,
        layerAt: frame.layerAt,
        once: (key) => this.once(`${octave.note}@${moment.actAt}:${key}`),
      });
  }

  /** The room sounds while it plays; its result is quiet. */
  private sound({ state, audio, time }: FloorFrame, octave: OctaveSnapshot) {
    if (state.phase === "finished") return this.hush();
    this.sounds ??= new OctaveSounds(audio);
    if (state.phase === "playing") this.sounds.follow(octave, time);
  }
  hush() {
    this.sounds?.end();
    this.sounds = undefined;
  }

  /** Where a note brings its Keeper's bodies out to, if it does. */
  private outAt(note: number): (Spot | undefined)[] {
    if (note === BUBBLE_NOTE) return [this.bubbleAt];
    if (note !== TWINS_NOTE) return [];
    const fizz = fizzSpot();
    return [fizz, { x: fizz.x + CRACKLE_PAST.x, y: fizz.y + CRACKLE_PAST.y }];
  }

  private drawHeld({ scene, fx, time, word }: FloorFrame, note: number) {
    const since = this.timeline.heldSince(note);
    heldNote(fx, note, since === undefined ? 0 : ramp((time - since) / 0.4));
    lightHall(scene, note, since === undefined ? undefined : time - since);
    if (since === undefined || time - since > LATE) return;
    if (this.once(`sung-${note}`))
      word({ look: "sung", note, text: `${noteName(note)}!`, ...LETTERED });
  }

  private say({ time, word }: FloorFrame, note: number) {
    const moment = this.timeline.moment(note, time);
    if (!moment) return;
    const age = moment.t + OCTAVE.see;
    for (const bark of barkAt(note, age))
      if (age - bark.at <= LATE && this.once(`bark-${bark.line}`)) {
        const at = this.keepers[note].at[bark.body];
        word({
          look: "bark",
          note,
          text: t(bark.line),
          lifeMs: bark.lifeMs,
          x: at.x,
          y: at.y - KEEPER_ROWS[note].tall,
        });
      }
  }

  private once(key: string) {
    if (this.told.has(key)) return false;
    this.told.add(key);
    return true;
  }
}

const stages = new WeakMap<Phaser.Scene, Stage>();
function stageOf({ scene, depthOf }: Pick<FloorFrame, "scene" | "depthOf">) {
  let stage = stages.get(scene);
  if (!stage) {
    stage = new Stage(scene, depthOf);
    stages.set(scene, stage);
    scene.events.once("shutdown", () => {
      stages.get(scene)?.hush();
      stages.delete(scene);
    });
  }
  return stage;
}

export const OCTAVE_SCREEN: FloorDrawing = {
  prepare(scene) {
    prepareNotePictures(scene);
    for (const { keeper } of OCTAVE_NOTES) prewarmBossAtlas(scene, keeper, 1);
  },
  draw: (frame) => stageOf(frame).draw(frame),
};
