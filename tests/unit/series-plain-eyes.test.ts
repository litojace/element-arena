/** A blank look: Voltkit's eyes without their stars (scripts/series). */
import { expect, test } from "vitest";
import { toldFaceAssets } from "../../apps/client/src/animation/assets";
import {
  dimmingEyes,
  plainEyes,
  plainKey,
} from "../../scripts/series/engine/plain-eyes";

const drawing = (url: string) => atob(url.split(",")[1]);
const WHITE = /fill="#ffffff"/g;

test("the stars go, and one soft light stays in each eye", () => {
  const eyes = toldFaceAssets("voltkit", null, "down", [
    { mood: "listening" },
  ]).find(({ key }) => key.includes("eyes"))!;
  const plain = plainEyes(eyes);
  expect(plain.key).toBe(plainKey(eyes.key));
  expect(drawing(eyes.url).match(WHITE)).toHaveLength(4);
  expect(drawing(plain.url).match(WHITE)).toHaveLength(2);
  expect(drawing(plain.url)).toContain('<circle cx="');
});
test("eyes that never had a star are not passed off as plain", () => {
  const eyes = toldFaceAssets("mossloth", null, "down", [
    { mood: "listening" },
  ]).find(({ key }) => key.includes("eyes"))!;
  expect(() => plainEyes(eyes)).toThrow(/no star/);
});
test("on the way there the stars grow thin, step by step", () => {
  const eyes = toldFaceAssets("voltkit", null, "down", [
    { mood: "listening" },
  ]).find(({ key }) => key.includes("eyes"))!;
  const steps = dimmingEyes(eyes);
  expect(new Set(steps.map(({ key }) => key)).size).toBe(steps.length);
  expect(steps.at(-1)).toEqual(plainEyes(eyes));
  expect(plainKey(eyes.key, 0)).toBe(eyes.key);
  const halfway = drawing(plainEyes(eyes, 0.5).url);
  expect(halfway).toContain('fill="#ffffff" stroke="none" opacity="0.50"/>');
});
