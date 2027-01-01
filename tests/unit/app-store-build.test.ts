import { expect, test } from "vitest";
import * as storyFlag from "../../apps/client/src/story/story-flag";
import { STORY_OFF } from "../../scripts/app-store/store-build";

// The App Store screenshots serve their own story-flag.ts, as the store build
// has it. A name it lacks stops the client from starting (31 Dec 2026).
test("the screenshots' story flag has every name the real one exports", () => {
  const names = [...STORY_OFF.matchAll(/export const (\w+)/g)].map((m) => m[1]);
  expect(names.sort()).toEqual(Object.keys(storyFlag).sort());
});
