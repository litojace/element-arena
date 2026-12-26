import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { PACK_AURAS } from "../../apps/client/src/skins/auras";
import {
  INDIGO,
  PLATINUM,
} from "../../apps/client/src/skins/auras/founder-heart";
import { FOUNDER_PACK } from "../../packages/shared/src/founder-pack";
import { JOURNEY_ITEM_BY_ID } from "../../packages/shared/src/journey";

/**
 * The Founder pack's aura is bought with real money: whoever has it keeps it,
 * so its id never changes, and it wears the pack's own colors. How it behaves
 * is held with every other aura's (shop-auras.test.ts).
 */
it("draws the aura the Founder pack gives, under the id buyers have", () => {
  expect(FOUNDER_PACK.auraId).toBe("founder-aura");
  expect(Object.keys(PACK_AURAS)).toEqual([FOUNDER_PACK.auraId]);
  expect(JOURNEY_ITEM_BY_ID[FOUNDER_PACK.auraId].slot).toBe("aura");
});

it("is in the Founder colors, the same everywhere", () => {
  const hex = (n: number) => `#${n.toString(16).padStart(6, "0")}`,
    item = JOURNEY_ITEM_BY_ID[FOUNDER_PACK.auraId],
    tokens = readFileSync(
      new URL(
        "../../apps/client/src/themes/poster/tokens.css",
        import.meta.url,
      ),
      "utf8",
    );
  expect(item.color).toBe(hex(INDIGO.main));
  expect(item.accent).toBe(hex(PLATINUM.lit));
  expect(tokens).toContain(`--founder: ${hex(INDIGO.main)};`);
  expect(tokens).toContain(`--founder-deep: ${hex(INDIGO.deep)};`);
});
