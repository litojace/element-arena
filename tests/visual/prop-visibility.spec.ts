import { expect, test } from "@playwright/test";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { measurePieces } from "../../scripts/skins/prop-visibility-measure";

/**
 * A prop carried over the shoulder (a lantern on a pole slung across the
 * back, a sword's hilt, a basket, a scroll: the pieces marked `data-prop`,
 * modern-designs.ts `slungProp`) stays in sight in every view: the
 * champion's own head and body hide at most 40% of it (owner, 15 Dec:
 * Voltkit's star lantern in Hồn Việt sat right behind its head in profile,
 * "many champions also have their accessories hidden"; 20 such props showed
 * 0–11% of themselves in profile). They are placed past the head's measured
 * outline by modern-designs.ts `overShoulder`; Tidefin, whose gills cover
 * its shoulders, holds them in its paw (legend-details.ts `poleInHand`).
 */
const SHOWN = 0.6;
/** Pictures that show less on purpose, at least this share, and why. */
const LESS: Record<string, number> = {
  // A longbow as tall as the body, slung along its side: from the front
  // its limbs show above and below the arm (37%).
  "halcyra-wa-no-kokoro down": 0.3,
};

test("props carried over the shoulder stay in sight in every view", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.route("**/prop-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/prop-page");
  const pictures = CHAMPION_SKINS.flatMap((s) =>
    (["down", "left", "right", "up"] as const).map((v) => ({
      key: `${s.id} ${v}`,
      svg: creatureSvg(
        s.champion as CharacterId,
        v,
        undefined,
        undefined,
        "normal",
        { skin: s.id, stage: 1 },
      ),
    })),
  ).filter((p) => p.svg.includes("data-prop"));
  const seen = [];
  for (let i = 0; i < pictures.length; i += 30)
    seen.push(
      ...(await measurePieces(page, pictures.slice(i, i + 30), "[data-prop]")),
    );
  // The props this was made for are found, so the test can't pass empty.
  const keys = new Set(seen.map((p) => `${p.key} ${p.prop}`));
  for (const key of [
    "voltkit-hon-viet left star-lantern",
    "cindrake-hon-viet left bamboo",
    "terradon-hon-viet left hilt",
    "coilemur-hon-viet left dan-bau",
    "wombolder-hon-viet left gui",
    "mossloth-hon-viet left scroll",
    "mystowl-stars-stripes left pole",
    "halcyra-wa-no-kokoro left bow",
    "lumoth-wa-no-kokoro left uchiwa",
    "tidefin-wa-no-kokoro down pinwheel",
    "tidefin-arirang down float",
    // Held in the paw, it shows from behind too (owner, 15 Dec).
    "tidefin-wa-no-kokoro up pinwheel",
    "tidefin-arirang up float",
  ])
    expect(keys).toContain(key);
  const bad = seen
    .filter((p) => p.shown < (LESS[p.key] ?? SHOWN))
    .map((p) => `${p.key} ${p.prop}: ${Math.round(p.shown * 100)}% shows`);
  expect(bad).toEqual([]);
});
