import type { CharacterId, Snapshot, WireSnapshot } from "@arena/shared";
import { RULES, unpackSnapshot } from "@arena/shared";
import { AudioManager } from "../../apps/client/src/audio";
import { battleMusic, matchSounds } from "../../apps/client/src/battle-music";
import type {
  ClipCall,
  ClipVoice,
} from "../../apps/client/src/skill-audio/skill-audio";
import { roundOutcome } from "../../apps/client/src/battle/round-outcome";
import { CHAMPION_SOUNDS } from "../../apps/client/src/skill-audio/kits";
import { isHeldBy } from "../../apps/client/src/skill-audio/held";
import type { MusicTheme } from "../../apps/client/src/music-files";
import { RaidBossMotion } from "../../apps/client/src/raid-boss-motion";

/**
 * The game's own sound of a dumped round, played by the real AudioManager
 * (audio.ts, skill-audio/) into an OfflineAudioContext: the context stops at
 * every snapshot's moment, the snapshot is handed over as the battle scene
 * does (arena-scene.ts observeSnapshot, scene-events.ts), and it goes on.
 * Nothing about the sound is written again here, so what a clip plays is
 * what a player hears, to the sample. Runs in the browser
 * (play-match.spec.ts).
 */
const RATE = 48000;

export interface OfflineOptions {
  /** Today's synthesized casts, or the champions' recorded skills. */
  sounds: "today" | "new" | "game";
  music: boolean;
  /** Only your own beds, to measure where they really start and end. */
  bedsOnly?: boolean;
  /** Try the beds at other levels than the game's (dB up or down). */
  bedLevels?: { yours: number; others: number };
  /** What the menus play on the way in (game-sfx/intro.spec.ts). */
  before?: Before;
  /** What only your own screen plays (AudioManager.cue), and when (s). */
  cues?: { at: number; id: string }[];
}
/** The seconds before the first snapshot, and each sound asked for in them. */
export interface Before {
  seconds: number;
  sounds: { at: number; how: "cue" | "menu" | "setTheme"; id: string }[];
}
/** One source the game started: which clip, when, and when it was cut. */
export interface Started {
  champion: string;
  clip: string;
  /** The snapshot it was started on (s), and when it is due to sound. */
  on: number;
  at: number;
  loop: boolean;
  stop?: number;
}

/**
 * What runs before the first snapshot (s): the effects' limiter holds a
 * fresh bus down for its first moments (tests/visual/sfx-measure.ts LEAD),
 * and a game's has run all session.
 */
const LEAD = 1;

/** An OfflineAudioContext the game takes for a running AudioContext. */
function runningContext(seconds: number) {
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * RATE), RATE);
  Object.defineProperty(ctx, "state", { get: () => "running" });
  return ctx;
}

export async function playMatch(
  snaps: WireSnapshot[],
  {
    sounds,
    music,
    bedsOnly = false,
    bedLevels,
    before,
    cues = [],
  }: OfflineOptions,
) {
  const start = LEAD + (before?.seconds ?? 0);
  const seconds = start + snaps.length / RULES.tick + 1;
  const ctx = runningContext(seconds);
  localStorage.setItem("arena-music", music ? "0.5" : "0");
  localStorage.setItem("arena-effects", "0.6");
  const audio = new AudioManager();
  const champions = [
    ...new Set(snaps[0].players.map((p) => p.character)),
  ] as CharacterId[];
  const live = ctx as unknown as AudioContext;
  // "game": the game's other sounds new, the skills as they are today.
  if (sounds !== "today") {
    const boss = unpackSnapshot(snaps[0]).raid?.boss;
    await audio.game.want(live, boss);
    if (!audio.game.settled(boss)) throw new Error("offline-game: no sheets");
  }
  if (sounds === "new") {
    audio.skills.sheets.want(live, champions);
    await until(() => audio.skills.sheets.settled(champions), "skill sheets");
    for (const c of champions)
      if (!audio.skills.sheets.ready(c))
        console.warn(`no recorded skills: ${c}`);
  }
  let snapshotAt = 0;
  if (music) {
    const songs = songsOf(snaps, before);
    audio.setTheme(songs[0]);
    for (const song of songs) await audio.tracks.load(live, song);
  }
  // A story stage's own; any other round has none.
  await audio.sounds.load(live, matchSounds(unpackSnapshot(snaps[0])));
  if (bedLevels) relevelBeds(audio, bedLevels);
  const dropped = watchDropped(audio, () => snapshotAt);
  const started: Started[] = [];
  watchSources(ctx, audio, champions, started, () => snapshotAt);
  const Real = window.AudioContext;
  window.AudioContext = function () {
    return ctx;
  } as unknown as typeof AudioContext;
  audio.unlock();
  window.AudioContext = Real;
  (audio as unknown as { effectsBus: () => void }).effectsBus();
  if (bedsOnly) audio.sfx = () => {};
  if (bedsOnly)
    (audio as unknown as { playClip: () => undefined }).playClip = () =>
      undefined;

  let seen = 0,
    ultReady = true;
  const boss = new RaidBossMotion();
  const hear = (wire: WireSnapshot) => {
    const s = bedsOnly
      ? yoursAlone(unpackSnapshot(wire))
      : unpackSnapshot(wire);
    const me = s.players.find((p) => p.id === "me");
    // As renderBattle does, up to the result's own song.
    if (music) audio.setTheme(battleMusic(s, "me"));
    audio.countdown(s.phase, s.remaining);
    audio.observe(s, "me");
    for (const e of s.events)
      if (e.id > seen) {
        seen = e.id;
        audio.event(e, {
          me: "me",
          x: me?.x,
          y: me?.y,
          raid: !!s.raid,
          round: e.kind === "round" ? roundOutcome(s, "me") : undefined,
        });
      }
    if (!bedsOnly && s.raid)
      for (const cue of boss.sample(s, snapshotAt)?.cues ?? [])
        audio.playRaid(cue);
    const full = (me?.ult ?? 0) >= RULES.ultMax;
    if (full && !ultReady && s.phase === "playing") audio.cue("ult-ready");
    ultReady = full;
  };
  for (const { at, how, id } of before?.sounds ?? [])
    void ctx.suspend(LEAD + at).then(async () => {
      const ask = audio as unknown as Record<string, (id: string) => void>;
      if (how !== "setTheme" || music) ask[how](id);
      await ctx.resume();
    });
  snaps.forEach((snap, i) => {
    const at = i / RULES.tick;
    const pressed = cues.filter((cue) => Math.round(cue.at * RULES.tick) === i);
    void ctx.suspend(start + at).then(async () => {
      // Sounds that ended meanwhile say so (audio.ts counts its voices).
      await new Promise((done) => setTimeout(done));
      snapshotAt = at;
      hear(snap);
      for (const { id } of pressed)
        audio.cue(id as Parameters<AudioManager["cue"]>[0]);
      await ctx.resume();
    });
  });
  const buffer = withoutLead(await ctx.startRendering());
  for (const entry of started) {
    entry.at -= LEAD;
    if (entry.stop !== undefined) entry.stop -= LEAD;
  }
  return {
    rate: RATE,
    started,
    dropped,
    sheetBytes: audio.skills.sheets.bytes,
    /** The game's other recorded sounds (game-audio/). */
    gameBytes: audio.game?.sheets.bytes ?? 0,
    buffer,
  };
}
function withoutLead(buffer: AudioBuffer) {
  const from = LEAD * buffer.sampleRate;
  const cut = new AudioBuffer({
    length: buffer.length - from,
    numberOfChannels: buffer.numberOfChannels,
    sampleRate: buffer.sampleRate,
  });
  for (let c = 0; c < cut.numberOfChannels; c++)
    cut.copyToChannel(buffer.getChannelData(c).subarray(from), c);
  return cut;
}

async function until(ready: () => boolean, what: string) {
  for (let i = 0; i < 200; i++) {
    if (ready()) return;
    await new Promise((done) => setTimeout(done, 50));
  }
  throw new Error(`offline-game: ${what} not ready after 10 s`);
}

/** Every song these play, the first one first. */
function songsOf(snaps: WireSnapshot[], before?: Before): MusicTheme[] {
  const asked = (before?.sounds ?? [])
    .filter(({ how }) => how === "setTheme")
    .map(({ id }) => id as MusicTheme);
  const ends = [snaps[0], snaps[snaps.length - 1]];
  const match = ends.map((snap) => battleMusic(unpackSnapshot(snap), "me"));
  return [...new Set([...asked, ...match])];
}

/** The snapshot with nothing in it that anybody else's bed holds on to. */
const yoursAlone = (s: Snapshot): Snapshot => ({
  ...s,
  zones: s.zones.filter((z) => z.owner === "me"),
  projectiles: s.projectiles.filter((p) => p.owner === "me"),
  players: s.players.map((p) => {
    const statuses = p.statuses.filter(
      (held) => held.kind !== "clamp" || held.by === "me",
    );
    if (p.id === "me") return { ...p, statuses };
    const nothing = {
      channel: undefined,
      tether: undefined,
      clone: undefined,
      grab: undefined,
    };
    const still = { jumpUntil: 0, dashUntil: 0 };
    return {
      ...p,
      ...nothing,
      ...still,
      burrow: undefined,
      cyclone: undefined,
      // (What only their skills give them: held.ts reads beds off these.)
      statuses: statuses.filter((held) => !isHeldBy(held.kind)),
    };
  }),
});

/** The clip that starts here in its champion's sheet. */
function clipAt(champion: CharacterId, at: number) {
  const { clips } = CHAMPION_SOUNDS[champion].sheet;
  const found = Object.keys(clips).find((c) => clips[c].at === at);
  if (!found) throw new Error(`offline-game: no ${champion} clip at ${at} s`);
  return found;
}

/** How loud it is, 5 ms at a time (RMS, both channels). */
export function envelope(buffer: AudioBuffer) {
  const step = Math.round(buffer.sampleRate * 0.005);
  const lanes = [...Array(buffer.numberOfChannels)].map((_, c) =>
    buffer.getChannelData(c),
  );
  return Array.from({ length: Math.floor(buffer.length / step) }, (_, k) => {
    let sum = 0;
    for (const lane of lanes)
      for (let i = k * step; i < (k + 1) * step; i++) sum += lane[i] ** 2;
    return Math.sqrt(sum / step / lanes.length);
  });
}

/** Plays every bed this much louder or quieter than the game does. */
function relevelBeds(
  audio: AudioManager,
  { yours, others }: { yours: number; others: number },
) {
  const { beds } = audio.skills;
  const sync = beds.sync.bind(beds);
  beds.sync = (ctx, out, wanted) =>
    sync(
      ctx,
      out,
      wanted.map((bed) => ({
        ...bed,
        gain:
          bed.gain * 10 ** ((bed.key.startsWith("me:") ? yours : others) / 20),
      })),
    );
}

/** Notes every part the game had no voice free for (audio.ts `admit`). */
function watchDropped(audio: AudioManager, now: () => number) {
  const dropped: { at: number; part: string }[] = [];
  const game = audio as unknown as {
    playClip: (call: ClipCall) => ClipVoice | undefined;
  };
  const play = game.playClip.bind(audio);
  game.playClip = (call) => {
    const voice = play(call);
    if (!voice) dropped.push({ at: now(), part: call.key });
    return voice;
  };
  return dropped;
}

/** Notes every clip of a sheet the game starts, and when it stops it. */
function watchSources(
  ctx: OfflineAudioContext,
  audio: AudioManager,
  champions: CharacterId[],
  started: Started[],
  now: () => number,
) {
  const make = ctx.createBufferSource.bind(ctx);
  ctx.createBufferSource = () => {
    const source = make();
    const start = source.start.bind(source),
      stop = source.stop.bind(source);
    let entry: Started | undefined;
    source.start = (when = 0, offset = 0, length?: number) => {
      const champion = champions.find(
        (c) => source.buffer && audio.skills.sheets.ready(c) === source.buffer,
      );
      if (champion) {
        entry = {
          champion,
          clip: clipAt(champion, source.loop ? source.loopStart : offset),
          on: now(),
          at: Math.max(when, ctx.currentTime),
          loop: source.loop,
        };
        started.push(entry);
      }
      if (length === undefined) start(when, offset);
      else start(when, offset, length);
    };
    source.stop = (when = 0) => {
      if (entry) entry.stop = when;
      stop(when);
    };
    return source;
  };
}
