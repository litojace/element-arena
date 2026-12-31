/**
 * The sounds of a filmed Plaza, Orb Ball's or fishing's, played by the
 * game's own AudioManager into an OfflineAudioContext, as
 * skill-sfx/offline-game.ts plays a match: what the Plaza told it
 * (PitchAudio.observe, goal; FishingAudio.observe; a button's tap) at each
 * frame is told again at the same moment. With the Plaza's song if asked, at the default
 * sliders (music 0.5, effects 0.6).
 */
import { AudioManager } from "../../apps/client/src/audio";
import type { FishingMoment } from "../../apps/client/src/game-audio/fishing-tracker";
import type { BallMoment } from "../../apps/client/src/game-audio/pitch-tracker";

const RATE = 48_000;
/** The effects' limiter settles before the first sound (offline-game.ts). */
const LEAD = 1;

/** When (ms from the film's first frame), and what was called. */
export type PlazaTold = { t: number } & (
  { fn: "tap" } | { fn: "fishing"; moment: FishingMoment | null } | PitchTold
);
interface PitchTold {
  fn: "observe" | "goal";
  args: unknown[];
  ear: { x: number; y: number; me: number | null };
  /** Whose ids are pitch bots'. */
  bots: number[];
}

function tell(audio: AudioManager, told: PlazaTold) {
  if (told.fn === "tap") return audio.cue("ui");
  if (told.fn === "fishing") return audio.fishing.observe(told.moment);
  const { fn, args, ear, bots } = told;
  if (fn === "goal") audio.pitch.goal(args[0] as { x: number; y: number }, ear);
  else
    audio.pitch.observe(args[0] as BallMoment | null, args[1] as number, {
      ...ear,
      isBot: (id) => bots.includes(id),
    });
}

export async function playPlaza(
  told: PlazaTold[],
  seconds: number,
  { music, effects }: { music: boolean; effects: boolean },
) {
  const ctx = new OfflineAudioContext(2, (LEAD + seconds) * RATE, RATE);
  Object.defineProperty(ctx, "state", { get: () => "running" });
  localStorage.setItem("arena-music", music ? "0.5" : "0");
  localStorage.setItem("arena-effects", effects ? "0.6" : "0");
  const audio = new AudioManager(),
    live = ctx as unknown as AudioContext;
  await audio.game.want(live);
  if (!audio.game.settled()) throw new Error("plaza-offline: no sheets");
  audio.setTheme("lobby");
  if (music) await audio.tracks.load(live, "lobby");
  const Real = window.AudioContext;
  window.AudioContext = function () {
    return ctx;
  } as unknown as typeof AudioContext;
  audio.unlock();
  window.AudioContext = Real;
  (audio as unknown as { effectsBus: () => void }).effectsBus();

  const played: { t: number; part: string; volume: number }[] = [];
  let now = 0;
  const play = audio.game.play.bind(audio.game);
  audio.game.play = (sound, how) => {
    const voice = play(sound, how);
    if (voice) played.push({ t: now, part: sound.part, volume: how.volume });
    return voice;
  };
  const step = 128 / RATE;
  let last = 0;
  for (const call of told) {
    const { t } = call;
    // Two calls of one frame can't be two suspends of one audio block.
    const at = Math.max(LEAD + t / 1000, last + step);
    if (t < 0 || at >= LEAD + seconds) continue;
    last = Math.ceil(at / step - 1e-6) * step;
    void ctx.suspend(last).then(async () => {
      now = t / 1000;
      tell(audio, call);
      // Sounds that ended say so (audio.ts counts its voices).
      await new Promise((done) => setTimeout(done));
      await ctx.resume();
    });
  }
  const whole = await ctx.startRendering(),
    cut = new AudioBuffer({
      length: seconds * RATE,
      numberOfChannels: 2,
      sampleRate: RATE,
    });
  for (let c = 0; c < 2; c++)
    cut.copyToChannel(whole.getChannelData(c).subarray(LEAD * RATE), c);
  return { buffer: cut, played };
}
