import type { Lane } from "../../apps/client/src/game-audio/mix-bus";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHARACTERS, type CharacterId, type Snapshot } from "@arena/shared";
import { OTHERS_VOLUME } from "../../apps/client/src/battle-sounds";
import { BedVoices } from "../../apps/client/src/skill-audio/bed-voices";
import { CROWD, OWN_RING } from "../../apps/client/src/skill-audio/make-room";
import { SheetLibrary } from "../../apps/client/src/skill-audio/sheet-library";
import { CHAMPION_SOUNDS } from "../../apps/client/src/skill-audio/kits";
import {
  MAX_BEDS,
  SkillAudio,
  WATCHING_BEDS,
  type ClipCall,
} from "../../apps/client/src/skill-audio/skill-audio";
import { runSkill, type Press } from "../../scripts/skill-sfx/skill-timing";

/** A gain that remembers its schedule and can be read at any time. */
class FakeParam {
  value = 1;
  private points: { at: number; to: number; ramp: boolean }[] = [];
  cancelScheduledValues(t: number) {
    this.points = this.points.filter((p) => p.at < t);
  }
  setValueAtTime(to: number, at: number) {
    this.points.push({ at, to, ramp: false });
  }
  linearRampToValueAtTime(to: number, at: number) {
    this.points.push({ at, to, ramp: true });
  }
  targets: { to: number; at: number }[] = [];
  setTargetAtTime(to: number, at: number) {
    this.value = to;
    this.targets.push({ to, at });
  }
  read(t: number) {
    let last = { at: 0, to: this.value };
    for (const p of this.points) {
      if (p.at > t)
        return p.ramp
          ? last.to + ((p.to - last.to) * (t - last.at)) / (p.at - last.at)
          : last.to;
      last = p;
    }
    return last.to;
  }
}
const made = { sources: [] as FakeNode[], gains: [] as FakeNode[] };
class FakeNode {
  gain = new FakeParam();
  pan = new FakeParam();
  loop = false;
  loopStart = 0;
  loopEnd = 0;
  buffer: unknown;
  onended: (() => void) | null = null;
  start = vi.fn();
  stop = vi.fn();
  disconnect = vi.fn();
  connect(to: FakeNode) {
    return to;
  }
}
class FakeContext {
  currentTime = 0;
  createGain() {
    const node = new FakeNode();
    made.gains.push(node);
    return node;
  }
  createBufferSource() {
    const node = new FakeNode();
    made.sources.push(node);
    return node;
  }
  createStereoPanner() {
    return new FakeNode();
  }
}
let ctx: FakeContext;
beforeEach(() => {
  ctx = new FakeContext();
  made.sources = [];
  made.gains = [];
});
afterEach(() => vi.restoreAllMocks());
const real = () => ctx as unknown as AudioContext;
const bus = new FakeNode() as unknown as AudioNode;
const buffer = (seconds = 1) =>
  ({ length: seconds * 32000, numberOfChannels: 1 }) as AudioBuffer;

describe("a bed", () => {
  const wanted = (left: number, key = "a") => ({
    key,
    buffer: buffer(),
    from: 1,
    to: 2,
    gain: 0.5,
    pan: 0,
    out: bus,
    left,
    rise: 0.2,
    fall: 0.3,
  });
  /** The gate is the first gain made after the bed's level. */
  const gate = () => made.gains[1].gain;

  it("fades in, holds, and is gone exactly as its skill ends", () => {
    new BedVoices().sync(real(), [wanted(3)]);
    expect(gate().read(0)).toBe(0);
    expect(gate().read(0.2)).toBeCloseTo(1);
    expect(gate().read(2.6)).toBeCloseTo(1);
    expect(gate().read(2.85)).toBeCloseTo(0.5);
    expect(gate().read(3)).toBe(0);
  });
  it("follows an end that moves, and shrugs off a late snapshot", () => {
    const beds = new BedVoices();
    beds.sync(real(), [wanted(3)]);
    // 60 ms late on the way: the same end.
    ctx.currentTime = 1.06;
    beds.sync(real(), [wanted(2)]);
    expect(gate().read(3)).toBe(0);
    // Really a second longer.
    ctx.currentTime = 1.1;
    beds.sync(real(), [wanted(2.9)]);
    expect(gate().read(3.5)).toBeCloseTo(1);
    expect(gate().read(4)).toBe(0);
    // Really shorter.
    ctx.currentTime = 1.2;
    beds.sync(real(), [wanted(0.5)]);
    expect(gate().read(1.7)).toBe(0);
  });
  it("cut short, it is silent within 100 ms and its source stops", () => {
    const beds = new BedVoices();
    beds.sync(real(), [wanted(3)]);
    ctx.currentTime = 1;
    beds.sync(real(), []);
    expect(gate().read(1)).toBeCloseTo(1);
    expect(gate().read(1.1)).toBe(0);
    expect(made.sources[0].stop.mock.calls[0][0]).toBeLessThanOrEqual(1.1);
    expect(beds.playing).toEqual([]);
  });
  it("dips under another skill's sound, never under its own", () => {
    const beds = new BedVoices();
    beds.sync(real(), [wanted(3, "me:coals"), wanted(3, "foe:rod")]);
    const dipped = () =>
      [2, 5].map((room) => made.gains[room].gain.targets.map((t) => t.to));
    beds.dip(real(), "me:coals");
    // Down for the sound, then back.
    expect(dipped()).toEqual([[], [expect.any(Number), 1]]);
    expect(dipped()[1][0]).toBeLessThan(0.5);
    beds.dip(real(), "me:spark");
    expect(dipped()[0]).toHaveLength(2);
  });
  it("ends on time with no more snapshots (a lost connection)", () => {
    new BedVoices().sync(real(), [wanted(1)]);
    expect(gate().read(5)).toBe(0);
  });
});

/** Skill audio with its sheets decoded, noting every clip it plays. */
async function skillAudio(champions: CharacterId[]) {
  const played: (ClipCall & { faded?: number; left?: number })[] = [];
  /** The lanes its beds asked for, in turn. */
  const bedLanes: Lane[] = [];
  let on = true;
  const audio = new SkillAudio(
    {
      effects: () =>
        on
          ? { ctx: real(), lane: (name) => (bedLanes.push(name), bus) }
          : undefined,
      playClip: (call) => {
        const clip: (typeof played)[number] = { ...call };
        if (!on) return undefined;
        played.push(clip);
        return {
          fade: (seconds, to = 0) => {
            clip.faded = seconds;
            clip.left = to;
          },
        };
      },
    },
    async () => new ArrayBuffer(8),
  );
  const decoding = {
    decodeAudioData: (_: ArrayBuffer, done: (b: AudioBuffer) => void) =>
      done(buffer(20)),
  } as unknown as BaseAudioContext;
  audio.sheets.want(decoding, champions);
  await vi.waitFor(() => expect(audio.sheets.settled(champions)).toBe(true));
  return { audio, played, bedLanes, silence: () => (on = false) };
}
const parts = (played: ClipCall[], ability: string) =>
  played
    .filter((c) => c.key.includes(`:${ability}:`))
    .map((c) => c.key.split(":").at(-1));
/** A real cast's snapshots. */
function snapshots(champion: CharacterId, press: Press) {
  const all: { s: Snapshot; at: number }[] = [];
  runSkill(champion, press, "alone", undefined, (s, at) => all.push({ s, at }));
  return all;
}

describe("Mind Maze's walls", () => {
  it("slide back once, as soon as the maze is gone", async () => {
    const { audio, played } = await skillAudio(["mystowl"]);
    const standing = (s: Snapshot) =>
      s.zones.some((z) => z.ability.id === "mind-maze");
    let stood = false,
      gone = false;
    for (const { s, at } of snapshots("mystowl", 3)) {
      ctx.currentTime = at;
      audio.observe(s, "me");
      stood ||= standing(s);
      gone = stood && !standing(s);
      expect(parts(played, "mind-maze").includes("end"), `at ${at} s`).toBe(
        gone,
      );
    }
    expect(gone).toBe(true);
    expect(parts(played, "mind-maze")).toEqual([
      "windUp",
      "cast",
      "tick",
      "end",
    ]);
  });
});

describe("your own cast", () => {
  it("sounds once: on the press, not again when the server confirms", async () => {
    const { audio, played } = await skillAudio(["pyranda"]);
    const cast = snapshots("pyranda", 1);
    audio.observe(cast[0].s, "me");
    expect(audio.press("hot-coals", "me", "cast")).toBe(true);
    // The server's word comes 150 ms later.
    ctx.currentTime = 0.15;
    for (const { s } of cast.slice(1)) audio.observe(s, "me");
    expect(parts(played, "hot-coals").filter((p) => p === "cast")).toHaveLength(
      1,
    );
    expect(parts(played, "hot-coals").filter((p) => p === "tick")).toHaveLength(
      8,
    );
  });
  it("sounds once with a wind-up too, and its cast after it", async () => {
    const { audio, played } = await skillAudio(["voltkit"]);
    const cast = snapshots("voltkit", 3);
    audio.observe(cast[0].s, "me");
    audio.press("thunderstorm", "me", "windUp");
    for (const { s, at } of cast.slice(1)) {
      ctx.currentTime = 0.1 + at;
      audio.observe(s, "me");
    }
    expect(parts(played, "thunderstorm")).toEqual([
      "windUp",
      "cast",
      "tick",
      "tick",
      "tick",
      "tick",
      "end",
    ]);
  });
  it("is the cast itself where an upgrade takes the wind-up away", async () => {
    // Harvest Moon lands at once, and so does Solar Pillar.
    for (const [champion, press, ability] of [
      ["astrabun", 3, "full-moon"],
      ["cindrake", 2, "sunfire-pillar"],
    ] as const) {
      const { audio, played } = await skillAudio([champion]);
      const instant = snapshots(champion, press).map(({ s }) => ({
        ...s,
        players: s.players.map((p) => ({ ...p, charge: undefined })),
      }));
      audio.observe(instant[0], "me");
      audio.press(ability, "me", "cast");
      expect(parts(played, ability), ability).toEqual(["cast"]);
      for (const s of instant.slice(1)) audio.observe(s, "me");
      const heard = parts(played, ability);
      expect(heard.filter((p) => p === "cast")).toHaveLength(1);
      expect(heard).not.toContain("windUp");
      audio.press(ability, "me", "cast");
      audio.refused(ability);
      expect(played.at(-1)!.faded, `${ability} refused`).toBeGreaterThan(0);
    }
  });
  it("sounds without a press (not predicted), and to others, quieter", async () => {
    const loudest: Record<string, number> = {};
    for (const listener of ["me", "foe"]) {
      const { audio, played } = await skillAudio(["voltkit"]);
      for (const { s } of snapshots("voltkit", 3)) audio.observe(s, listener);
      expect(parts(played, "thunderstorm")).toEqual([
        "windUp",
        "cast",
        "tick",
        "tick",
        "tick",
        "tick",
        "end",
      ]);
      loudest[listener] = Math.max(...played.map((c) => c.gain));
    }
    expect(loudest.foe).toBeLessThanOrEqual(loudest.me * OTHERS_VOLUME);
  });
  it("gives your own ultimate a lane of its own, for a boss's warning to hold down", async () => {
    for (const [listener, lane] of [
      ["me", "ultimate"],
      ["foe", "skills"],
    ]) {
      const { audio, played, bedLanes } = await skillAudio(["voltkit"]);
      for (const { s } of snapshots("voltkit", 3)) audio.observe(s, listener);
      expect(new Set(played.map((c) => c.lane))).toEqual(new Set([lane]));
      expect(new Set(bedLanes)).toEqual(new Set([lane]));
    }
    // Any other skill of yours stays with the skills.
    const { audio, played } = await skillAudio(["voltkit"]);
    for (const { s } of snapshots("voltkit", 1)) audio.observe(s, "me");
    expect(new Set(played.map((c) => c.lane))).toEqual(new Set(["skills"]));
  });
  it("refused: its sound ends early and no bed ever starts", async () => {
    const { audio, played } = await skillAudio(["voltkit"]);
    const before = snapshots("voltkit", 1)[0].s;
    audio.observe(before, "me");
    audio.press("lightning-rod", "me", "cast");
    audio.press("spark-dart", "me", "cast");
    audio.refused("lightning-rod");
    audio.observe({ ...before, time: before.time + 1 }, "me");
    expect(audio.beds.playing).toEqual([]);
    expect(played[0].faded).toBeLessThanOrEqual(0.1);
    // Only that one's.
    expect(played[1].faded).toBeUndefined();
  });
  it("a chain's strikes each have their own sound, on the press", async () => {
    const { audio, played } = await skillAudio(["astrabun"]);
    const { clips } = CHAMPION_SOUNDS.astrabun.sheet;
    const chain = snapshots("astrabun", 1);
    let strikes = 0;
    for (const { s, at } of chain) {
      ctx.currentTime = at;
      // Each press is heard 50 ms before the server's word for it.
      if (strikes < 3 && at >= strikes * 0.4 - 0.05) {
        audio.press("mochi-pound", "me", "cast");
        strikes++;
      }
      audio.observe(s, "me");
    }
    expect(played.map((c) => c.span!.at)).toEqual(
      ["pound-1", "pound-2", "pound-3"].map(
        (clip) => clips[clip as keyof typeof clips].at,
      ),
    );
  });
  it("without its recording leaves the cast to the synthesized one", async () => {
    const { audio } = await skillAudio(["voltkit"]);
    expect(audio.press("hot-coals", "me", "cast")).toBe(false);
    expect(audio.press("tide-needle", "me", "cast")).toBe(false);
  });
});

describe("Whiteout", () => {
  it("freezes on its first gust only", async () => {
    const { audio, played } = await skillAudio(["glacelle"]);
    for (const { s, at } of snapshots("glacelle", 3)) {
      ctx.currentTime = at;
      audio.observe(s, "me");
    }
    const { at: freeze } =
      CHAMPION_SOUNDS.glacelle!.sheet.clips["white-freeze"];
    const gusts = played
      .filter((c) => c.key.endsWith(":whiteout:tick"))
      .map((c) => c.span!.at);
    expect(gusts).toHaveLength(6);
    expect(gusts[0]).toBe(freeze);
    expect(gusts.slice(1)).not.toContain(freeze);
  });
});

describe("a hidden fighter", () => {
  const cloud = () => snapshots("shadopus", 2);
  it("hears its own ink; nobody else hears more than the cast", async () => {
    const heard: Record<string, unknown[]> = {};
    for (const listener of ["me", "foe", "ally"]) {
      const { audio, played } = await skillAudio(["shadopus"]);
      let beds = 0;
      for (const { s } of cloud()) {
        audio.observe(s, listener);
        beds = Math.max(beds, audio.beds.playing.length);
      }
      heard[listener] = [parts(played, "ink-cloud"), beds];
    }
    expect(heard).toEqual({
      me: [["cast", "end"], 1],
      foe: [["cast"], 0],
      ally: [["cast"], 0],
    });
  });
  it("winds up in silence for its foes until the cast shows it", async () => {
    const stealth = { kind: "stealth" as const, until: 1e9, nextTick: 1e9 };
    for (const [listener, first] of [
      ["me", "windUp"],
      ["foe", "cast"],
    ]) {
      const { audio, played } = await skillAudio(["shadopus"]);
      for (const { s } of snapshots("shadopus", 3))
        audio.observe(
          {
            ...s,
            players: s.players.map((p) =>
              p.id === "me" && p.charge ? { ...p, statuses: [stealth] } : p,
            ),
          },
          listener,
        );
      expect(parts(played, "kraken-grasp")[0]).toBe(first);
    }
  });
});

describe("a skill's level", () => {
  it("is its kit's once a centred stereo panner has taken its 3 dB", async () => {
    const { audio, played } = await skillAudio(["voltkit"]);
    audio.press("static-lance", "me", "cast");
    const { sheet, skills } = CHAMPION_SOUNDS.voltkit;
    const out = played[0].gain * Math.SQRT1_2;
    expect(20 * Math.log10(out) + sheet.clips.lance.db).toBeCloseTo(
      skills["static-lance"].cast.db,
    );
  });
});

describe("beds in a crowded fight", () => {
  it("keeps yours and the nearest others', and starts none when silent", async () => {
    const { audio, silence } = await skillAudio(["pyranda"]);
    const base = snapshots("pyranda", 1)[5].s;
    const zone = base.zones[0];
    const fighter = base.players[0];
    const names = ["me", "a", "b", "c", "d", "e"];
    const crowd: Snapshot = {
      ...base,
      players: names.map((id, i) => ({ ...fighter, id, x: 100 + i * 200 })),
      zones: names.map((owner, i) => ({
        ...zone,
        id: 100 + i,
        owner,
        // Yours is the farthest from you.
        x: owner === "me" ? 1500 : 100 + i * 200,
        y: fighter.y,
      })),
    };
    audio.observe(crowd, "me");
    expect(audio.beds.playing).toEqual(
      ["me", "a", "b"].map((id) => `${id}:hot-coals`),
    );
    expect(audio.beds.playing).toHaveLength(MAX_BEDS);
    // The two farthest change places by a step: nobody's bed is chopped up.
    const moved = structuredClone(crowd);
    [moved.zones[2].x, moved.zones[3].x] = [crowd.zones[3].x, crowd.zones[2].x];
    const sources = made.sources.length;
    audio.observe({ ...moved, time: crowd.time + 0.03 }, "me");
    expect(audio.beds.playing).toEqual(
      ["me", "a", "b"].map((id) => `${id}:hot-coals`),
    );
    expect(made.sources).toHaveLength(sources);
    audio.quiet();
    expect(audio.beds.playing).toEqual([]);
    silence();
    audio.observe({ ...crowd, time: crowd.time + 0.1 }, "me");
    expect(audio.beds.playing).toEqual([]);
  });
});

describe("room in a crowded fight", () => {
  const foes = 5;
  /** Everybody casts Hot Coals (or basics) on one tick, near you. */
  async function together(ability: string) {
    const { audio, played } = await skillAudio(["pyranda"]);
    const base = snapshots("pyranda", 1)[0].s;
    const ids = ["me", ...Array.from({ length: foes }, (_, i) => `foe${i}`)];
    const [fighter] = base.players;
    const crowd = (events: Snapshot["events"]): Snapshot => ({
      ...base,
      time: base.time + events.length,
      players: ids.map((id) => ({ ...fighter, id })),
      events,
    });
    audio.observe(crowd([]), "me");
    const casts = ids.slice(1).map((owner, i) => ({
      id: 900 + i,
      kind: "cast" as const,
      owner,
      abilityId: ability,
      x: fighter.x,
      y: fighter.y,
      time: base.time,
    }));
    audio.observe(crowd(casts as Snapshot["events"]), "me");
    expect(played).toHaveLength(foes);
    return played.map((c) => c.gain);
  }
  const down = (gains: number[]) => 20 * Math.log10(gains.at(-1)! / gains[0]);
  const { basic, skills } = CHARACTERS.pyranda;
  it("others' basics come in lower the more there are, down to a floor", async () => {
    // (Its takes differ a little in level, which the gain evens out.)
    expect(down(await together(basic.id))).toBeLessThan(-6);
    expect(down(await together(basic.id))).toBeGreaterThan(-CROWD.most - 4);
  });
  it("others' skills give way half as much, their ultimates not at all", async () => {
    expect(down(await together(skills[0].id))).toBeCloseTo(-4.5, 1);
    expect(down(await together(skills[3].id))).toBeCloseTo(0, 5);
  });
  it("others' sounds are cut to their strike; yours and a warning are whole", async () => {
    const tails: Record<string, string[]> = {};
    for (const listener of ["me", "foe"]) {
      const { audio, played } = await skillAudio(["voltkit"]);
      for (const { s } of snapshots("voltkit", 3)) audio.observe(s, listener);
      tails[listener] = parts(
        played.filter((c) => c.tail),
        "thunderstorm",
      ) as string[];
    }
    expect(tails.me).toEqual([]);
    expect(tails.foe).toContain("cast");
    expect(tails.foe).not.toContain("windUp");
  });
  it("your ring drops as you use another skill, not with its own pulses", async () => {
    const { audio, played } = await skillAudio(["pyranda"]);
    audio.press("hot-coals", "me", "cast");
    ctx.currentTime = 0.1;
    audio.press("ember-lob", "me", "cast");
    // Too soon: the strike itself is never touched.
    expect(played[0].left).toBeUndefined();
    ctx.currentTime = 0.5;
    audio.press("hot-coals", "me", "cast");
    expect(played[0].left).toBeUndefined();
    audio.press("ember-lob", "me", "cast");
    expect(played[0].left).toBe(OWN_RING.level);
  });
});

describe("beds while you only watch", () => {
  it("are lower for others, once you are down; yours keeps its level", async () => {
    const base = snapshots("pyranda", 1)[5].s;
    const [zone] = base.zones,
      [fighter] = base.players;
    const scene = (hp: number): Snapshot => ({
      ...base,
      players: ["me", "foe"].map((id) => ({
        ...fighter,
        id,
        hp: id === "me" ? hp : 100,
      })),
      zones: ["me", "foe"].map((owner, i) => ({ ...zone, id: 100 + i, owner })),
    });
    /** Each bed's level, yours first (each bed makes three gains, its level first). */
    const levels = async (hp: number, listener = "me") => {
      made.gains = [];
      const { audio } = await skillAudio(["pyranda"]);
      audio.observe(scene(hp), listener);
      return [made.gains[0].gain.value, made.gains[3].gain.value];
    };
    const [yours, theirs] = await levels(100);
    const [downYours, downTheirs] = await levels(0);
    expect(downYours).toBeCloseTo(yours, 6);
    expect(downTheirs / theirs).toBeCloseTo(WATCHING_BEDS, 6);
    // A spectator only watches too.
    for (const level of await levels(100, "nobody"))
      expect(level).toBeLessThan(theirs * 0.7);
  });
});

describe("the sheets in memory", () => {
  const context = {
    decodeAudioData: (_: ArrayBuffer, done: (b: AudioBuffer) => void) =>
      done(buffer(10)),
  } as unknown as BaseAudioContext;
  /** (Terradon stands for a champion without recordings.) */
  const soundsOf = (c: CharacterId) =>
    c === "terradon" ? undefined : CHAMPION_SOUNDS[c];

  it("are the match's champions' only", async () => {
    const asked: string[] = [];
    const sheets = new SheetLibrary(soundsOf, async (url) => {
      asked.push(url);
      return new ArrayBuffer(8);
    });
    expect(sheets.settled(["voltkit", "terradon"])).toBe(false);
    sheets.want(context, ["voltkit", "pyranda", "terradon"]);
    await vi.waitFor(() =>
      expect(sheets.settled(["voltkit", "pyranda", "terradon"])).toBe(true),
    );
    // Without recordings there is nothing to ask for.
    expect(asked).toHaveLength(2);
    expect(sheets.bytes).toBe(2 * 10 * 32000 * 4);
    sheets.want(context, ["pyranda", "mossloth"]);
    await vi.waitFor(() =>
      expect(sheets.settled(["pyranda", "mossloth"])).toBe(true),
    );
    expect(sheets.ready("voltkit")).toBeUndefined();
    expect(asked).toHaveLength(3);
  });
  it("don't hold the match back when one can't be had", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const sheets = new SheetLibrary(soundsOf, async () => {
      throw new Error("offline");
    });
    sheets.want(context, ["voltkit"]);
    await vi.waitFor(() => expect(sheets.settled(["voltkit"])).toBe(true));
    expect(sheets.ready("voltkit")).toBeUndefined();
  });
});
