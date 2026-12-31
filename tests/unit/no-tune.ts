import type { StoryTune } from "../../apps/client/src/music/tune-player";

/** The story's music, for a test that isn't about it: it plays nothing. */
export const NO_TUNE: StoryTune = {
  tune: undefined,
  play() {},
  mood() {},
  level() {},
  end() {},
};
