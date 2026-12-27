import { BedVoices } from "../skill-audio/bed-voices";
import type { SkillOutput } from "../skill-audio/skill-audio";
import type { FishingSoundId } from "./fishing-sounds";
import { FishingTracker, type FishingMoment } from "./fishing-tracker";
import type { GameAudio } from "./game-audio";

/** You must hear these over whatever else the Plaza does. */
const NEWS = /^(bite|catch-)/;
/** The reel under the hand: in and out this fast (s). */
const REEL = { rise: 0.03, fall: 0.06 };
/** Without a frame for this long (s) the reel stops by itself. */
const REEL_LASTS = 1;

/** Your fishing on the Plaza, as you hear it. Others' makes no sound: the
 * server tells only the angler. */
export class FishingAudio {
  private tracker = new FishingTracker();
  private reel = new BedVoices();
  /** Where the reel turns, to stop it there. */
  private context?: AudioContext;

  constructor(
    private game: GameAudio,
    private effects: SkillOutput["effects"],
  ) {}

  /** Each frame (null: the player doesn't see the Plaza). */
  observe(now: FishingMoment | null) {
    for (const part of this.tracker.observe(now)) this.start(part);
    this.turn(!!now?.reeling);
  }
  /** Out of the Plaza, or a new audio context. */
  quiet() {
    this.tracker.reset();
    this.turn(false);
  }
  /** Is the reel heard turning (for the tests)? */
  get turning() {
    return this.reel.playing.length > 0;
  }

  private start(part: FishingSoundId) {
    this.game.play(
      { sheet: "fishing", part },
      {
        key: `fishing:${part}`,
        gap: 0.1,
        priority: NEWS.test(part) ? 3 : 2,
        pan: 0,
        volume: 1,
      },
    );
  }
  private turn(on: boolean) {
    const out = on ? this.effects() : undefined,
      loop = out && this.game.loopOf({ sheet: "fishing", part: "reel" });
    if (!out || !loop) {
      this.reel.quiet(this.context);
      return;
    }
    this.context = out.ctx;
    this.reel.sync(out.ctx, [
      {
        ...loop,
        ...REEL,
        key: "reel",
        pan: 0,
        out: out.lane("small"),
        left: REEL_LASTS,
      },
    ]);
  }
}
