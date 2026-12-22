import { describe, expect, it } from "vitest";
import { TurnMirrorPress } from "../../apps/client/src/battle/turn-mirror-press";

const STEP = 1000 / 30;
/** Which inputs carry a press, as "1" and "0", for taps before given inputs. */
function sent(taps: number[], attackSeenAt: number[] = [], inputs = 20) {
  const press = new TurnMirrorPress(),
    me = { basicAt: 0 };
  let out = "";
  for (let i = 0; i < inputs; i++) {
    if (taps.includes(i)) press.tap();
    if (attackSeenAt.includes(i)) me.basicAt = i + 10;
    out += press.step(1000 + i * STEP, me, i) ? "1" : "0";
  }
  return out;
}
const runs = (out: string) => out.split("0").filter(Boolean).length;

describe("Turn mirror's taps", () => {
  it("sends one press until the app sees its attack", () => {
    expect(sent([2], [6], 10)).toBe("0011110000");
  });
  it("gives up when no attack comes", () => {
    const out = sent([0], [], 60);
    expect(runs(out)).toBe(1);
    expect(out.endsWith("0")).toBe(true);
  });
  it("sends a second tap as a press of its own, during the first or after it", () => {
    for (const second of [1, 3, 5, 6, 7, 12])
      expect(runs(sent([0, second], [6, 14])), `tap at ${second}`).toBe(2);
    expect(runs(sent([0, 2, 4], [12]))).toBe(3);
  });
  it("forgets every tap when the fight stops", () => {
    const press = new TurnMirrorPress();
    press.tap();
    press.step(1000, { basicAt: 0 }, 0);
    press.tap();
    press.stop();
    expect(press.step(1033, { basicAt: 0 }, 0)).toBe(false);
  });
});
