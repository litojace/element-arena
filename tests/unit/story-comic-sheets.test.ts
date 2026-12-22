import { describe, expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import {
  MAX_ZOOM,
  poseKey,
  sheetSize,
} from "../../apps/client/src/story/comic/comic-actors";
import { ordersOf } from "../../apps/client/src/story/comic/comic-stage";

// An iPhone draws nothing on a canvas over 4096 × 4096 (WebKit bug 271002,
// raised in 2024): a comic painted on a bigger one has no figures at all.
const IPHONE_CANVAS = 4096 * 4096;

describe("a comic's painting canvas", () => {
  it.each(COMICS.map((c) => [c.id, c] as const))(
    "%s fits what an iPhone's canvas holds",
    (_, comic) => {
      const you = { champion: "halcyra", skin: null } as const;
      const poses = new Set(ordersOf(comic, you).map(poseKey)).size;
      const { width, height } = sheetSize(poses, MAX_ZOOM);
      expect(width * height).toBeGreaterThan(0);
      expect(width * height).toBeLessThanOrEqual(IPHONE_CANVAS);
    },
  );
});
