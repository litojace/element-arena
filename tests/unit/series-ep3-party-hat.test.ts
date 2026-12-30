/** Voltkit's party hat: a whole cone, hardly leaning (the owner, 30 Dec). */
import { expect, test, vi } from "vitest";

vi.hoisted(() => {
  globalThis.Path2D ??= class {} as unknown as typeof Path2D;
});
vi.mock("phaser", () => ({ default: {} }));
vi.mock("../../scripts/series/engine/studio", () => ({
  ...{ BODY_ART_IN_RIG: 0.5, RIG_TALL: 85 },
  createStudio: undefined,
}));
import { WORN } from "../../scripts/series/episodes/ep3/cast/party-hat";
import {
  hatOn,
  MOST,
  SLIPPED,
  type Hat,
} from "../../scripts/series/episodes/ep3/props/hat-on";

test("a worn hat that leans further than it may is refused", () => {
  const hat = {} as Hat,
    more = MOST - WORN.front.turned;
  expect(() => hatOn(hat, SLIPPED)).not.toThrow();
  expect(() => hatOn(hat, more + 1)).toThrow(/leans/);
});
