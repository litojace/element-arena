import { describe, expect, it } from "vitest";
import { MatchThumb } from "../../apps/client/src/results/screen/match-thumb";

/** Which of these presses (ms after the results show) press a button. */
function counted(presses: number[]) {
  const thumb = new MatchThumb(1000);
  return presses.filter((at) => {
    thumb.press(1000 + at);
    return thumb.takeClick();
  });
}

describe("the thumb still fighting as the results come up", () => {
  it("presses nothing by lifting a finger that was down before", () => {
    expect(new MatchThumb(0).takeClick()).toBe(false);
  });
  it("presses nothing with the last taps on Attack", () => {
    expect(counted([50, 250, 450, 650, 850, 1050])).toEqual([]);
    expect(counted([600])).toEqual([]);
  });
  it("counts a press made for the results", () => {
    expect(counted([750])).toEqual([750]);
    expect(counted([100, 300, 900])).toEqual([900]);
  });
  it("never keeps an eager player waiting for long", () => {
    const eager = Array.from({ length: 12 }, (_, i) => 200 * (i + 1));
    expect(counted(eager)).toEqual([2200, 2400]);
  });
  it("counts each press once", () => {
    const thumb = new MatchThumb(0);
    thumb.press(5000);
    expect([thumb.takeClick(), thumb.takeClick()]).toEqual([true, false]);
  });
});
