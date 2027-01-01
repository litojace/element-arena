/**
 * The Plaza's song makes room for the notes (docs/keeper-notes.md, "The
 * song"): it fades down while your keys are open, while a party plays for
 * you to hear, and for the fountain's show. It comes back slowly once all of
 * that is over (AudioManager.holdMusic).
 */
import type { NotesAudio } from "./note-sounds";

/** A tune may breathe this long before the song comes back (s). */
const BREATH = 4;

export function songRest(audio: Pick<NotesAudio, "holdMusic">) {
  let heardUntil = -Infinity,
    resting = false;
  const rest = (on: boolean) => {
    if (on !== resting) audio.holdMusic((resting = on), "notes");
  };
  return {
    /** A party's note reached you, now. */
    heard(now: number) {
      heardUntil = now + BREATH;
    },
    /** Each frame, `own`: your keys are open, or the fountain's show is on
     * where you hear it. */
    step: (now: number, own: boolean) => rest(own || now < heardUntil),
    /** Away from the Plaza: the song is the next screen's. */
    end() {
      heardUntil = -Infinity;
      rest(false);
    },
  };
}
