import { describe, expect, it } from "vitest";
import {
  PITCH_MIX,
  PitchAudio,
  nearness,
  partOf,
} from "../../apps/client/src/game-audio/pitch-audio";
import type { GameAudio } from "../../apps/client/src/game-audio/game-audio";
import {
  PitchTracker,
  type BallMoment,
} from "../../apps/client/src/game-audio/pitch-tracker";
import {
  PLAZA_BALL,
  PLAZA_PITCH,
  plazaBallRoll,
} from "../../packages/shared/src/plaza";

const DT = 1 / 60,
  ME = 1,
  BOT = 7,
  KEEPER = 8,
  MID = { x: 2280, y: 900 };
const ball = (over: Partial<BallMoment> = {}): BallMoment => ({
  ...MID,
  vx: 0,
  vy: 0,
  lock: 0,
  last: ME,
  keeper: false,
  ...over,
});
/** What the tracker says of these frames, one after another. */
const told = (...frames: (BallMoment | null)[]) => {
  const tracker = new PitchTracker();
  return frames.map((f) => tracker.observe(f, DT)).filter((c) => c !== null);
};
/** The ball `n` frames on with nobody at it, by the game's own rule. */
function rolls(from: BallMoment, n: number) {
  const b = { ...from, z: 0, vz: 0 },
    frames = [from];
  for (let i = 0; i < n; i++) {
    plazaBallRoll(b, DT);
    frames.push({ ...from, x: b.x, y: b.y, vx: b.vx, vy: b.vy, lock: b.lock });
  }
  return frames;
}

describe("what the ball does", () => {
  it("a shot is one kick, as fast as the ball leaves it", () => {
    const shot = ball({ vx: PLAZA_BALL.dashKick });
    const cues = told(ball(), ...rolls(shot, 10));
    expect(cues).toHaveLength(1);
    expect(cues[0]).toMatchObject({ what: "kick", by: ME });
    expect(cues[0]!.speed).toBeCloseTo(PLAZA_BALL.dashKick);
  });
  it("a shot the news takes back and plays again is still one", () => {
    const shot = ball({ vx: 860 });
    expect(told(ball(), shot, ball(), shot)).toHaveLength(1);
  });
  it("a dribbler's touch, then the shot, are two", () => {
    const cues = told(ball(), ball({ vx: 250 }), ball({ vx: 860 }));
    expect(cues.map((c) => c!.speed)).toEqual([250, 860]);
  });
  it("walking it along, a roll and a side line say nothing", () => {
    expect(told(ball({ vx: 250 }), ball({ vx: 260, vy: 60 }))).toEqual([]);
    const line = ball({ y: PLAZA_PITCH.y0 + 60, vx: 90, vy: -500 });
    expect(told(...rolls(line, 40))).toEqual([]);
  });
  it("off a post it is the post, whoever shot", () => {
    const post = ball({
      x: PLAZA_PITCH.x1 - 90,
      y: PLAZA_PITCH.gy0 - 4,
      vx: 600,
    });
    expect(told(...rolls(post, 20)).map((c) => c!.what)).toEqual(["post"]);
  });
  it("a keeper who stops a fast ball has saved it; anyone else kicks", () => {
    const shot = ball({ vx: 600, last: BOT }),
      stopped = { vx: -120 };
    const saved = ball({ ...stopped, last: KEEPER, keeper: true });
    expect(told(shot, saved)).toMatchObject([{ what: "save", by: KEEPER }]);
    expect(told(shot, ball({ ...stopped, last: ME }))).toMatchObject([
      { what: "kick", by: ME },
    ]);
  });
  it("a goal, and the ball put back on its spot, are not kicks", () => {
    const flying = ball({ x: PLAZA_PITCH.x1 - 10, vx: 700 }),
      inside = ball({ x: PLAZA_PITCH.x1 + 4, lock: 1.5 });
    expect(told(flying, inside, inside, ball())).toEqual([]);
    expect(told(flying, null, ball({ vx: 600 }))).toEqual([]);
  });
});

describe("who hears it, and how loud", () => {
  type Played = { part: string; volume: number; priority: number };
  const at = (x: number, y: number) => ({
    x,
    y,
    me: ME as number | null,
    isBot: (id: number) => id === BOT || id === KEEPER,
  });
  function listen() {
    const heard: Played[] = [];
    const game = {
      play: (sound: { part: string }, how: Omit<Played, "part">) => {
        heard.push({ part: sound.part, ...how });
      },
    } as unknown as GameAudio;
    return { heard, audio: new PitchAudio(game) };
  }
  /** One shot at the middle, by this one, heard from here. */
  function shot(by: number, ear = at(MID.x, MID.y), speed = 600) {
    const { heard, audio } = listen();
    audio.observe(ball({ last: by }), DT, ear);
    audio.observe(ball({ last: by, vx: speed }), DT, ear);
    return heard[0];
  }

  it("a bot's shot is softer than yours", () => {
    expect(shot(BOT).volume).toBeCloseTo(shot(ME).volume * PITCH_MIX.bots);
    expect(shot(BOT).priority).toBeLessThan(shot(ME).priority);
  });
  it("a push at your feet is the light one, a shot the hard one", () => {
    expect(shot(ME, undefined, 250).part).toBe("kick-light");
    expect(shot(ME, undefined, 600).part).toBe("kick-hard");
    const force = (speed: number) =>
      partOf({ what: "kick", at: MID, by: ME, speed }).force;
    expect(force(860)).toBeGreaterThan(force(600));
  });
  it("quieter with distance, and nothing away from the pitch", () => {
    const volumes = [0, 200, 400, 600].map(
      (d) => shot(ME, at(MID.x - d, MID.y)).volume,
    );
    expect(volumes).toEqual([...volumes].sort((a, b) => b - a));
    expect(shot(ME, at(MID.x - PITCH_MIX.far, MID.y))).toBeUndefined();
    expect(nearness(MID, MID)).toBe(1);
  });
  it("a scramble of bots is a few sounds, and yours still comes", () => {
    const { heard, audio } = listen(),
      ear = at(MID.x, MID.y);
    audio.observe(ball({ last: 20 }), DT, ear);
    for (let i = 0; i < 8; i++)
      audio.observe(ball({ last: 20 + i, vx: i % 2 ? 600 : -600 }), DT, ear);
    expect(heard).toHaveLength(PITCH_MIX.most);
    audio.observe(ball({ last: ME, vy: 860 }), DT, ear);
    expect(heard).toHaveLength(PITCH_MIX.most + 1);
  });
  it("a goal is heard at the pitch only", () => {
    const { heard, audio } = listen();
    audio.goal(MID, { x: MID.x - 300, y: MID.y });
    audio.goal(MID, { x: 500, y: 900 });
    expect(heard.map((h) => h.part)).toEqual(["goal"]);
  });
});
