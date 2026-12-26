// The four mastery badges, earned and empty, at the sizes players see and
// 4x: `npx tsx scripts/mastery-tab/badges.mts <out.html>`.
import { writeFileSync } from "node:fs";
import {
  TIER_NAMES,
  badgeSvg,
} from "../../apps/client/src/screens/mastery/mastery-badge";
const img = (svg: string, size: number) =>
  `<img width="${size}" height="${size}" src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}">`;
writeFileSync(
  process.argv[2],
  `<body style="margin:0;padding:20px;background:#17171b">${[22, 32, 48, 190]
    .map(
      (size) =>
        `<p>${[true, false].map((e) => TIER_NAMES.map((t) => img(badgeSvg(t, e), size)).join(" ")).join(" &nbsp; ")}</p>`,
    )
    .join("")}</body>`,
);
