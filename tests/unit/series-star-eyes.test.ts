/** Stars that go out in open eyes (scripts/series/engine/faces.ts). */
import { expect, test } from "vitest";
import { faceAt, plainFacesOf } from "../../scripts/series/engine/faces";
import {
  AT_DOOR,
  AT_THE_DOOR,
} from "../../scripts/series/episodes/ep1/at-the-door";

const marks = AT_THE_DOOR.faces!.voltkit!;
const at = (t: number) => faceAt(t, marks, AT_THE_DOOR.cuts);

test("they go out and come back a little at a time, never over a cut", () => {
  const gone = (t: number) => at(t).face.plain ?? 0;
  for (let t = AT_DOOR.toTen; t < AT_DOOR.seconds; t += 1 / 30)
    expect(Math.abs(gone(t + 1 / 30) - gone(t))).toBeLessThan(0.2);
  expect(gone(AT_DOOR.toStep)).toBe(0);
  expect(gone(AT_DOOR.toMossloth)).toBe(1);
  expect(gone(AT_DOOR.toLift)).toBe(1);
  expect(gone(AT_DOOR.seconds)).toBe(0);
});
test("asked, he keeps his eyes open till his own word", () => {
  for (let t = AT_DOOR.asked + 0.15; t < AT_DOOR.shines + 0.2; t += 1 / 30) {
    expect(at(t).shut).toBe(0);
    expect(at(t).face.mood).toBe("listening");
  }
});
test("eyes that only get their stars back are loaded without them too", () => {
  expect(plainFacesOf(AT_THE_DOOR.faces, "voltkit")).toContainEqual({
    mood: "listening",
    gaze: undefined,
  });
});
