// The QR code beside the App Store badge, for someone reading the site on a
// computer: scanned, it opens the app's short link (/iphone/), which counts
// the visit (visit.js) under the source "qr" and moves on to the App Store.
// Made here with the game's own encoder (apps/client/src/share-qr.ts), no
// outside service:
//
//   npx tsx apps/site/tools/app-qr.ts     # write img/app-qr.svg
//
// tests/unit/site.test.ts fails when the file is stale, and
// tests/visual/website.spec.ts reads the code off the page.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { QR_MARGIN, qrMatrix } from "../../client/src/share-qr";

export const APP_QR_LINK = "https://tussletails.com/iphone/?utm_source=qr";
export const APP_QR_FILE = path.resolve(
  import.meta.dirname,
  "../img/app-qr.svg",
);

/** The dark modules alone, for a light card. One unit a module, its quiet
 * zone included: at a whole number of pixels
 * a module (site.css, .app-qr img) every edge is crisp. */
export function appQrSvg(): string {
  const rows = qrMatrix(APP_QR_LINK);
  const size = rows.length + 2 * QR_MARGIN;
  // Each run of dark modules in a row is one bar.
  const bars = rows.flatMap((row, y) =>
    [
      ...row
        .map((dark) => (dark ? "#" : " "))
        .join("")
        .matchAll(/#+/g),
    ].map(
      (run) =>
        `M${run.index + QR_MARGIN} ${y + QR_MARGIN}h${run[0].length}v1h-${run[0].length}z`,
    ),
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><path fill="#0d0d0f" d="${bars.join("")}"/></svg>\n`;
}

if (process.argv[1] === import.meta.filename) {
  writeFileSync(APP_QR_FILE, appQrSvg());
  console.log(`wrote ${APP_QR_FILE} (${APP_QR_LINK})`);
}
