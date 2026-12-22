/**
 * When the playing panel's sounds play (comic-sounds.ts): a swish as it
 * comes in, its own cues at their times, a pop as each bubble comes in.
 * One panel's at a time: playing the next, finishing its motion at once
 * (a tap) or closing the comic drops what was still to come. A sound
 * already playing ends on its own envelope, never cut off.
 * Reduce motion keeps the sounds (it is about motion, not sound).
 */
import type { SoundId } from "../../sounds/sound-files";
import type { Comic, ComicPanel } from "./comic-types";
import { comicCall, type ComicAudio } from "./comic-sounds";
import { COMIC_CUES, type ComicCue } from "./cues";
import type { CueTuning } from "./cues/cue";

/** One sound of a panel: when (ms), which cue, its volume, its tuning. */
type PanelCue = [number, ComicCue, number, CueTuning?];

/** Everything a panel plays, in order. */
export function panelCues(panel: ComicPanel): PanelCue[] {
  const out: PanelCue[] = [[0, "turn", 1]];
  for (const { at, cue, volume = 1, ...tuning } of panel.cues ?? [])
    out.push(
      Object.keys(tuning).length
        ? [at, cue, volume, tuning]
        : [at, cue, volume],
    );
  for (const b of panel.bubbles ?? []) out.push([b.at ?? 0, "pop", 1]);
  return out.sort((a, b) => a[0] - b[0]);
}

/** Every recording a comic plays, once each. */
export const recordingsOf = (comic: Comic): ReadonlySet<SoundId> =>
  new Set(
    comic.pages.flatMap((page) =>
      page.panels.flatMap((panel) =>
        panelCues(panel).map(([, cue]) => COMIC_CUES[cue].recording),
      ),
    ),
  );

/** Once its cast is painted, a comic waits this long at most, ms, for its
 *  last recordings: a cue whose file is late plays its recipe. */
const RECORDINGS_WAIT = 3000;
/** Done when `loading` is, or after RECORDINGS_WAIT. */
export const recordingsOrRecipes = (loading: Promise<void> | undefined) =>
  Promise.race([
    loading,
    new Promise<void>((resolve) => setTimeout(resolve, RECORDINGS_WAIT)),
  ]);

export class ComicCues {
  private timers: ReturnType<typeof setTimeout>[] = [];

  /**
   * The scene's song fades out while the comic is open; the comic's own
   * comes in only where a page cues it (comic-music.ts).
   */
  constructor(private readonly audio: ComicAudio | undefined) {
    audio?.holdMusic(true);
  }

  /** Play this panel's sounds from now (what was still to come is dropped). */
  play(panel: ComicPanel) {
    this.stop();
    if (!this.audio) return;
    for (const [at, cue, volume, tuning] of panelCues(panel)) {
      const play = () =>
        this.audio?.sfx(
          comicCall(cue, volume, tuning),
          COMIC_CUES[cue].recording,
        );
      if (at <= 0) play();
      else this.timers.push(setTimeout(play, at));
    }
  }

  /** The comic closes: drop what was still to come, the song comes back. */
  close() {
    this.stop();
    this.audio?.holdMusic(false);
  }

  /** Drop the sounds still to come. */
  stop() {
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
  }

  /** A tap on the comic may start the audio (a page tap is not a button). */
  unlock() {
    this.audio?.unlock();
  }
}
