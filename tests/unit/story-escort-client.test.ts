// Whoever you look after in a story stage, on your own screen: where your
// fighter looks (story/escort-aim.ts) and what Fawnfare does beside you
// (story/fawnfare/escort-look.ts).
import { describe, expect, it } from "vitest";
import type { Snapshot } from "../../packages/shared/src/index";
import { STORY_ESCORTS } from "../../packages/shared/src/story/escort";
import type { ShyStep } from "../../packages/shared/src/story/shy-start";
import { fullHealth } from "../../apps/client/src/battle/full-health";
import { Knocks } from "../../apps/client/src/story/bodies/knocks";
import { escortBar } from "../../apps/client/src/story/bodies/escort-bar";
import { escortOf, eyeToEye } from "../../apps/client/src/story/escort-aim";
import {
  SCARED_SECONDS,
  careLook,
  careStep,
  type CareStep,
} from "../../apps/client/src/story/fawnfare/escort-look";
import { StepLine } from "../../apps/client/src/story/fawnfare/step-line";

const HEALTH = STORY_ESCORTS.fawnfare.health;
const fawn = {
  id: "fawn",
  body: "fawnfare",
  character: "voltkit",
  hp: HEALTH,
};
const told = (
  shy: { step: ShyStep; since: number } | undefined,
  escort: { step: "stand" | "follow" | "calm"; since: number },
) =>
  ({
    code: "ROOM",
    mode: "raid",
    players: [{ id: "me", character: "voltkit", hp: 100 }, fawn],
    story: {
      ...(shy ? { shy: { ...shy, light: 1 } } : {}),
      escort: { id: "fawn", body: "fawnfare", health: HEALTH, ...escort },
    },
  }) as unknown as Snapshot;

describe("whom you look after, on your screen", () => {
  it("is who you face with no foe about, and whatever you aim at in the look", () => {
    const at = (step: ShyStep) =>
      told({ step, since: 1 }, { step: "stand", since: 0 });
    expect(escortOf(at("hush"))?.id).toBe("fawn");
    expect(eyeToEye(at("hush"))).toBeUndefined();
    expect(eyeToEye(at("look"))?.id).toBe("fawn");
    expect(eyeToEye(at("heel"))).toBeUndefined();
    const alone = { players: [] } as unknown as Snapshot;
    expect(escortOf(alone)).toBeUndefined();
  });

  it("has its own full health, not its kit's", () => {
    const s = told(undefined, { step: "stand", since: 0 });
    expect(fullHealth(s, s.players[1])).toBe(STORY_ESCORTS.fawnfare.health);
    expect(fullHealth(s, s.players[0])).not.toBe(HEALTH);
  });
});

describe("the bar under whom you look after", () => {
  const at = (hp: number, togetherAt?: number) => {
    const s = told({ step: "heel", since: 6 }, { step: "stand", since: 0 });
    Object.assign(s.players[1], { hp });
    Object.assign(s.story!.shy!, { togetherAt });
    return s;
  };
  it("comes up once you are together, and counts its own health", () => {
    expect(escortBar(at(HEALTH), "fawn", 5)?.alpha).toBe(0);
    expect(escortBar(at(HEALTH, 6), "fawn", 6)?.alpha).toBe(0);
    const rising = escortBar(at(HEALTH, 6), "fawn", 6.15)!.alpha;
    expect(rising).toBeGreaterThan(0);
    expect(rising).toBeLessThan(1);
    expect(escortBar(at(HEALTH / 2, 6), "fawn", 8)).toEqual({
      share: 0.5,
      alpha: 1,
    });
    expect(escortBar(at(HEALTH, 6), "me", 8)).toBeUndefined();
  });
});

describe("what Fawnfare does beside you", () => {
  it("goes by its first seconds, then by its own walk", () => {
    const step = (...a: Parameters<typeof told>) =>
      careStep(told(...a).story)?.step;
    expect(step({ step: "come", since: 3 }, { step: "stand", since: 0 })).toBe(
      "come",
    );
    // Together, and it hasn't walked by itself yet.
    expect(step({ step: "heel", since: 6 }, { step: "stand", since: 0 })).toBe(
      "heel",
    );
    expect(step({ step: "heel", since: 6 }, { step: "follow", since: 7 })).toBe(
      "follow",
    );
    expect(step({ step: "heel", since: 6 }, { step: "stand", since: 9 })).toBe(
      "stand",
    );
    expect(step(undefined, { step: "calm", since: 9 })).toBe("calm");
    expect(careStep(undefined)).toBeUndefined();
  });

  it("eases from each into the next, hums when calm, is scared by a hit", () => {
    const line = new StepLine<CareStep>();
    line.hear({ step: "heel", since: 6 });
    line.hear({ step: "follow", since: 7 });
    line.hear({ step: "calm", since: 9 });
    expect(careLook(line, 7.05)).toMatchObject({
      move: "walk",
      from: { move: "stand" },
    });
    expect(careLook(line, 9.5)).toMatchObject({
      move: "hum",
      expression: "humming",
    });
    expect(careLook(line, 9.5, [0.1]).expression).toBe("scared");
    expect(careLook(line, 9.5, [0.1 + SCARED_SECONDS]).expression).toBe(
      "humming",
    );
  });

  it("stays scared while the next hit is on its way", () => {
    const line = new StepLine<CareStep>();
    line.hear({ step: "calm", since: 0 });
    const knocks = new Knocks(SCARED_SECONDS);
    const face = (newest: number, time: number) =>
      careLook(line, time, knocks.since(newest, time)).expression;
    expect(face(9, 9.1)).toBe("scared");
    // The room has the second hit 0.2 s before it is drawn.
    expect(face(9.4, 9.2)).toBe("scared");
    expect(face(9.4, 9.9)).toBe("scared");
    expect(face(9.4, 9.45 + SCARED_SECONDS)).toBe("humming");
  });
});
