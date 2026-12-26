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
  linear: () => FUR.mid,
} as unknown as Kit;

describe("a paw closed on a thing", () => {
  it.each<HandOf>([
    { dir: "down", arm: "armL" },
    { dir: "down", arm: "armR" },
    { dir: "left", arm: "armL" },
  ])("has an ink edge round its knuckles ($dir, $arm)", (whose) => {
    const layer = closedOn(whose, PAW, () => "");
    // The knuckles are the last thing laid over the toes, with no line: where
    // the hand doesn't reach behind them, only an edge under it shows one.
    const [, place, knuckles] = layer.over!(kit).match(
      /^<g[^>]*transform="([^"]+)".*<path[^>]*\bd="([^"]+)"[^>]*>(?:<\/path>)?<\/g>$/s,
    )!;
    const [edge] = layer.under!(kit).match(/<g.*?<\/g>/s) ?? [""];
    expect(edge).toContain(`d="${knuckles}"`);
    expect(edge).toContain(`transform="${place}"`);
    expect(edge).toMatch(/stroke-width="3\.4"/);
    expect(edge).not.toMatch(/stroke="none"/);
  });
});
