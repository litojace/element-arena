/**
 * First Tussle's last note, in the player's hands (docs/story/finale.md,
 * "T5"): from the hit's landing the seven notes hang, for as long as the
 * player takes; the press sounds the eighth on top of them.
 *
 * Everything starts on the press itself, not when the server says it was
 * heard: the server lets the press through whenever the button asks for it
 * (floor-rules.ts), so the note is never late. If panel 17's page is ready
 * (`preparePage`), the light opens where the two touch and the page takes
 * over under it, the note sounding on; else the room plays the coat, the
 * green and the chord itself (fawnfare/tussle-fx.ts).
 */
import type { Snapshot } from "../../../../../packages/shared/src/index";
import type { HeldSound } from "../../sounds/held-sound";
import { reducedMotion } from "../../reduced-motion";
import type { SoundId } from "../../sounds/sound-files";
import type { ComicYou, PreparedComic } from "../comic/comic-screen";
import { comicCall, type ComicAudio } from "../comic/comic-sounds";
import type { Comic } from "../comic/comic-types";
import { COMIC_CUES } from "../comic/cues";
import { eighthButton } from "../floor/floor-rules";
import { openTouchLight, type ScreenPoint } from "./touch-light";

/** What it plays through: the game's AudioManager. */
export interface LastNoteAudio extends ComicAudio {
  hold(sound: SoundId, volume?: number): HeldSound | undefined;
}
/** How long the seven take to hand over to the note, which has them too. */
export const HAND_OVER_SECONDS = 0.6;
/** How long they take to fall silent when you leave before the press. */
const LEAVE_SECONDS = 0.3;

class LastNote {
  /** The seven are hanging (or would, with the sound off). */
  private waiting = false;
  private sung = false;
  private seven?: HeldSound;
  private audio?: LastNoteAudio;
  private page?: PreparedComic;
  private carrying = false;

  /** Paint the page the note opens, before the room starts. */
  async preparePage(comic: Comic, you: ComicYou, audio: LastNoteAudio) {
    this.page?.drop();
    this.page = undefined;
    const { prepareComic } = await import("../comic/comic-screen");
    this.page = await prepareComic(comic, you, audio);
  }

  /** The page has taken the note over: the room letters nothing itself. */
  get carries() {
    return this.carrying;
  }

  /** Each step of your input: the room, whether you press, where they touch. */
  follow(
    state: Snapshot | undefined,
    pressed: boolean,
    audio: LastNoteAudio,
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

  private sing(audio: LastNoteAudio, touch: () => ScreenPoint | undefined) {
    this.sung = true;
    audio.sfx(comicCall("eighthNote"), COMIC_CUES.eighthNote.recording);
    this.seven?.end(HAND_OVER_SECONDS);
    this.seven = undefined;
    const page = this.page,
      at = touch();
    if (!page || !at) return;
    this.page = undefined;
    this.carrying = true;
    openTouchLight(at, reducedMotion(), () => {
      page.show({ carried: true }).catch((error: unknown) => {
        this.carrying = false;
        console.error("last note: its page didn't open", error);
      });
    });
  }

  /** You left the room, or it has nothing to do with the last note. */
  leave() {
    if (!this.waiting) return;
    this.seven?.end(LEAVE_SECONDS);
    // The page holds and frees the song itself.
    if (!this.carrying) this.audio?.holdMusic(false);
    this.waiting = this.sung = this.carrying = false;
    this.seven = undefined;
  }
}
export const lastNote = new LastNote();
