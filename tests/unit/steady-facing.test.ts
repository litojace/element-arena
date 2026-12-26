import { describe, expect, it } from "vitest";
import {
  RUN_THROUGH_AFTER,
  facing,
} from "../../apps/client/src/animation/controller";
import {
  CLEAR_TURN,
  MEANT_AFTER,
  SteadyFacing,
  WATCHES_AIM,
  type FighterHeading,
} from "../../apps/client/src/battle/steady-facing";
import {
  CHARACTERS,
  ELEMENT_GIFTS,
  STATUS_RULES,
  basicInterval,
  type MatchMode,
} from "../../packages/shared/src/index";

const RIGHT = 0,
  DOWN = Math.PI / 2,
  LEFT = Math.PI,
  FRAME = 1000 / 60;

/** The views drawn, frame by frame, for `ms` of a fight. */
function views(ms: number, heading: (now: number) => Partial<FighterHeading>) {
  const steady = new SteadyFacing(),
    seen: string[] = [];
  for (let now = 0; now < ms; now += FRAME)
    seen.push(
      facing(
        steady.angleOf("a", now, {
          aim: RIGHT,
          attacking: false,
          nextAttackIn: 0,
          dashing: false,
          charging: false,
          pushed: false,
          mine: false,
          ...heading(now),
        }),
      ),
    );
  return seen;
}
/** The attack held, one every `interval` ms, walking the other way. */
const held = (now: number, interval: number) => ({
  walk: LEFT,
  attacking: now % interval < RUN_THROUGH_AFTER.basic!,
  nextAttackIn: interval - (now % interval),
});
const gift = ELEMENT_GIFTS.Electric!.value;
const turns = (seen: string[]) =>
  seen.filter((view, i) => i && view !== seen[i - 1]).length;

describe("the way a fighter is drawn", () => {
  it("keeps a charge's way to its end, though the aim turns back to the foe", () => {
    const seen = views(900, (now) => ({
      // It charges left for 0.6 s; its aim is on the foe behind it from 0.4 s.
      aim: now < 400 ? LEFT : RIGHT,
      walk: LEFT,
      attacking: now < 560,
      charging: now < 560,
      dashing: now < 600,
    }));
    expect(seen.slice(0, Math.floor(590 / FRAME))).not.toContain("right");
    expect(seen.at(-1)).toBe("right");
    expect(turns(seen)).toBe(1);
  });

  it("doesn't turn while a hit pushes it away, unless it attacks", () => {
    for (const mine of [false, true])
      for (const attacks of [false, true]) {
        // It runs left; pushed from 0.3 s, it aims at whoever hit it.
        const seen = views(480, (now) => ({
          mine,
          aim: now < 300 ? LEFT : RIGHT,
          walk: now < 300 ? LEFT : undefined,
          pushed: now >= 300,
          attacking: attacks && now >= 400,
        }));
        expect(seen.at(-1)).toBe(attacks ? "right" : "left");
        expect(turns(seen)).toBe(attacks ? 1 : 0);
      }
  });

  it("doesn't turn back between two shots of a burst, for any champion at any pace", () => {
    const modes: [MatchMode, number][] = [
      ["duel", 2],
      ["teams", 4],
      ["ffa", 3],
      ["ffa", 4],
      ["ffa", 6],
    ];
    for (const champion of Object.values(CHARACTERS))
      for (const [mode, players] of modes)
        for (const pace of [1, STATUS_RULES.empowerInterval, gift])
          for (const mine of [true, false]) {
            const interval =
                basicInterval(champion, false, mode, players) * 1000 * pace,
              seen = views(6000, (now) => ({ ...held(now, interval), mine })),
              who = `${champion.id}, ${mode} of ${players}, ${interval} ms`;
            expect(turns(seen), who).toBe(0);
            expect(seen[0], who).toBe("right");
          }
  });

  it("holds your burst together though the server's word on it comes late", () => {
    const interval = CHARACTERS.terradon.basic.interval! * 1000,
      seen = views(6000, (now) => ({
        ...held(now, interval),
        // It hears of each attack 200 ms after it showed: its pose is over.
        nextAttackIn:
          now % interval < 200 ? 0 : interval - (now % interval) + 200,
        mine: true,
      }));
    expect(turns(seen)).toBe(0);
  });

  it("goes its way sooner after a quick attack than after a slow one", () => {
    const back = (id: "pyranda" | "terradon") => {
      const interval = CHARACTERS[id].basic.interval! * 1000,
        seen = views(1500, (now) => ({
          walk: LEFT,
          attacking: now < RUN_THROUGH_AFTER.basic!,
          nextAttackIn: Math.max(0, interval - now),
          mine: true,
        }));
      expect(turns(seen), id).toBe(1);
      return seen.indexOf("left") * FRAME;
    };
    expect(back("pyranda")).toBeLessThan(540);
    expect(back("terradon")).toBeGreaterThan(600);
  });

  it("goes its way if it never attacked, whatever the server says", () => {
    for (const nextAttackIn of [-5000, 0, 400])
      expect(new Set(views(500, () => ({ walk: LEFT, nextAttackIn })))).toEqual(
        new Set(["left"]),
      );
  });

  it("goes its way again once the burst is over", () => {
    const seen = views(1500, (now) => ({ walk: LEFT, attacking: now < 100 }));
    expect(turns(seen)).toBe(1);
    const at = seen.indexOf("left") * FRAME;
    expect(at).toBeGreaterThan(WATCHES_AIM.least);
    expect(at).toBeLessThan(100 + WATCHES_AIM.least + MEANT_AFTER + 3 * FRAME);
  });

  it("faces an attack's aim and a dash's way in the same frame", () => {
    const steady = new SteadyFacing(),
      at = (now: number, heading: Partial<FighterHeading>) =>
        steady.angleOf("a", now, {
          aim: RIGHT,
          walk: LEFT,
          attacking: false,
          nextAttackIn: 0,
          dashing: false,
          charging: false,
          mine: false,
          ...heading,
        });
    expect(at(0, {})).toBe(LEFT);
    expect(at(16, { attacking: true })).toBe(RIGHT);
    expect(at(32, { dashing: true, walk: DOWN })).toBe(DOWN);
    // An attack's angle is its aim to the last digit, near a diagonal too.
    const nearDiagonal = Math.PI / 4 + CLEAR_TURN / 2;
    expect(at(48, { attacking: true, aim: nearDiagonal })).toBe(nearDiagonal);
  });

  it("doesn't flicker along a diagonal or for a bot's quick sidesteps", () => {
    const wobble = views(3000, (now) => ({
      walk: Math.PI / 4 + (CLEAR_TURN / 2) * Math.sin(now / 40),
    }));
    expect(turns(wobble)).toBe(0);
    const sidesteps = views(3000, (now) => ({
      walk: now % 400 < 66 && now > 100 ? LEFT : RIGHT,
    }));
    expect(turns(sidesteps)).toBe(0);
  });

  it("turns for good soon after a clear change of direction", () => {
    const seen = views(1000, (now) => ({ walk: now < 300 ? RIGHT : LEFT }));
    expect(turns(seen)).toBe(1);
    expect(seen.indexOf("left") * FRAME).toBeLessThan(
      300 + MEANT_AFTER + 3 * FRAME,
    );
  });

  it("turns your own fighter in the frame you change direction", () => {
    const seen = views(400, (now) => ({
      walk: now < 190 ? RIGHT : LEFT,
      mine: true,
    }));
    expect(turns(seen)).toBe(1);
    expect(seen.indexOf("left") * FRAME).toBeLessThan(190 + FRAME);
  });

  it("starts afresh for a fighter who left and came back", () => {
    const steady = new SteadyFacing(),
      walkingLeft = {
        aim: RIGHT,
        attacking: false,
        nextAttackIn: 0,
        dashing: false,
        charging: false,
        mine: false,
      };
    steady.angleOf("a", 0, { ...walkingLeft, attacking: true });
    steady.forget("a");
    expect(steady.angleOf("a", 16, { ...walkingLeft, walk: LEFT })).toBe(LEFT);
  });
});
