import { describe, expect, it } from "vitest";
import {
  closedOn,
  type ClosedPaw,
  type HandOf,
} from "../../apps/client/src/skins/tailored/closed-paw";
import { onStick } from "../../apps/client/src/skins/tailored/alma-mexicana/held";
import type { Kit } from "../../apps/client/src/skins/tailored/types";

const FUR = { lit: "#eee", mid: "#ccc", deep: "#999", ink: "#111" };
/** Over a handle, the wrist far to the side: Coilemur's lasso. */
const PAW: ClosedPaw = {
  fur: FUR,
  at: [50, 150],
  wrist: [66, 140],
  lean: 90,
};
/** Only what the paw asks of the kit. */
const kit = {
  form: (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`,
  linear: (name: string) => `url(#${name})`,
  wearer: { id: "coilemur", arms: "rest" },
} as unknown as Kit;

describe("a paw closed on a thing", () => {
  // One soft mitt (owner, 26 Dec 2026): drawn as several shapes, its edge once
  // broke off where the hand didn't reach behind them.
  it.each<HandOf>([
    { dir: "down", arm: "armL" },
    { dir: "down", arm: "armR" },
    { dir: "left", arm: "armL" },
    { dir: "left", arm: "armR" },
    { dir: "up", arm: "armR" },
  ])("is one shape with an ink edge all round ($dir, $arm)", (whose) => {
    const layer = closedOn(whose, PAW, () => ""),
      [mitt, ...more] = (layer.over ?? layer.under!)(kit).match(
        /<path[^>]*fill="url\(#mitt\)"[^>]*>/g,
      )!;
    expect(more).toEqual([]);
    expect(mitt).toMatch(/\bd="M[^"M]*Z"/);
    expect(mitt).toMatch(/stroke-width="2\.1"/);
    expect(mitt).not.toMatch(/stroke="none"/);
  });

  // A bare arm and its mitt are one shape (owner, 26 Dec 2026: the hand was a
  // ball stuck on past the arm's end).
  describe("on a bare forearm", () => {
    const whose = { dir: "down", arm: "armL" } as const,
      joinOf = (asked: Partial<ClosedPaw>, cuffEnds?: Kit["cuffEnds"]) =>
        closedOn(whose, { ...PAW, ...asked }, () => "").over!({
          ...kit,
          cuffEnds,
        }).match(/<path[^>]*url\(#join\)[^>]*>/)?.[0];
    const FAR_UP = [78, 132] as const,
      DOWN_TO_IT = [57, 146] as const;

    it("lets the fur run into the mitt, with no line across it", () => {
      expect(joinOf({}, FAR_UP)).toMatch(/stroke="none"/);
    });
    it("keeps the mitt's line against a cuff, or what crosses the wrist", () => {
      expect(joinOf({}, DOWN_TO_IT)).toBeUndefined();
      expect(joinOf({})).toBeUndefined();
      expect(joinOf({ crossed: true }, FAR_UP)).toBeUndefined();
    });
  });
});

it("closes a fist on the haft, however far beside it the hand was put", () => {
  const stick = { foot: [70, 160], top: [10, 100] } as const;
  expect(onStick(stick, [60, 142])).toEqual([56, 146]);
});
