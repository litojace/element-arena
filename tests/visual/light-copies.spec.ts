import { expect, test } from "@playwright/test";
import type { CharacterId } from "@arena/shared";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  DRAWN,
  lightPairs,
  SEEN,
  shiftsIn,
} from "../../scripts/costumes-2-0/light-shift";

/**
 * A light layer reads only what it needs of its part's drawing
 * (animation/light-copies.ts), and must look as it does with all of it. The
 * edge of a clipped light shifted without `hiddenReach`: these skins', the most.
 * (Every skin: scripts/costumes-2-0/light-copies.ts.)
 */
const SHIFTED = [
  "shadopus-starlight-idol",
  "lumoth-aurora",
  "glacelle-stars-stripes",
  "coilemur-starlight-idol",
  "sunbara-nova-vanguard",
  "voltkit-goldmend",
  "pangrove-nova-vanguard",
];

test("a light layer looks the same drawn from only what it needs", async ({
  page,
}) => {
  // esbuild's keepNames helper, which page.evaluate's code may call.
  await page.addInitScript("window.__name = (f) => f");
  await page.goto("about:blank");
  for (const skin of SHIFTED) {
    const id = skin.split("-")[0] as CharacterId;
    useRedesign(id, POLISHED[id as keyof typeof POLISHED] ?? null);
    const pairs = lightPairs(id, { skin, stage: 3 });
    expect(pairs.length, `${skin} has lights`).toBeGreaterThan(0);
    const apart = await page.evaluate(shiftsIn, [pairs, SEEN, DRAWN] as const);
    expect(
      apart.filter(({ shifted }) => shifted),
      skin,
    ).toEqual([]);
  }
});
