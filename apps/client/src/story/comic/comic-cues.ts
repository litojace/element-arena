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

/** Everything a panel plays, in order: [ms, cue, volume]. */
export function panelCues(panel: ComicPanel): [number, ComicCue, number][] {
  const out: [number, ComicCue, number][] = [[0, "turn", 1]];
  for (const c of panel.cues ?? []) out.push([c.at, c.cue, c.volume ?? 1]);
  for (const b of panel.bubbles ?? []) out.push([b.at ?? 0, "pop", 1]);
  return out.sort((a, b) => a[0] - b[0]);
}

/** The recordings a comic plays, each once: all it needs, and only those. */
export function comicRecordings(comic: Comic): SoundId[] {
  const cues = comic.pages.flatMap((page) => page.panels.flatMap(panelCues));
  return [...new Set(cues.map(([, cue]) => COMIC_CUES[cue].recording))];
}

/** Longest a comic waits for its recordings (ms); after it, their recipes
 *  play until they are in. */
export const SOUND_WAIT_MS = 3000;

/** Load a comic's recordings before it shows, so none loads when it is due. */
export async function prepareCues(comic: Comic, audio: ComicAudio | undefined) {
  if (!audio) return;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const longest = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, SOUND_WAIT_MS);
  });
  await Promise.race([audio.prepareSounds(comicRecordings(comic)), longest]);
  clearTimeout(timer);
}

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
    for (const [at, cue, volume] of panelCues(panel)) {
      const play = () =>
        this.audio?.sfx(comicCall(cue, volume), COMIC_CUES[cue].recording);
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
