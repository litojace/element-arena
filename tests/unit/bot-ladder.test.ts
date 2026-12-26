import { describe, expect, it } from "vitest";
import {
  LOSS_STREAK_HINT,
  easierBot,
  stepLosses,
} from "../../apps/client/src/bot-ladder";

describe("losses in a row against bots", () => {
  it("counts losses, resets on a win and ignores draws", () => {
    let l = { streak: 0 };
    l = stepLosses(l, "loss");
    l = stepLosses(l, "loss");
    expect(stepLosses(l, "draw")).toEqual({ streak: 2 });
    l = stepLosses(l, "loss");
    expect(l.streak).toBe(LOSS_STREAK_HINT);
    expect(stepLosses(l, "win")).toEqual({ streak: 0 });
  });

  it("offers the next level down in AI mode, none below Easy", () => {
    expect(easierBot("hard")).toBe("normal");
    expect(easierBot("normal")).toBe("easy");
    expect(easierBot("easy")).toBeNull();
  });
});
