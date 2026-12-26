import { describe, expect, it } from "vitest";
import {
  closedOn,
  type ClosedPaw,
  type HandOf,
} from "../../apps/client/src/skins/tailored/closed-paw";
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
});
