import type { GameEvent } from "@arena/shared";
import { AudioManager } from "../../apps/client/src/audio";
import { eventSound } from "../../apps/client/src/battle-sounds";
import { CUES, type CueId } from "../../apps/client/src/sfx-recipes";
import type { RaidBossCue } from "../../apps/client/src/raid-boss-motion";

/**
 * Every sound of the game that is not a skill, a song or the story's, as it
 * plays now: each is played by the game's own AudioManager into an offline
 * context, with its own level (another player's hit at half, a hazard at
 * 0.8), so what is measured is what is heard. Runs in the browser
 * (measure.spec.ts).
 */
const RATE = 48000;
/** Let the limiter settle first (tests/visual/sfx-measure.ts, LEAD). */
const LEAD = 1;
const LONGEST = 2.5;

const hit = (to: "taken" | "dealt" | "other", more: object): GameEvent =>
  ({
    id: 1,
    kind: "hit",
    x: 800,
    y: 450,
    color: 0,
    source: to === "dealt" ? "me" : "p2",
    target: to === "taken" ? "me" : "p3",
    ...more,
  }) as unknown as GameEvent;

const HITS: Record<string, GameEvent> = {
  "hit dealt, light (8)": hit("dealt", { value: 8 }),
  "hit dealt, medium (15)": hit("dealt", { value: 15 }),
  "hit dealt, heavy (28)": hit("dealt", { value: 28 }),
  "hit dealt, combo": hit("dealt", { value: 20, combo: "x" }),
  "hit dealt, ambush": hit("dealt", { value: 20, ambush: true }),
  "hit taken, light (8)": hit("taken", { value: 8 }),
  "hit taken, medium (15)": hit("taken", { value: 15 }),
  "hit taken, heavy (28)": hit("taken", { value: 28 }),
  "others' hit, medium (15)": hit("other", { value: 15 }),
  "burn tick": hit("dealt", { value: 2 }),
  miss: hit("dealt", { value: 0, miss: true }),
  "KO you land": hit("dealt", { value: 20, ko: true }),
  "KO on you": hit("taken", { value: 20, ko: true }),
  "KO between others": hit("other", { value: 20, ko: true }),
};
const RAID: RaidBossCue[] = [
  "roar",
  "step",
  "slam",
  "crash",
  "awaken",
  "fall",
  "charge",
  "debris",
  "debris-hit",
  "core",
  "chip",
];
const view = { me: "me", x: 800, y: 450 };

export const TODAY: Record<string, (audio: AudioManager) => void> = {
  ...Object.fromEntries(
    Object.entries(HITS).map(([name, event]) => [
      name,
      (audio: AudioManager) => audio.sfx(eventSound(event, view)),
    ]),
  ),
  ...Object.fromEntries(
    (Object.keys(CUES) as CueId[])
      .filter((id) => !id.startsWith("star"))
      .map((id) => [
        `cue ${id}`,
        (audio: AudioManager) =>
          id.startsWith("hazard")
            ? audio.sfx(
                eventSound(
                  {
                    id: 1,
                    kind: "hazard",
                    abilityId: id,
                    x: 800,
                    y: 450,
                    color: 0,
                  } as GameEvent,
                  view,
                ),
              )
            : audio.cue(id),
      ]),
  ),
  ...Object.fromEntries(
    RAID.map((cue) => [
      `raid ${cue}`,
      (audio: AudioManager) => audio.playRaid(cue),
    ]),
  ),
};

/** One sound as the player hears it with the Effects slider full. */
export async function renderToday(name: string) {
  const ctx = new OfflineAudioContext(1, (LEAD + LONGEST) * RATE, RATE);
  Object.defineProperty(ctx, "state", { get: () => "running" });
  localStorage.setItem("arena-music", "0");
  localStorage.setItem("arena-effects", "1");
  const Real = window.AudioContext;
  window.AudioContext = function () {
    return ctx;
  } as unknown as typeof AudioContext;
  const audio = new AudioManager();
  audio.unlock();
  window.AudioContext = Real;
  // The game makes its effects bus on the first sound, and a fresh limiter
  // holds that one down by up to 17 dB: make it now, as if mid-session.
  (audio as unknown as { effectsBus(): void }).effectsBus();
  void ctx.suspend(LEAD).then(() => {
    TODAY[name](audio);
    void ctx.resume();
  });
  const whole = await ctx.startRendering();
  const from = Math.round((LEAD - 0.01) * RATE);
  const buffer = new AudioBuffer({
    numberOfChannels: 1,
    length: whole.length - from,
    sampleRate: RATE,
  });
  buffer.copyToChannel(whole.getChannelData(0).subarray(from), 0);
  return buffer;
}
