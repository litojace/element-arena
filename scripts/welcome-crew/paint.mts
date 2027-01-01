// Paint the front door's crew: each champion's posed drawing as one WebP in
// apps/client/src/welcome-deck/painted/crew/ (docs/welcome-deck.md, "The
// crew's pictures"). Run it after changing a pose, a tool or a mark there, or
// one of those champions or its Sky Pirates skin, and commit what it writes:
//
//   npx tsx scripts/welcome-crew/paint.mts
//
// PW_CHROMIUM names a Chromium other than Playwright's own.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import {
  CREW_DIR,
  crewDrawings,
  type Drawing,
  drawingHashes,
} from "./drawings";

/** WebP quality: smooth fills and thin ink lines, no loss to see. */
const QUALITY = 0.92;

/** Runs in the page: the drawing at its size, as WebP in base64. */
async function paint({
  drawing,
  quality,
}: {
  drawing: Drawing;
  quality: number;
}) {
  const { id, src, width, height } = drawing;
  const image = new Image();
  image.src = src;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d")!.drawImage(image, 0, 0, width, height);
  const [kind, bytes] = canvas.toDataURL("image/webp", quality).split(",");
  if (kind !== "data:image/webp;base64")
    throw new Error(`welcome-crew: ${id}: this browser can't write WebP`);
  return bytes!;
}

const drawings = crewDrawings();
const browser = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM,
});
try {
  const page = await browser.newPage();
  const painted: [name: string, bytes: Buffer][] = [];
  for (const drawing of drawings) {
    const bytes = await page.evaluate(paint, { drawing, quality: QUALITY });
    painted.push([`crew-${drawing.id}.webp`, Buffer.from(bytes, "base64")]);
  }
  // All of them made: only now do the old ones go.
  rmSync(CREW_DIR, { recursive: true, force: true });
  mkdirSync(CREW_DIR, { recursive: true });
  for (const [name, bytes] of painted) {
    writeFileSync(CREW_DIR + name, bytes);
    console.log(`${name}: ${Math.round(bytes.length / 1024)} KB`);
  }
  writeFileSync(
    `${CREW_DIR}drawings.json`,
    JSON.stringify(drawingHashes(drawings), null, 2) + "\n",
  );
} finally {
  await browser.close();
}
