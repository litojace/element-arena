import { test } from "@playwright/test";

/** Every badge: each ranking in each material, large and at real size. */
const OUT = process.env.OUT || "test-results/ranking-drafts";
test("badges", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 900 },
    deviceScaleFactor: 2,
  });
  const { badge } = await import("./badges");
  const kinds = [
    "week",
    "pvp",
    "collector",
    "champions",
    "raids",
    "spire",
    "fishing",
    "friends",
    "kindness",
  ] as const;
  const tiers = ["common", "rare", "epic", "legendary", "mythic"] as const;
  const grid = (w: number, row: string) =>
    `<div style="display:grid;grid-template-columns:repeat(9,${w}px);gap:${w / 9}px">${row}</div>`;
  const all = tiers.map((t) => kinds.map((k) => badge(k, t)).join("")).join("");
  await page.setContent(
    `<body style="margin:20px;background:#1e1e22"><style>.rb{display:block;width:100%}</style>${grid(104, all)}<div style="height:16px"></div>${grid(
      44,
      tiers
        .slice(0, 4)
        .map((t) => kinds.map((k) => badge(k, t)).join(""))
        .join(""),
    )}</body>`,
  );
  await page.screenshot({ path: `${OUT}/badges.png`, fullPage: true });
});
