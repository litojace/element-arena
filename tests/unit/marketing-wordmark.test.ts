import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

/**
 * The marketing wordmark (scripts/app-store/wordmark.svg) is drawn inline on
 * the App Store pictures, the app preview and Reels. Its tagline is turned,
 * so its low corner reaches past the file's box, and pictures went out with
 * that corner cut flat (22 Dec).
 */
const svg = readFileSync(
  path.resolve(__dirname, "../../scripts/app-store/wordmark.svg"),
  "utf8",
);
const numbers = (pattern: RegExp) => {
  const found = svg.match(pattern);
  if (!found) throw new Error(`wordmark.svg: nothing matches ${pattern}`);
  return found.slice(1).map(Number);
};

/** The lowest the tagline's box and outline reach, in the file's units. */
function taglineLow() {
  const [angle, cx, cy] = numbers(
    /rotate\((-?[\d.]+) ([\d.]+) ([\d.]+)\)"><rect/,
  );
  const [x, y, width, height] = numbers(
    /<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)"/,
  );
  const [stroke] = numbers(/\.rib\{[^}]*stroke-width:([\d.]+)/);
  const turn = (angle * Math.PI) / 180;
  const corners = [x, x + width].map(
    (px) =>
      cy + (px - cx) * Math.sin(turn) + (y + height - cy) * Math.cos(turn),
  );
  return Math.max(...corners) + stroke / 2;
}

describe("the marketing wordmark", () => {
  it("shows its tagline whole, corners included", () => {
    const [, , , boxHeight] = numbers(
      /<svg[^>]* viewBox="([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)"/,
    );
    const spills = /<svg[^>]* overflow="visible"/.test(svg);
    expect(
      spills || taglineLow() <= boxHeight,
      `the tagline reaches y ${taglineLow().toFixed(1)}, the box ends at ${boxHeight}`,
    ).toBe(true);
  });
});
