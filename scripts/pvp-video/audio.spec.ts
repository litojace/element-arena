/**
 * The duel Reel's sound (scripts/pvp-video/README.md): the game's own, as
 * the player hears it, rendered by the game's own code (audio.ts and the
 * modules it plays through) into an OfflineAudioContext, in step with the
 * recording, not captured from a speaker:
 *
 * - the battle music (pvp), then the victory tune when the match is won:
 *   the game's recordings (music-files.ts) at their levels in the game
 *   (SYNTH=1 for the synthesized stand-in);
 * - the court's ambience (a duel court has its own: forge, sea, crowd);
 * - every event's sound at the frame it arrives (battle-sounds.ts decides
 *   which, how loud and where, as for the player in seat "me"), with the
 *   same repeat gaps and voice limits as audio.ts;
 * - the countdown's ticks and "go", and "ultimate ready".
 *
 *   ROUND=pvp-video/duel.json OUT=pvp-video/duel INTRO=2.5 BEAT=1.2 HOLD=4 TAIL=3.5 \
 *     npx playwright test --config scripts/pvp-video/playwright.config.ts audio.spec.ts
 *
 * INTRO, BEAT and HOLD as given to record.spec.ts, so the two line up;
 * PLAYER the seat a phone recording plays as (by default, as it does,
 * followSeat's) or SEAT the wide one's, so the effects sit where that player
 * hears them and the end plays its victory or defeat tune. TAIL
 * (seconds, default 0) goes on after the video, for the music to carry on
 * under an end card (the victory runs 7.5 s). Writes
 * OUT/audio.wav (48 kHz stereo, 16-bit) and OUT/audio.json (its FROM).
 */
import { expect, test } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { asSeat, promoTimeline, followSeat } from "./timeline";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const ROUND = resolve(process.env.ROUND ?? "pvp-video/duel.json");
const OUT = resolve(process.env.OUT ?? "pvp-video/duel");

test("duel audio", async ({ page }) => {
  test.setTimeout(1_800_000);
  const dump = JSON.parse(readFileSync(ROUND, "utf8"));
  const tick: number = dump.tick;
  const snaps: any[] = dump.snaps;
  const seat = Number(
    process.env.PLAYER ?? process.env.SEAT ?? followSeat(dump),
  );
  // The recording's snapshots, one per frame at 30 fps (timeline.ts).
  const whole = promoTimeline(dump, {
    intro: Number(process.env.INTRO) || 0,
    beat: Number(process.env.BEAT) || 0,
    hold: Number(process.env.HOLD) || 1.5,
  }).map((raw) => {
    const s = asSeat(raw, seat);
    const me = s.players.find((p: any) => p.id === "me");
    return {
      phase: s.phase,
      remaining: s.remaining,
      // Won by the player's side (a 2v2's team-mate counts).
      won: s.winnerTeam !== null && s.winnerTeam === me.team,
      me: { x: me.x, y: me.y, ult: me.ult ?? 0 },
      events: s.events,
    };
  });
  // FROM=<seconds>: the sound of a recording made FROM part way only (the
  // whole match's would take long to render, and the Reel starts there);
  // events already heard before it are not played again. reel.py reads
  // audio.json to line the two up.
  const from = Number(process.env.FROM) || 0;
  const cut = Math.round(from * tick);
  let heard = 0;
  for (const s of whole.slice(0, cut))
    for (const e of s.events as any[]) heard = Math.max(heard, e.id);
  const timeline = whole.slice(cut).map((s: any) => ({
    ...s,
    events: s.events.filter((e: any) => e.id > heard),
  }));
  const arena: string = snaps[0].arena;
  // The game's recordings (music-files.ts), at their levels in the game;
  // SYNTH=1 renders the synthesized stand-in instead.
  const synthOnly = process.env.SYNTH === "1";
  // BG_DB: the background music's level against the game's, in dB (the
  // owner, 8 Dec: a little under it in a Reel, "nhạc nền hơi to": -3). The
  // victory, defeat and draw tunes and the effects keep theirs.
  const backgroundGain = 10 ** ((Number(process.env.BG_DB) || 0) / 20);
  const tail = Number(process.env.TAIL) || 0;

  await page.goto("/");
  const wav: string = await page.evaluate(
    async ({
      root,
      timeline,
      tick,
      arena,
      tail,
      synthOnly,
      songFrom,
      backgroundGain,
    }) => {
      const src = (f: string) => `/@fs${root}/apps/client/src/${f}`;
      const { MUSIC_TRACKS } = await import(src("music-files.ts"));
      const music = synthOnly ? null : MUSIC_TRACKS;
      const { ProSynth } = await import(src("pro-synth.ts"));
      const {
        scoreStep,
        MUSIC_BPM,
        MUSIC_LOOP_STEPS,
        isResultTheme,
        RESULT_MUSIC_STEPS,
      } = await import(src("music-score.ts"));
      const { playRecipe } = await import(src("sfx.ts"));
      const { eventSound, cueCall } = await import(src("battle-sounds.ts"));
      const { CourtAmbience } = await import(src("court-ambience.ts"));
      const { isCourt } = await import(src("arena-courts.ts"));
      const { RULES } = await import(
        `/@fs${root}/packages/shared/src/index.ts`
      );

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
      sfxBus.connect(limiter(-10));
      const noise = ctx.createBuffer(1, rate, rate);
      const data = noise.getChannelData(0);
      // A fixed seed: the same sound every run.
      let seed = 7;
      const random = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      for (let i = 0; i < rate; i++) data[i] = random() * 2 - 1;

      // The court's ambience, under the effects volume (audio.ts).
      const ambience = isCourt(arena)
        ? new CourtAmbience(ctx, noise, ctx.destination)
        : null;
      ambience?.play(arena, EFFECTS * 0.9);

      // Music: a theme from its first step until the next takes over
      // (audio.ts setTheme: the old fades out, the new fades in).
      const themes: [number, string][] = [[0, "pvp"]];
      const won = timeline.findIndex((s: any) => s.phase === "finished");
      if (won >= 0)
        themes.push([won / tick, timeline[won].won ? "victory" : "defeat"]);
      for (const [k, [from, theme]] of themes.entries()) {
        const until = themes[k + 1]?.[0] ?? seconds;
        const bus = ctx.createGain();
        const result = isResultTheme(theme);
        const track = music?.[theme];
        // As audio.ts: a recorded background starts at full level (its own
        // intro brings it in); a result in 0.12 s; the synth in 1.1 s.
        if (track && !result) bus.gain.setValueAtTime(1, from);
        else {
          bus.gain.setValueAtTime(0, from);
          bus.gain.linearRampToValueAtTime(
            1,
            from + (k ? (result ? 0.12 : 1.1) : 0.05),
          );
        }
        if (until < seconds)
          bus.gain.setTargetAtTime(0, until, result ? 0.08 : 0.25);
        bus.connect(musicBus);
        // The recorded soundtrack (owner, 8 Dec), each track at its level
        // in the game, a background looping from its top, as audio.ts
        // plays them; with SYNTH=1, the synthesized tune.
        if (track) {
          const data = await (await fetch(track.url)).arrayBuffer();
          const source = ctx.createBufferSource();
          source.buffer = await ctx.decodeAudioData(data);
          source.loop = track.loop;
          const level = ctx.createGain();
          level.gain.value = track.gain * (result ? 1 : backgroundGain);
          source.connect(level).connect(bus);
          // The match's music began at its start: part way (FROM), the
          // song is that far in.
          const into = k ? 0 : songFrom % source.buffer.duration;
          source.start(from, into);
          continue;
        }
        const synth = new ProSynth(ctx, bus, noise, MUSIC_BPM[theme]);
        const limit = result ? RESULT_MUSIC_STEPS[theme] : undefined;
        let step = 0;
        for (
          let t = from + 0.04;
          t < Math.min(seconds, until + 1.5) - 0.05;
          t += 60 / MUSIC_BPM[theme] / 4
        ) {
          if (limit !== undefined && step >= limit) break;
          for (const note of scoreStep(theme, step)) synth.play(note, t);
          step = limit === undefined ? (step + 1) % MUSIC_LOOP_STEPS : step + 1;
        }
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
            if (e.ko) ambience?.cheer();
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
      const lanes = [...Array(channels)].map((_, c) =>
        buffer.getChannelData(c),
      );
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
    },
    {
      root: ROOT,
      timeline,
      tick,
      arena,
      tail,
      synthOnly,
      songFrom: from,
      backgroundGain,
    },
  );
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, "audio.wav"), Buffer.from(wav, "base64"));
  writeFileSync(join(OUT, "audio.json"), JSON.stringify({ from }));
  expect(wav.length).toBeGreaterThan(1_000_000);
});
