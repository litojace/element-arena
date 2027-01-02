import { readFileSync, readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";

// A frame is shown round a portrait, and also with none (a prize card, a
// chest, a Raid Hall reward). What a ring draws inside the portrait's edge
// is then in plain sight: the root of Inkwell's tail was, and Crescent's
// ears, Reef's gills and the cut ends of Prismell's rainbow. Such a piece
// goes through pastPortrait (scripts/frame-portrait.mjs).
const FRAMES_DIR = new URL("../../apps/client/src/frames/", import.meta.url);
/** The portrait is r = 50. A ring may shade its inner lip this deep; the
    rarity's edge lies over that. */
const DEEPEST = 46;
/** What is meant to be seen inside: whole things in front of the portrait's
    rim, or a design of its own. With how deep each may go. */
const MEANT: Record<string, number> = {
  // The whole frame is a game cartridge, its screen behind the portrait.
  "signature-retro-frame.svg": 0,
  // The planet's orbit crosses behind the portrait, whole.
  "signature-galaxy-frame.svg": 15,
  // Snoozaku's nightcap and its fleece brim sit on the rim.
  "boss-moonglass-cap.svg": 44,
  "boss-moonglass-brim.svg": 45,
  // A fish swims across the rim.
  "boss-reef-fish.svg": 45,
  // The friends' clasp hangs from the braid.
  "collection-besties-ring.svg": 45,
};

/** A ring's canvas is centered on the portrait; an ornament has its own, and
    may cross the portrait's edge. */
const RINGS = readdirSync(FRAMES_DIR)
  .filter((file) => file.endsWith(".svg") && !file.endsWith("-crest.svg"))
  .map((file) => ({
    file,
    svg: readFileSync(new URL(file, FRAMES_DIR), "utf8"),
  }))
  .filter(({ svg }) => /viewBox=['"]-70 /.test(svg));

test("no frame's ring draws inside the portrait's edge", async ({ page }) => {
  expect(RINGS.length).toBeGreaterThan(50);
  const depths = await page.evaluate(async (rings) => {
    /** Pixels in one of the frame's units. */
    const SCALE = 4;
    const out: Record<string, number> = {};
    for (const { file, svg } of rings) {
      const [x, y, w, h] = svg
        .match(/viewBox=['"]([^'"]+)/)![1]
        .split(" ")
        .map(Number);
      const image = new Image(w * SCALE, h * SCALE);
      image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
      await image.decode();
      const canvas = document.createElement("canvas");
      canvas.width = w * SCALE;
      canvas.height = h * SCALE;
      const c = canvas.getContext("2d", { willReadFrequently: true })!;
      c.drawImage(image, 0, 0, canvas.width, canvas.height);
      const { data } = c.getImageData(0, 0, canvas.width, canvas.height);
      let deepest = Infinity;
      for (let i = 0; i < data.length; i += 4) {
        // A faint glow round a light isn't a piece of the drawing.
        if (data[i + 3] < 96) continue;
        const px = ((i / 4) % canvas.width) + 0.5;
        const py = Math.floor(i / 4 / canvas.width) + 0.5;
        deepest = Math.min(deepest, Math.hypot(px / SCALE + x, py / SCALE + y));
      }
      out[file] = Math.round(deepest * 10) / 10;
    }
    return out;
  }, RINGS);
  if (process.env.FRAME_INSIDES) console.log(JSON.stringify(depths));
  const inside = Object.entries(depths).filter(
    ([file, r]) => r < (MEANT[file] ?? DEEPEST),
  );
  expect(inside, "drawn inside the portrait's edge (r = 50)").toEqual([]);
  // An exception that no longer needs one goes.
  expect(Object.keys(MEANT).filter((f) => !(depths[f] < DEEPEST))).toEqual([]);
});
