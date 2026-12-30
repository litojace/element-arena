/** Somebody afraid, seen from the side: the brow goes up by the nose
 *  (scripts/series). */
import { expect, test } from "vitest";
import { toldFaceAssets } from "../../apps/client/src/animation/assets";
import { afraidEyes, afraidKey } from "../../scripts/series/engine/afraid-eyes";

const ENDS =
  /<path d="M[-\d.]+ ([-\d.]+)Q[-\d.]+ [-\d.]+ [-\d.]+ ([-\d.]+)" stroke="[^"]*" stroke-width="3\.4"/;
const browOf = (url: string) =>
  ENDS.exec(atob(url.split(",")[1]))!
    .slice(1)
    .map(Number);
const eyesOf = (mood: "surprised" | "normal") =>
  toldFaceAssets("pyranda", null, "left", [{ mood, gaze: "left" }]).find(
    ({ key }) => key.includes("eyes"),
  )!;

test("its end by the nose is well over the other one", () => {
  const eyes = eyesOf("surprised"),
    afraid = afraidEyes(eyes),
    [outer, nose] = browOf(afraid.url),
    [outerBefore, noseBefore] = browOf(eyes.url);
  expect(afraid.key).toBe(afraidKey(eyes.key));
  expect(outer - nose).toBeGreaterThan(5);
  expect(outerBefore - noseBefore).toBeLessThan(2);
});
test("eyes without a brow are not passed off as afraid", () => {
  expect(() => afraidEyes(eyesOf("normal"))).toThrow(/no brow/);
});
