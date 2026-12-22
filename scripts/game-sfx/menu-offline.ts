/**
 * The sounds outside a fight, played by the game's own AudioManager into an
 * OfflineAudioContext, as skill-sfx/offline-game.ts plays a match. In a
 * checkout from before game-audio/ only the tap sounds: the rest was silent.
 */
import { AudioManager } from "../../apps/client/src/audio";

const RATE = 48_000;
/** The effects' limiter settles before the first sound (offline-game.ts). */
const LEAD = 1;

export type MenuMoment = [at: number, sound: "ui" | "buy" | "match-found"];

export async function playMenus(moments: MenuMoment[], seconds: number) {
  const ctx = new OfflineAudioContext(2, (LEAD + seconds) * RATE, RATE);
  Object.defineProperty(ctx, "state", { get: () => "running" });
  localStorage.setItem("arena-music", "0");
  localStorage.setItem("arena-effects", "0.6");
  const audio = new AudioManager();
  const live = ctx as unknown as AudioContext;
  await audio.sounds.load(live);
  await audio.game?.want(live);
  const Real = window.AudioContext;
  window.AudioContext = function () {
    return ctx;
  } as unknown as typeof AudioContext;
  audio.unlock();
  window.AudioContext = Real;
  (audio as unknown as { effectsBus: () => void }).effectsBus();
  for (const [at, sound] of moments)
    void ctx.suspend(LEAD + at).then(async () => {
      if (sound === "ui") audio.cue("ui");
      else audio.menu?.(sound);
      await ctx.resume();
    });
  const whole = await ctx.startRendering();
  const cut = new AudioBuffer({
    length: seconds * RATE,
    numberOfChannels: 2,
    sampleRate: RATE,
  });
  for (let c = 0; c < 2; c++)
    cut.copyToChannel(whole.getChannelData(c).subarray(LEAD * RATE), c);
  return cut;
}
