import { describe, expect, it } from "vitest";
import {
  ARENAS,
  ARENA_ROTATION,
  COURTS_VERSION,
  RULES,
  layoutOf,
  type Rect,
} from "@arena/shared";
import { practiceCourtFor } from "../../apps/server/src/practice-court";
import { Arena } from "../../apps/server/src/simulation";

const practice = (version = COURTS_VERSION) => {
  const a = new Arena("PRACTICE");
  a.practice = { unlimitedCooldowns: false, targetAttacks: false };
  a.rotateArenas = true;
  a.courtsVersion = () => version;
  a.add("me", "Me", "voltkit");
  a.add("target", "Training target");
  a.resetPractice();
  return a;
};
const run = (a: Arena, seconds: number) => {
  for (let i = 0; i < seconds * RULES.tick; i++) a.tick();
};
const spots = (a: Arena) => a.players.map((p) => ({ x: p.x, y: p.y }));
/** Does `r`, grown by `pad`, reach into the box from (x0, y0) to (x1, y1)? */
const reaches = (r: Rect, pad: number, box: number[]) =>
  r.x - pad < box[2] &&
  r.x + r.w + pad > box[0] &&
  r.y - pad < box[3] &&
  r.y + r.h + pad > box[1];

describe("the practice court", () => {
  const court = practiceCourtFor(COURTS_VERSION);

  it("is a court of the game with the fewest blocks", () => {
    const fewest = Math.min(
      ...ARENA_ROTATION.map((id) => ARENAS[id].obstacles.length),
    );
    expect(court.layout.obstacles).toEqual(ARENAS[court.arena].obstacles);
    expect(court.layout.obstacles).toHaveLength(fewest);
  });
  it("keeps the lane between you and the target clear", () => {
    const [you, target] = court.spots;
    const lane = [you.x, you.y, target.x, target.y];
    for (const r of court.layout.obstacles)
      expect(reaches(r, RULES.radius + 20, lane)).toBe(false);
  });
  it("sends its layout, with no hazard to paint that does nothing", () => {
    const sent = practice().snapshot();
    expect(sent.arena).toBe("tide-pools");
    expect(sent.court?.hazards).toEqual([]);
    expect(layoutOf(sent)).toEqual(court.layout);
  });
  it("sends the same without the server's room set-up", () => {
    const a = new Arena("BARE");
    a.practice = { unlimitedCooldowns: false, targetAttacks: false };
    a.add("me", "Me", "voltkit");
    a.add("target", "Training target");
    a.resetPractice();
    expect(a.snapshot().court).toEqual(court.layout);
  });
  it("starts, resets and brings both fighters back on its spots", () => {
    const a = practice();
    expect(spots(a)).toEqual(court.spots);
    for (const p of a.players) Object.assign(p, { x: 200, y: 200 });
    a.resetPractice();
    expect(spots(a)).toEqual(court.spots);
    for (const p of a.players) Object.assign(p, { x: 200, y: 200, hp: 0 });
    run(a, 0.1);
    expect(spots(a)).toEqual(court.spots);
    expect(a.players.every((p) => p.hp > 0)).toBe(true);
  });
  it("neither hurts nor moves you where the marsh's ponds are in a match", () => {
    const a = practice();
    const [pond] = ARENAS["tide-pools"].hazards;
    const [me] = a.players;
    Object.assign(me, { x: pond.x, y: pond.y });
    const { hp } = me;
    run(a, pond.period * 2);
    expect([me.x, me.y, me.hp]).toEqual([pond.x, pond.y, hp]);
  });
  it("stops you at the blocks it sends", () => {
    const a = practice();
    const [me] = a.players;
    const log = court.layout.obstacles[0];
    Object.assign(me, { x: log.x + log.w / 2, y: log.y - 60 });
    for (let i = 0; i < RULES.tick; i++) {
      me.lastInput = { ...me.lastInput, dy: 1 };
      a.tick();
    }
    expect(me.y).toBeGreaterThan(log.y - 60);
    expect(me.y).toBeLessThanOrEqual(log.y);
  });
  it("stays the Dojo for a build that can't read a court from the state", () => {
    for (const version of [0, 1]) {
      const a = practice(version);
      expect(a.arenaId).toBe("classic");
      expect(a.layout()).toEqual(ARENAS.classic);
      expect(spots(a)).toEqual(practiceCourtFor(version).spots);
    }
  });
});
