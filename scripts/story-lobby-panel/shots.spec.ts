/**
 * The Lobby's story panel, photographed in the real Lobby: each design
 * (PANELS=now,a,b,c), at each size, state, language and with a full party.
 */
import { test } from "@playwright/test";
import { lobby, PANELS, SIZES, STATES, type Shot } from "./lobby";

const OUT = process.env.SHOTS ?? "test-results/story-lobby-panel/shots";
const SHOTS: Shot[] = [
  ...(Object.keys(SIZES) as (keyof typeof SIZES)[]).flatMap((size) =>
    (Object.keys(STATES) as (keyof typeof STATES)[]).map((state) => ({
      size,
      state,
    })),
  ),
  ...(["vi", "es"] as const).flatMap((lang) =>
    (["before", "mid", "next", "done"] as const).map((state) => ({
      size: "667x375" as const,
      state,
      lang,
    })),
  ),
  ...(["667x375", "844x390", "852x393", "1440x900"] as const).map((size) => ({
    size,
    state: "mid" as const,
    party: true,
  })),
];

for (const panel of PANELS)
  for (const shot of SHOTS) {
    const { width, height } = SIZES[shot.size];
    const name = [
      panel,
      shot.size,
      shot.state,
      shot.lang,
      shot.party && "party",
    ]
      .filter(Boolean)
      .join("-");
    test.describe(name, () => {
      const phone = width < 1000;
      test.use({
        viewport: { width, height },
        deviceScaleFactor: 2,
        isMobile: phone,
        hasTouch: phone,
      });
      test("shot", async ({ page }) => {
        await lobby(page, shot, panel);
        await page.screenshot({ path: `${OUT}/${name}.png` });
      });
    });
  }
