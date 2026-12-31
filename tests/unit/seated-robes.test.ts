// The 2.0 bodies' áo dài are robes to the feet, which is where a seat ends:
// they need no copy with the cloth tucked away (tests/unit/seat-cloth.test.ts).
import { expect, it, vi } from "vitest";
import { aoDaiPanels } from "../helpers/ao-dai-panels";
import { showCast } from "../visual/harness/casts";

vi.mock("phaser", () => ({ default: {} }));

it("a 2.0 áo dài has no panel to lie on the ground under a seat", () => {
  showCast("polished");
  expect(aoDaiPanels().map((a) => a.key)).toEqual([]);
  // (Every costume of every champion is drawn: about 9 s on a quiet machine.)
}, 60_000);
