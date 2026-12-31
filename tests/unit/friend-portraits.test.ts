import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FIGHTER_IDS } from "@arena/shared";
import { portraitDrawings } from "../../apps/client/src/story/friend-portraits/portrait-figure";
import { championHashes } from "../../scripts/sticker-paint/champion-art";

const NOTED = new URL(
  "../../apps/client/src/story/friend-portraits/painted-from.json",
  import.meta.url,
);

describe("the friends' portraits", () => {
  // Version 2.0 redrew all 18 champions and their portraits kept the old
  // bodies: no test noticed.
  it("show every champion, and its pose, as they are drawn now", () => {
    const painted = JSON.parse(readFileSync(NOTED, "utf8")),
      now = championHashes(portraitDrawings());
    expect(Object.keys(now).sort()).toEqual([...FIGHTER_IDS].sort());
    expect(
      Object.keys(now).filter((id) => painted[id] !== now[id]),
      'These champions or their poses changed: look at each row in story/friend-portraits/friend-faces.ts (docs/hidden-picks.md, "Avatars"), paint with `npx playwright test --config scripts/friend-portraits/playwright.config.ts`, look at the pictures, and commit them with painted-from.json',
    ).toEqual([]);
  });
});
