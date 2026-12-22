// The small Keepers' sounds (docs/den-keepers.md, "Sounds"): only the
// recording of who lives there loads, and before it is first heard, or the
// synthesized stand-in would play.
import { describe, expect, it, vi } from "vitest";
import { keeperVoice } from "../../apps/client/src/story/den-keepers/sounds";

const audio = () => ({
  sfx: vi.fn(),
  prepareSounds: vi.fn(async () => {}),
});

describe("a Keeper's sound", () => {
  it("loads as its sleeper moves in", () => {
    const game = audio();
    keeperVoice(game).movesIn(["grumblecrag", "somnara"]);
    expect(game.prepareSounds).toHaveBeenCalledWith(["story-snore"]);
  });
  it("loads nothing for those who make none", () => {
    const game = audio();
    keeperVoice(game).movesIn(["grumblecrag", "fizz", "crackle"]);
    expect(game.prepareSounds).not.toHaveBeenCalled();
  });
  it("is the recording, well under its level in the comic", () => {
    const game = audio();
    keeperVoice(game).says("somnara");
    keeperVoice(game).says("fizz");
    expect(game.sfx).toHaveBeenCalledTimes(1);
    const [call, recording] = game.sfx.mock.calls[0];
    expect(recording).toBe("story-snore");
    expect(call.volume).toBeLessThan(0.5);
  });
});
