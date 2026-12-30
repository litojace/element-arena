import { expect, test } from "vitest";
import { toldFaceAssets } from "../../apps/client/src/animation/assets";
import { liftedEyes, liftedKey } from "../../scripts/series/engine/lifted-lids";

const eyesOf = (mood: "listening" | "surprised", gaze?: "up") =>
  toldFaceAssets("mossloth", null, "right", [{ mood, gaze }]).find(({ key }) =>
    key.includes("-eyes-"),
  )!;
const drawn = ({ url }: { url: string }) => atob(url.split(",")[1]);

test("a heavy lid lifted part of the way shows an eye that looks up", () => {
  const everyday = eyesOf("listening", "up"),
    lifted = liftedEyes(everyday, eyesOf("surprised", "up"));
  expect(lifted.key).toBe(liftedKey(everyday.key));
  const edge = (art: string) => Number(/d="M[\d.]+ ([\d.]+)H/.exec(art)![1]),
    looks = (art: string) =>
      Number(/translate\(0 (-[\d.]+)\)"><ellipse/.exec(art)![1]);
  // The lid's edge is higher than every day, and the iris closer to it.
  expect(edge(drawn(lifted))).toBeLessThan(edge(drawn(everyday)) - 3);
  expect(looks(drawn(lifted))).toBeLessThan(looks(drawn(everyday)) - 1);
  // One brow, and its light whole under the lid.
  expect(drawn(lifted).match(/stroke-width="3\.4"/g)).toHaveLength(1);
  const [, y, high] =
    /cy="([\d.]+)" rx="[\d.]+" ry="([\d.]+)" fill="#ffffff"/.exec(
      drawn(lifted),
    )!;
  expect(Number(y) + looks(drawn(lifted)) - Number(high)).toBeGreaterThan(
    edge(drawn(lifted)),
  );
});
test("it says so when an eye isn't drawn as it knows it", () => {
  const eyes = eyesOf("listening", "up");
  expect(() => liftedEyes(eyes, eyes)).toThrow(eyes.key);
});
