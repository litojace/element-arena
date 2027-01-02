/** Episode 3: Coilemur's tail grows out of its back, so from the front nothing
 *  of it, nor of what it has caught, may lie over its ears, face or body. */
import { expect, test, vi } from "vitest";
import {
  CURIOUS,
  withLongTail,
} from "../../scripts/series/episodes/ep3/props/long-tail";

vi.hoisted(() => {
  globalThis.Path2D ??= class {} as unknown as typeof Path2D;
});
vi.mock("phaser", () => ({ default: {} }));
vi.mock("../../scripts/series/engine/studio", () => ({
  ...{ BODY_ART_IN_RIG: 0.5, RIG_TALL: 85 },
}));

test("from the front, all of the long tail is behind its owner", () => {
  const worn = withLongTail(CURIOUS);
  expect(worn).not.toHaveProperty("before");
  expect(worn.behind).toHaveLength(2);
});
