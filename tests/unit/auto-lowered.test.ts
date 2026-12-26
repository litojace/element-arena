import { beforeEach, describe, expect, it, vi } from "vitest";
import { BattleLoweredNotice } from "../../apps/client/src/battle/lowered-notice";
import { lowerPlaza } from "../../apps/client/src/plaza/auto-low";
import { t } from "../../apps/client/src/i18n";

/** Owner's rules, 22 Dec: when Auto lowers the graphics by itself, the game
 * says so in one line. */
const BATTLE = t("settings.graphics.lowered.battle");

describe("Auto lowered the battle's graphics", () => {
  it("is said once, at the next break", () => {
    const notice = new BattleLoweredNotice(),
      say = vi.fn();
    notice.atBreak("high", say);
    expect(say).not.toHaveBeenCalled();
    // High to Medium to Low in one round: one line.
    notice.changed("high");
    notice.changed("medium");
    notice.atBreak("low", say);
    notice.atBreak("low", say);
    expect(say.mock.calls).toEqual([[BATTLE]]);
  });
  it("is not said when Auto went up, or came back up by the break", () => {
    const notice = new BattleLoweredNotice(),
      say = vi.fn();
    notice.changed("medium");
    notice.atBreak("high", say);
    notice.changed("high");
    notice.changed("medium");
    notice.atBreak("high", say);
    expect(say).not.toHaveBeenCalled();
  });
});

describe("Auto lowered the Plaza's graphics", () => {
  const kept = new Map<string, string>();
  beforeEach(() => {
    kept.clear();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => kept.get(k) ?? null,
      setItem: (k: string, v: string) => void kept.set(k, v),
      removeItem: (k: string) => void kept.delete(k),
    });
  });
  it("is remembered with how slow it was, and said", () => {
    const say = vi.fn();
    lowerPlaza(41.4, say);
    expect(kept.get("ea-graphics-auto")).toBe("low");
    expect(kept.get("ea-graphics-auto-why")).toBe("Plaza ran at 41 fps");
    expect(say.mock.calls).toEqual([[t("settings.graphics.lowered.plaza")]]);
    vi.unstubAllGlobals();
  });
});
