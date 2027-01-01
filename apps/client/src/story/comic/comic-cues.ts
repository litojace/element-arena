/**
 * When the playing panel's sounds play (comic-sounds.ts): its own cues at
 * their times, and a small pop as a bubble comes in where none of them would
 * be covered; no page turn (docs/story-audio/direction.md). One panel's at a time: playing the next,
 * finishing its motion at once (a tap) or closing the comic drops what was
 * still to come. A sound already playing ends on its own envelope, never cut
 * off.
 * Reduce motion keeps the sounds (it is about motion, not sound), but for
 * those of a motion it doesn't show (`ofMotion`).
 */
import type { SoundId } from "../../sounds/sound-files";
import type { Comic, ComicPanel } from "./comic-types";
import { comicBeds } from "./comic-recordings";
import { comicCall, type ComicAudio } from "./comic-sounds";
import { COMIC_CUES, type ComicCue } from "./cues";
import type { CueTuning } from "./cues/cue";
import { rungGain } from "./cues/rungs";
import { CueTakes, cueRecordings } from "./cues/takes";

/** One sound of a panel: when (ms), which cue, its volume, its tuning. */
type PanelCue = [number, ComicCue, number, CueTuning?];

/** How a panel sounds, besides what it plays. */
export interface CueHow {
  /**
   * It opens out of the fight it belongs to, whose sound goes on: what
   * already plays there isn't played again.
   */
  carried?: boolean;
  /** Something in it moves (no Reduce motion). */
  moving?: boolean;
}

/** A bubble this near a sound of the page comes in without its pop (ms). */
export const POP_APART_MS = 400;

/** The pops of a panel's bubbles: each gives way to the page's own sounds,
 *  and to a note of the plot until it has rung out. */
function bubblePops(panel: ComicPanel, own: readonly PanelCue[]): PanelCue[] {
  const covers = (pop: number) =>
    own.some(
      ([at, cue]) =>
        pop > at - POP_APART_MS &&
        pop < at + Math.max(POP_APART_MS, COMIC_CUES[cue].clear ?? 0),
    );
  return (panel.bubbles ?? [])
    .map((bubble) => bubble.at ?? 0)
    .filter((at) => !covers(at))
    .map((at) => [at, "pop", 1]);
}

/** Everything a panel plays, in order: less with nothing `moving`. */
export function panelCues(
  panel: ComicPanel,
  { carried = false, moving = true }: CueHow = {},
): PanelCue[] {
  const out: PanelCue[] = [];
  for (const {
    at,
    cue,
    volume = 1,
    carried: playing,
    ofMotion,
    repeat,
    ...tuning
  } of panel.cues ?? []) {
    if ((carried && playing) || (ofMotion && !moving)) continue;
    for (let i = 0; i < (repeat?.times ?? 1); i++) {
      const when = at + i * (repeat?.every ?? 0);
      out.push(
        Object.keys(tuning).length
          ? [when, cue, volume, tuning]
          : [when, cue, volume],
      );
    }
  }
  return [...out, ...bubblePops(panel, out)].sort((a, b) => a[0] - b[0]);
}

/** The recordings a comic's cues play, each once: all, and only those. */
export function comicRecordings(comic: Comic): SoundId[] {
  const cues = comic.pages.flatMap((page) =>
    page.panels.flatMap((panel) => panelCues(panel)),
  );
  return [...new Set(cues.flatMap(([, cue]) => cueRecordings(cue)))];
}

/** Once a comic's pictures are in, longest it still waits for its recordings
 *  (ms); after it, their recipes play until they are in. */
export const SOUND_WAIT_MS = 3000;

/**
 * Open a comic's pictures (`stage`) with its recordings loading alongside,
 * so its first sound is neither late nor missing: it shows once both are
 * in. The sounds are asked for first and are far the smaller, so on a slow
 * network they have all the time the pictures take, and SOUND_WAIT_MS more.
 */
export async function withRecordings<T>(
  comic: Comic,
  audio: ComicAudio | undefined,
  stage: () => Promise<T>,
): Promise<T> {
  // (The long beds last: a slow phone has the sounds that are on time first.)
  const sounds = audio?.prepareSounds([
    ...comicRecordings(comic),
    ...comicBeds(comic),
  ]);
  const opened = await stage();
  if (!sounds) return opened;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const longest = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, SOUND_WAIT_MS);
  });
  await Promise.race([sounds, longest]);
  clearTimeout(timer);
  return opened;
}

export class ComicCues {
  private timers: ReturnType<typeof setTimeout>[] = [];
  private takes = new CueTakes();

  /**
   * The scene's song fades out while the comic is open: a comic has no
   * music, so its sounds are heard (comic-sounds.ts).
   */
  constructor(private readonly audio: ComicAudio | undefined) {
    audio?.holdMusic(true);
  }

  /**
   * Play this panel's sounds from now (what was still to come is dropped),
   * the panel opening `from` ms into itself: what belongs before is not heard.
   */
  play(
    panel: ComicPanel,
    { from = 0, ...how }: CueHow & { from?: number } = {},
  ) {
    this.stop();
    if (!this.audio) return;
    for (const [at, cue, volume, tuning] of panelCues(panel, how)) {
      const play = () =>
        this.audio?.sfx(
          comicCall(cue, volume * rungGain(cue), tuning),
          this.takes.next(cue),
        );
      if (at <= 0 || at === from) play();
      else if (at > from) this.timers.push(setTimeout(play, at - from));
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
