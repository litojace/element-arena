/**
 * First Tussle's last note, in the player's hands (docs/story/finale.md,
 * "T5"): from the hit's landing the seven notes hang, for as long as the
 * player takes; the press sounds the eighth on top of them.
 *
 * Everything starts on the press itself, not when the server says it was
 * heard: the server lets the press through whenever the button asks for it
 * (floor-rules.ts), so the note is never late. The room answers it: the
 * coat, the rings, the hall awake (fawnfare/tussle-fx.ts, hall-awakes.ts).
 * Then, if panel 17's page was made ready (last-page.ts), the light opens
 * where the two touch and the page takes over under it, the note sounding on.
 */
import type { Snapshot } from "../../../../../packages/shared/src/index";
import type { HeldSound } from "../../sounds/held-sound";
import { comicCall } from "../comic/comic-sounds";
import { COMIC_CUES } from "../comic/cues";
import type { SoundId } from "../../sounds/sound-files";
import type { FloorAudio } from "../floor/floor-drawing";
import { eighthButton } from "../floor/floor-rules";
import { HALL_AWAKE_SECONDS } from "./hall-awakes";
import { lastPage } from "./last-page";
import type { ScreenPoint } from "./touch-light";

/** What plays round it: the seven held, and the note. */
export const LAST_NOTE_SOUNDS: readonly SoundId[] = [
  COMIC_CUES.sevenHeld.recording,
  COMIC_CUES.eighthNote.recording,
];
/**
 * How long the seven take to hand over to the note, which has them too: under
 * its strike. Any longer, and the two cancel where the press falls wrong.
 */
export const HAND_OVER_SECONDS = 0.1;
/** How long they take to fall silent when you leave before the press. */
const LEAVE_SECONDS = 0.3;

class LastNote {
  /** The seven are hanging (or would, with the sound off). */
  private waiting = false;
  private sung = false;
  private seven?: HeldSound;
  private audio?: FloorAudio;
  /** The hall is awake; then the page opens. */
  private opening?: ReturnType<typeof setTimeout>;

  /** Each step of your input: the room, whether you press, where they touch. */
  follow(
    state: Snapshot | undefined,
    pressed: boolean,
    audio: FloorAudio,
    touch: () => ScreenPoint | undefined,
  ) {
    const eighth = eighthButton(state);
    if (eighth !== "asks" && eighth !== "sounds") return this.leave();
    this.audio = audio;
    if (!this.waiting) {
      this.waiting = true;
      audio.holdMusic(true);
      this.seven = audio.hold(COMIC_CUES.sevenHeld.recording);
    }
    // A basic already on its way when the hit landed counts as the press.
    if (!this.sung && (pressed || eighth === "sounds")) this.sing(audio, touch);
  }

  private sing(audio: FloorAudio, touch: () => ScreenPoint | undefined) {
    this.sung = true;
    audio.sfx(comicCall("eighthNote"), COMIC_CUES.eighthNote.recording);
    this.seven?.end(HAND_OVER_SECONDS);
    this.seven = undefined;
    if (lastPage.made)
      this.opening = setTimeout(() => {
        const at = touch();
        if (at) lastPage.openAt(at);
      }, HALL_AWAKE_SECONDS * 1000);
  }

  /** You left the room, or it has nothing to do with the last note. */
  leave() {
    if (!this.waiting) return;
    clearTimeout(this.opening);
    this.seven?.end(LEAVE_SECONDS);
    // The page holds and frees the song itself.
    if (!lastPage.open) this.audio?.holdMusic(false);
    this.waiting = this.sung = false;
    this.seven = undefined;
  }
}
export const lastNote = new LastNote();
