import { test } from "@playwright/test";
import { medal } from "./medals";

/** Every medal large and at the size players see, on ink and on cream. */
const OUT = process.env.OUT || "test-results/achievement-drafts";
const TIERS = ["common", "rare", "epic", "legendary", "mythic"] as const;
const SIGNS = [
  "first-steps",
  "battle",
  "champions",
  "raids",
  "spire",
  "story",
  "plaza",
  "friends",
] as const;
test("medals", async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 800 });
  const row = (h: number, all = false) =>
    TIERS.map((t, i) =>
      (all ? SIGNS : [SIGNS[i + 1]])
        .map(
          (s) =>
            `<i style="display:inline-block;height:${h}px;width:${h * 0.85}px">${medal(t, s)}</i>`,
        )
        .join(""),
    ).join(all ? "<br>" : "");
  await page.setContent(
    `<body style="margin:0;background:#17171b"><style>svg{width:100%;height:100%}</style><div style="padding:12px">${row(230)}</div><div style="padding:12px">${row(52, true)}</div></body>`,
  );
  await page.screenshot({ path: `${OUT}/medals.png` });
});
