import { describe, expect, it } from "vitest";
import { TurnMirrorTaps } from "../../apps/client/src/battle/turn-mirror-taps";
import { TurnMirrorPresses } from "../../apps/server/src/turn-mirror-presses";
import {
  PRISMATAIL,
  type TurnMirrorTap,
} from "../../packages/shared/src/raid-prismatail";

const sent = (taps: TurnMirrorTaps, seq = 0) => {
  const out: TurnMirrorTap[] = [];
  taps.send(seq, (tap) => out.push(tap));
  return out;
};

describe("Turn mirror's taps on the phone", () => {
  it("shows each tap at once and sends it once, after the input it follows", () => {
    const taps = new TurnMirrorTaps();
    taps.tap("me", 2, 0);
    taps.tap("me", 2, 10);
    expect(taps.ahead(2, {})).toBe(2);
    expect(taps.ahead(1, {})).toBe(0);
    expect(sent(taps, 7)).toEqual([
      { n: 1, mirror: 2, seq: 7 },
      { n: 2, mirror: 2, seq: 7 },
    ]);
    expect(sent(taps, 8)).toEqual([]);
  });
  it("hands a step over to the server's angle in the snapshot that carries it", () => {
    const taps = new TurnMirrorTaps();
    taps.tap("me", 0, 0);
    taps.tap("me", 0, 0);
    expect(taps.ahead(0, { me: 1, other: 9 })).toBe(1);
    taps.settle("me", { me: 2 }, 100);
    expect(taps.ahead(0, { me: 2 })).toBe(0);
  });
  it("shows nothing a server that doesn't count taps would not do", () => {
    const taps = new TurnMirrorTaps();
    taps.tap("me", 0, 0);
    expect(taps.ahead(0, undefined)).toBe(0);
  });
  it("lets go of a tap that is never answered", () => {
    const taps = new TurnMirrorTaps();
    taps.tap("me", 0, 0);
    taps.settle("me", {}, 2499);
    expect(taps.ahead(0, {})).toBe(1);
    taps.settle("me", {}, 2500);
    expect(taps.ahead(0, {})).toBe(0);
  });
  it("counts on after the page is opened again mid-fight", () => {
    const taps = new TurnMirrorTaps();
    taps.settle("me", { me: 40 }, 0);
    taps.tap("me", 0, 0);
    expect(taps.ahead(0, { me: 40 })).toBe(1);
    expect(sent(taps)[0].n).toBe(41);
  });
});

describe("Turn mirror's taps on the server", () => {
  const near = () => true;
  const tap = (n: number, mirror = 0, seq = 0) => ({ n, mirror, seq });
  it("waits for the input the tap followed, then checks the reach once", () => {
    const p = new TurnMirrorPresses(),
      turned: number[] = [];
    const turn = (m: number) => (turned.push(m), true);
    p.tap("a", tap(1, 0, 5), 0);
    p.step({ id: "a", ack: 4 }, 0.1, near, turn);
    expect(turned).toEqual([]);
    p.step({ id: "a", ack: 5 }, 0.2, near, () => false);
    // They walked off since: it was in reach when they tapped.
    p.step({ id: "a", ack: 6 }, 0.3, () => false, turn);
    expect(turned).toEqual([0]);
    expect(p.done).toEqual({ a: 1 });
  });
  it("answers a tap out of reach in its place, turning nothing", () => {
    const p = new TurnMirrorPresses(),
      turned: number[] = [];
    p.tap("a", tap(1, 1), 0);
    p.tap("a", tap(2, 0), 0);
    p.step(
      { id: "a", ack: 0 },
      0,
      (m) => m === 0,
      (m) => (turned.push(m), true),
    );
    expect(turned).toEqual([0]);
    expect(p.done.a).toBe(2);
  });
  it("answers every tap, also those too late, too many or dropped", () => {
    const p = new TurnMirrorPresses();
    p.tap("a", tap(1), 0);
    p.expire("a", 1.4);
    expect(p.done.a).toBeUndefined();
    p.expire("a", 1.5);
    expect(p.done.a).toBe(1);
    const many = PRISMATAIL.turn.waiting + 3;
    for (let n = 2; n < 2 + many; n++) p.tap("a", tap(n), 2);
    let turns = 0;
    for (let i = 0; i < many; i++)
      p.step({ id: "a", ack: 0 }, 2, near, () => !!++turns);
    expect(turns).toBe(PRISMATAIL.turn.waiting);
    expect(p.done.a).toBe(1 + many);
    p.tap("a", tap(50), 3);
    p.tap("b", tap(7), 3);
    p.clear();
    expect(p.done).toEqual({ a: 50, b: 7 });
  });
});
