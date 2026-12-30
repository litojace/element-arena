/** Stand-ins for a film's props (scripts/series/continuity/told-maker.ts). */
import { describe, expect, it } from "vitest";
import { toldMakers } from "../../scripts/series/continuity/told-maker";

interface Makers {
  bag(at: { x: number; y: number; up: number }, turn?: number): unknown;
  hat: string;
}
describe("props that tell where they are put", () => {
  it("tells the maker and the place", () => {
    const put = toldMakers<Makers>().bag({ x: 1, y: 2, up: 0 }, 5);
    expect(JSON.parse(JSON.stringify(put))).toEqual({
      ...{ made: "ready.bag", at: { x: 1, y: 2, up: 0 }, lights: [] },
    });
  });
  it("leaves what is really painted alone", () =>
    expect(toldMakers<Makers>({ hat: "a hat" }).hat).toBe("a hat"));
  it("can be awaited", async () => {
    const late = new Promise((_, fail) =>
      setTimeout(() => fail(new Error("still waiting")), 200),
    );
    await Promise.race([Promise.resolve(toldMakers<Makers>()), late]);
  });
});
