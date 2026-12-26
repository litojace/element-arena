import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it, vi } from "vitest";
import { paintMitt } from "../../apps/client/src/plaza/plaza-mitt";
import {
  handSize,
  hasPaw,
} from "../../apps/client/src/skins/tailored/hand-size";

const COLOURS = { ink: "#000", deep: "#333", mid: "#666", lit: "#999" };
/** A canvas that notes how large it is drawn. */
function stubCanvas() {
  const scales: number[] = [];
  const g = new Proxy(
    {
      scale: (x: number) => scales.push(x),
      createLinearGradient: () => ({ addColorStop: () => {} }),
    } as Record<string, unknown>,
    { get: (o, k: string) => o[k] ?? (() => {}), set: () => true },
  );
  vi.stubGlobal("Path2D", class {});
  vi.stubGlobal("document", {
    createElement: () => ({ width: 0, height: 0, getContext: () => g }),
  });
  return scales;
}
afterEach(() => vi.unstubAllGlobals());

describe("the paw closed round the rod and the fish", () => {
  it("is as large as the costumes draw that champion's hand", async () => {
    const scales = stubCanvas();
    for (const id of Object.keys(CHARACTERS) as CharacterId[]) {
      const wearer = { id, arms: "raised" as const },
        mitt = await paintMitt(wearer, COLOURS, 2);
      // A fin, a tentacle or a wing closes on nothing.
      expect(!!mitt, id).toBe(hasPaw(id));
      if (mitt) expect(scales.pop(), id).toBeCloseTo(2 * handSize(wearer));
    }
  });
});
