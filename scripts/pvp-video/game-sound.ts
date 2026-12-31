/**
 * The game's sound for a stretch of a recorded match, rendered in the page
 * by the game's own code (audio.ts and the modules it plays through) into
 * an OfflineAudioContext. Playwright sends this one function to the page
 * (`page.evaluate(renderGameSound, input)`), so everything it needs is in
 * its input or fetched from the served client.
 */

import type { Page } from "@playwright/test";
import { join } from "node:path";

/**
 * Serves the game's own recordings to the page: the visual harness answers
 * every song with two seconds of silence (tests/visual/song-stand-in.ts,
 * 20 Dec). Call before `page.goto`.
 */
export async function realSongs(page: Page, root: string) {
  await page.route(/\/music\/[a-z-]+\.m4a(\?(?!.*import).*)?$/, (route) => {
    const name = new URL(route.request().url()).pathname.split("/").pop()!;
    return route.fulfill({
      path: join(root, "apps/client/src/music", name),
      contentType: "audio/mp4",
    });
  });
}

/** One 30th of the match: what the player at `me` hears then. */
export type SoundFrame = {
  phase: string;
  remaining: number;
  /** Won by the player's side (a 2v2's team-mate counts). */
  won: boolean;
  me: { x: number; y: number; ult: number };
  events: any[];
};

export type SoundInput = {
  /** The repo's root, served by Vite under /@fs. */
  root: string;
  timeline: SoundFrame[];
  /** Frames a second. */
  tick: number;
  /** Seconds of sound after the last frame. */
  tail: number;
  /** The background song (default the match's, "pvp"). */
  song?: "pvp" | "pvp-alt" | "lobby" | "raid" | "spire";
  /** Seconds into the song at the first frame. */
  songFrom: number;
  /** The background song's level against the game's (1: the same). */
  backgroundGain: number;
  /** Seconds the background song fades over, to be gone when the result's
   * music starts. Unset: as in the game, it fades out under it. */
  songOut?: number;
  /** Render only these (default all): to measure each on its own. */
  parts?: SoundPart[];
};
export type SoundPart = "song" | "result" | "effects";

/** The sound as a 48 kHz stereo 16-bit WAV, in base64. */
export async function renderGameSound({
  root,
  timeline,
  tick,
  tail,
  song = "pvp",
  songFrom,
  backgroundGain,
  songOut,
  parts = ["song", "result", "effects"],
}: SoundInput): Promise<string> {
  const src = (f: string) => `/@fs${root}/apps/client/src/${f}`;
  const { MUSIC_TRACKS, isResultTheme } = await import(src("music-files.ts"));
  const { playRecipe } = await import(src("sfx.ts"));
  const { eventSound, cueCall } = await import(src("battle-sounds.ts"));
  const { RULES } = await import(`/@fs${root}/packages/shared/src/index.ts`);

  const rate = 48000;
  const seconds = timeline.length / tick + tail;
  const ctx = new OfflineAudioContext(2, Math.ceil(rate * seconds), rate);
  // The player's default levels and audio.ts's buses and limiters.
  const MUSIC = 0.35,
    EFFECTS = 0.6,
    SFX_GAIN = 0.52;
  const limiter = (threshold: number) => {
    const node = ctx.createDynamicsCompressor();
    node.threshold.value = threshold;
    node.knee.value = 6;
    node.ratio.value = 12;
    node.attack.value = 0.001;
    node.release.value = 0.2;
    node.connect(ctx.destination);
    return node;
  };
  const musicBus = ctx.createGain();
  musicBus.gain.value = MUSIC;
  musicBus.connect(limiter(-14));
  const sfxBus = ctx.createGain();
  sfxBus.gain.value = EFFECTS * SFX_GAIN;
  if (parts.includes("effects")) sfxBus.connect(limiter(-10));
  const noise = ctx.createBuffer(1, rate, rate);
  const data = noise.getChannelData(0);
  // A fixed seed: the same sound every run.
  let seed = 7;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < rate; i++) data[i] = random() * 2 - 1;

  // Music: a theme from its first step until the next takes over
  // (audio.ts setTheme: the old fades out, the new fades in).
  const themes: [number, string][] = [[0, song]];
  const won = timeline.findIndex((s: any) => s.phase === "finished");
  if (won >= 0)
    themes.push([won / tick, timeline[won].won ? "victory" : "defeat"]);
  for (const [k, [from, theme]] of themes.entries()) {
    const until = themes[k + 1]?.[0] ?? seconds;
    const bus = ctx.createGain();
    const result = isResultTheme(theme);
    const track = MUSIC_TRACKS[theme];
    // As audio.ts: a background starts at full level (its own intro
    // brings it in); a result in 0.12 s.
    if (!result) bus.gain.setValueAtTime(1, from);
    else {
      bus.gain.setValueAtTime(0, from);
      bus.gain.linearRampToValueAtTime(1, from + 0.12);
    }
    if (until < seconds && !result && songOut) {
      bus.gain.setValueAtTime(1, until - songOut);
      bus.gain.linearRampToValueAtTime(0, until);
    } else if (until < seconds)
      bus.gain.setTargetAtTime(0, until, result ? 0.08 : 0.25);
    if (parts.includes(result ? "result" : "song")) bus.connect(musicBus);
    // The recorded soundtrack (owner, 8 Dec), each track at its level
    // in the game, a background looping from its top, as audio.ts
    // plays them.
    const data = await (await fetch(track.url)).arrayBuffer();
    const source = ctx.createBufferSource();
    source.buffer = await ctx.decodeAudioData(data);
    if (source.buffer.getChannelData(0).every((v) => v === 0))
      throw new Error(
        `the song ${track.url} came silent: call realSongs first`,
      );
    source.loop = track.loop;
    const level = ctx.createGain();
    level.gain.value = track.gain * (result ? 1 : backgroundGain);
    source.connect(level).connect(bus);
    // The match's music began at its start: part way (FROM), the
    // song is that far in.
    const into = k ? 0 : songFrom % source.buffer.duration;
    source.start(from, into);
  }

  // Effects, with audio.ts's repeat gaps and voice limits.
  const last = new Map<string, number>();
  let voices: number[] = [];
  const play = (call: any, t: number) => {
    if (!call) return;
    if (t - (last.get(call.key) ?? -10) < call.gap) return;
    voices = voices.filter((end) => end > t);
    if (voices.length >= (call.priority === 2 ? 14 : 9)) return;
    last.set(call.key, t);
    const end = playRecipe(ctx, sfxBus, noise, call.recipe, t + 0.005, {
      volume: call.volume,
      pan: call.pan,
      pitch: call.vary ? 0.97 + random() * 0.06 : 1,
    });
    if (end) voices.push(end);
  };
  let seen = 0,
    second = 0,
    ultReady = false;
  timeline.forEach((s: any, j: number) => {
    const t = j / tick;
    // audio.ts countdown: a tick each second, "go" when it ends.
    if (s.phase === "countdown") {
      const now = Math.max(1, Math.ceil(s.remaining));
      if (now !== second) play(cueCall("count"), t);
      second = now;
    } else {
      if (second !== 0 && s.phase === "playing") play(cueCall("go"), t);
      second = 0;
    }
    for (const e of s.events)
      if (e.id > seen) {
        seen = e.id;
        play(eventSound(e, { me: "me", x: s.me.x, y: s.me.y }), t);
      }
    const full = s.me.ult >= RULES.ultMax;
    if (full && !ultReady && s.phase === "playing")
      play(cueCall("ult-ready"), t);
    ultReady = full;
  });

  const buffer = await ctx.startRendering();
  // 16-bit PCM WAV.
  const frames = buffer.length,
    channels = buffer.numberOfChannels;
  const out = new DataView(new ArrayBuffer(44 + frames * channels * 2));
  const text = (at: number, s: string) =>
    [...s].forEach((c, i) => out.setUint8(at + i, c.charCodeAt(0)));
  text(0, "RIFF");
  out.setUint32(4, 36 + frames * channels * 2, true);
  text(8, "WAVEfmt ");
  out.setUint32(16, 16, true);
  out.setUint16(20, 1, true);
  out.setUint16(22, channels, true);
  out.setUint32(24, rate, true);
  out.setUint32(28, rate * channels * 2, true);
  out.setUint16(32, channels * 2, true);
  out.setUint16(34, 16, true);
  text(36, "data");
  out.setUint32(40, frames * channels * 2, true);
  const lanes = [...Array(channels)].map((_, c) => buffer.getChannelData(c));
  for (let i = 0, at = 44; i < frames; i++)
    for (const lane of lanes) {
      const v = Math.max(-1, Math.min(1, lane[i]));
      out.setInt16(at, v < 0 ? v * 0x8000 : v * 0x7fff, true);
      at += 2;
    }
  let bin = "";
  const bytes = new Uint8Array(out.buffer);
  for (let i = 0; i < bytes.length; i += 0x8000)
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
