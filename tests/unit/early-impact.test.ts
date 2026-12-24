import type { Projectile } from "@arena/shared";
import { expect, it, vi } from "vitest";
import { flightTo, noteFlight } from "../../apps/client/src/fx-bits/flight";

vi.mock("../../apps/client/src/fx-engine", () => ({
  fxFor: () => ({ time: 1000 }),
}));
/** What a landing is told of the shot's flight. */
const landed: unknown[] = [];
vi.mock("../../apps/client/src/phaser-runtime", () => ({
  kit: {
    noteFlight,
    playImpact: (scene: never, ability: { id: string }, x: number, y: number) =>
      landed.push(flightTo(scene, ability.id, x, y)),
  },
}));
const { playEarlyImpact } =
  await import("../../apps/client/src/battle/early-impact");

it("a shot that lands before it was ever drawn still knows its flight", () => {
  const shot = {
    id: 7,
    owner: "me",
    ability: { id: "magnet-lash" },
    x: 300,
    y: 200,
    vx: 0,
    vy: -1000,
    color: 0xffffff,
  } as unknown as Projectile;
  playEarlyImpact({} as never, shot, false);
  expect(landed).toEqual([
    expect.objectContaining({ owner: "me", angle: -Math.PI / 2 }),
  ]);
});
